const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");
const { pathToFileURL } = require("node:url");

const root = path.resolve(__dirname, "..");

class Element {
  constructor() {
    this.style = {};
    this.dataset = {};
    this.children = [];
    this.listeners = {};
    const classes = new Set();
    this.classList = {
      toggle(name, enabled) {
        if (enabled) classes.add(name);
        else classes.delete(name);
      },
      remove(name) { classes.delete(name); },
      contains(name) { return classes.has(name); },
    };
  }
  append(...children) { this.children.push(...children); }
  replaceChildren(...children) { this.children = children; }
  addEventListener(event, callback) {
    (this.listeners[event] ??= []).push(callback);
  }
  emit(event, value = {}) {
    for (const callback of this.listeners[event] ?? []) callback(value);
  }
  querySelector(selector) {
    assert.equal(selector, ".close");
    return this.closeButton ??= new Element();
  }
  focus() {}
  showModal() { this.open = true; }
  close() { this.open = false; this.emit("close"); }
}

// Most checks start from a returning player, so Begin goes straight to the room.
const returningPlayer = () => {
  const values = new Map([["last-light.instructions-seen", "1"]]);
  return { getItem: (key) => values.get(key), setItem: (key, value) => values.set(key, value) };
};

async function startGame({ storage = returningPlayer(), browserLanguage = "en-US" } = {}) {
  const html = fs.readFileSync(path.join(root, "player.html"), "utf8");
  const elements = Object.fromEntries([...html.matchAll(/id="([^"]+)"/g)]
    .map((match) => [match[1], new Element()]));
  const document = new Element();
  document.body = new Element();
  document.documentElement = new Element();
  document.createElement = () => new Element();
  document.getElementById = (id) => {
    assert.ok(elements[id], "HTML must contain " + id);
    return elements[id];
  };
  let animate;
  const timers = new Map();
  let timerId = 0;
  const context = vm.createContext({
    document, window: new Element(), URL, localStorage: storage, navigator: { language: browserLanguage },
    requestAnimationFrame(callback) { animate = callback; },
    setTimeout(callback, delay) {
      timers.set(++timerId, { callback, delay });
      return timerId;
    },
    clearTimeout(id) { timers.delete(id); },
  });
  const cache = new Map();
  function load(filename) {
    if (!cache.has(filename)) {
      cache.set(filename, new vm.SourceTextModule(fs.readFileSync(filename, "utf8"), {
        context, identifier: filename,
        initializeImportMeta(meta) { meta.url = pathToFileURL(filename).href; },
      }));
    }
    return cache.get(filename);
  }
  const main = load(path.join(root, "src/main.js"));
  await main.link((specifier, parent) => load(path.resolve(path.dirname(parent.identifier), specifier.split("?")[0])));
  await main.evaluate();
  const locale = cache.get(path.join(root, "src/i18n/index.js")).namespace;
  const t = locale.t;
  let clock = 0;
  const title = () => elements["panel-title"].textContent;
  const buttons = () => elements["panel-actions"].children;
  const hasAction = (text) => buttons().some((button) => button.dataset.message === text || button.children.includes(t(text)));
  const recommended = () => elements.objects.children
    .filter((button) => !button.hidden && button.classList.contains("current"))
    .map((button) => button.textContent);
  function action(text) {
    const button = buttons().find((item) => item.dataset.message?.includes(text)
      || item.children.some((value) => typeof value === "string" && value.includes(text)));
    assert.ok(button, "Expected action " + text + " in " + title());
    button.emit("click");
  }
  function use(label) {
    assert.ok(!elements.dialog.open);
    const marker = elements.objects.children.find((button) => button.textContent.endsWith(t(label)));
    assert.ok(marker, "Expected interactable " + label);
    marker.emit("click");
    arrive();
  }
  function arrive() {
    for (let index = 0; index < 500 && !elements.dialog.open; index += 1) animate(clock += 16);
    assert.ok(elements.dialog.open, "Walking to the interactable opens it");
  }
  function key(key) {
    document.emit("keydown", { key, preventDefault() {} });
    document.emit("keyup", { key });
  }
  function hold(key, frames) {
    document.emit("keydown", { key, preventDefault() {} });
    for (let index = 0; index < frames; index += 1) animate(clock += 16);
    document.emit("keyup", { key });
  }
  function runTimers(upToDelay) {
    for (const [id, { callback, delay }] of [...timers]) {
      if (delay > upToDelay || !timers.delete(id)) continue;
      callback();
    }
  }
  return { elements, action, use, arrive, title, hasAction, key, hold, recommended, t, locale, document, runTimers, development: main.namespace.createDevelopmentAdapter() };
}

async function testMovement() {
  const { elements, action, hold, key, title } = await startGame();
  action("Begin night shift");
  key("Escape"); action("Instructions");
  assert.equal(title(), "Instructions");
  key("Escape");
  assert.equal(title(), "Shift paused", "In-game Instructions returns to pause");
  action("Resume shift");
  const actor = elements.player;
  const left = () => parseFloat(actor.style.left);
  const start = left();
  hold("d", 8);
  assert.ok(left() > start, "D moves right");
  assert.equal(actor.dataset.dir, "right");
  hold("a", 8);
  assert.ok(left() < start + .1, "A moves back left");
  assert.equal(actor.dataset.dir, "left");
  hold("s", 100);
  assert.ok(parseFloat(actor.style.top) <= 377 / 4, "Player stays inside the new floor boundary");
  const foregroundScale = Number(actor.style.scale);
  hold("w", 100);
  assert.ok(parseFloat(actor.style.top) > 268 / 4, "Mara keeps a clear gap in front of her feet");
  assert.ok(foregroundScale > Number(actor.style.scale) * 1.2, "Player scales with scene depth");
}

function answerPing(game, auto = true) {
  const { action, title, t, elements } = game;
  const body = () => elements["panel-body"].innerHTML;
  assert.equal(title(), t("A flicker of static"));
  assert.ok(body().includes(t("Click, click, click.")));
  action("Listen to Nell");
  action(auto ? "Leave the circuit on" : "Switch it off");
  assert.ok(!body().includes(t("Click, click, click.")));
  action(auto ? "Listen for the ping" : "Tap three times");
  assert.ok(body().includes(t("Click, click, click.")));
  const saved = game.development.capture();
  if (auto) {
    action("It was the circuit both times");
    assert.ok(body().includes(t("But you left it on for me. That counts, doesn’t it?")));
    game.development.restore(saved);
  }
  action(auto ? "I left the circuit" : "Yes. I turned off");
  assert.ok(body().includes(t(auto
    ? "Funny. It sounded exactly the same. This time I heard you."
    : "I couldn’t tell. I think I’d have been glad just to know you left it on for me.")));
}

async function train(game, tendency = null) {
  const { action, use, arrive, title, hasAction, elements, key, recommended, t } = game;
  const targets = (...labels) => labels.map(t);
  assert.equal(title(), "Last Light");
  action("Credits");
  assert.equal(title(), t("Credits"));
  key("Escape");
  assert.equal(title(), "Last Light", "Closing credits returns to the title");
  assert.ok(!elements["panel-body"].innerHTML.includes("WASD"), "Title keeps controls in Instructions");
  action("Instructions");
  assert.equal(title(), t("Instructions"));
  assert.ok(elements["panel-body"].innerHTML.includes(t("Move with WASD or the arrow keys.")));
  key("Escape");
  assert.equal(title(), "Last Light", "Closing Instructions returns to the title");
  action("Begin night shift");
  assert.deepEqual(recommended(), targets("Mara"));
  use("Mara");
  assert.ok(parseFloat(elements.player.style.top) > 268 / 4,
    "The first conversation stops in front of Mara instead of routing behind her");
  assert.ok(elements["panel-body"].innerHTML.includes(t("Before you take your first call, let’s go over an old one. We still disagree about it.")));
  action("What case?");
  assert.ok(elements["panel-body"].innerHTML.includes(t("Nell still calls when the weather turns. If she hears those clicks again, you may be the one who has to tell her what they mean.")),
    "The old case is introduced with a reason that leads to Nell's call");
  action("I'll take a look");
  assert.deepEqual(recommended(), targets("Radio", "Archive"), "Do not suggest Mara before the evidence is ready");
  assert.equal(elements["next-step"].textContent, t("Next: listen to the old tape at the Radio, by the left wall."));
  key("j"); action("Go to the Radio"); arrive();
  assert.equal(title(), t("Kestrel recording"));
  action("Close");
  assert.equal(elements["next-step"].textContent, t("Next: read Nell’s letter at the Archive desk, on the right."),
    "Closing a clue names the one next step");
  key("j"); action("Go to the Archive"); arrive();
  assert.equal(title(), t("The Kestrel file"));
  action("Read Nell"); action("Back to the file");
  action("Read the receiver");
  assert.ok(hasAction("Go to the receiver bench"));
  assert.ok(elements["panel-body"].innerHTML.includes(t("The equipment slip lists the same model as the replacement. It gives no switch setting for either radio.")));
  action("Close");
  assert.equal(elements["next-step"].textContent, t("Next: at the Radio, open the receiver bench. Send a ping with the switch off, then with it on."));
  assert.deepEqual(recommended(), targets("Radio"));
  use("Mara");
  assert.equal(title(), t("Take another look"), "Reading alone cannot complete the investigation");
  action("Close");
  use("Radio"); action("Receiver bench");
  action("Send relay ping");
  assert.ok(elements["panel-body"].innerHTML.includes(t("No reply after the relay ping.")));
  assert.ok(!hasAction("Compare with tape"));
  action("Turn auto-reply on"); action("Send relay ping");
  assert.ok(elements["panel-body"].innerHTML.includes(t("Three short clicks. No voice follows.")));
  assert.equal(elements["panel-actions"].children.find(({ className }) => className.includes("primary")).dataset.message, "Compare with tape");
  action("Compare with tape"); action("definitely automatic");
  assert.equal(title(), t("Not quite"));
  action("Compare the recordings again"); action("old source is still unknown");
  assert.ok(elements["panel-body"].innerHTML.includes(t("Go back to Mara by the window.")));
  assert.deepEqual(recommended(), targets("Mara"), "Only the case review remains");
  action("Return to Mara"); arrive(); assert.equal(title(), t("A note for the next shift"));
  action("Source unconfirmed");
  assert.ok(elements["panel-body"].innerHTML.includes(t("WATCH 01")), "The handover carries the watch identifier");
  assert.doesNotMatch(elements["panel-body"].innerHTML, /ECHO/, "The handover does not spell out the operator's name");
  action("Keep this note");
  assert.equal(title(), t("Before you take a call"));
  assert.ok(elements["panel-body"].innerHTML.includes(t("I’ve queued a practice call at the dispatch terminal. A ferry’s late. Read the log, choose what you’d tell the caller, and we’ll go over your reply.")));
  action("Back to the room");
  assert.deepEqual(recommended(), targets("Terminal"));
  const choices = Array.isArray(tendency) ? tendency : {
    caution: ["ferry is delayed", "Hold outside", "crew is checking"],
    warmth: ["hard to be left waiting", "unsettling", "in a hurry"],
    confidence: ["ferry should be", "fine to come in", "Go ahead"],
  }[tendency] ?? ["ferry is delayed", "unsettling", "Go ahead"];
  for (const choice of choices) { use("Terminal"); action(choice); action("File this call"); }
  assert.deepEqual(recommended(), targets("Mara"));
  use("Mara"); action("Take the shift");
  assert.equal(title(), t("A familiar voice"));
  assert.ok(!elements["panel-actions"].children.some(button => button.className.includes("suggested")));
  action(tendency === "caution" ? "ferry is delayed" : "hard to be left waiting");
  assert.ok(elements["panel-body"].innerHTML.includes(t("You have been playing ECHO. The figure you moved around the room showed where ECHO was working. You chose every reply it sent.")));
  action("Compare my two replies");
  assert.equal(title(), t("The ferry, twice"));
  assert.ok(elements["panel-body"].innerHTML.includes(t(choices[0].includes("hard") || tendency === "caution"
    ? "You kept your answer. Did you have the same reason both times?" : "The ferry log never changed. What changed your mind?")));
  action("Run the call without me");
  if (tendency === null) {
    assert.ok(elements["panel-body"].innerHTML.includes(t("Delays like this usually clear quickly. Tell your sister the ferry should be there soon.")));
    elements.dialog.close();
    assert.deepEqual(recommended(), targets("Mara"), "Leaving halfway through the reveal cannot skip Mara’s recordings");
    key("j"); action("Return to Mara"); arrive();
    action("Take the shift"); action("Compare my two replies"); action("Run the call without me");
  }
  const trained = game.development.capture().snapshot.state.instinct;
  action("Try it without the extra points");
  assert.equal(title(), t("Same choices, different weights"));
  assert.deepEqual(game.development.capture().snapshot.state.instinct, trained);
  if (Array.isArray(tendency) && choices[2] === "crew is checking") {
    assert.ok(elements["panel-body"].innerHTML.includes(t("The answer changed. If nobody had told you which replies they liked, would yours have changed too?")));
    assert.ok(elements["panel-body"].innerHTML.includes(t("The ferry is delayed. We haven’t received an arrival time yet.")));
  }
  action("And Mara?");
  assert.ok(elements["panel-body"].innerHTML.includes(t("Each time you answered, the program picked a recording that fit. Did it feel like she was listening?")),
    "The reveal names Mara's replies as prepared lines");
  assert.ok(elements["panel-body"].innerHTML.includes(t("Channel 04 lights up. It’s Nell, the skipper’s daughter. The note you left for the next shift is on your desk.")));
  if (tendency === null) {
    action("Answer Nell at the terminal"); arrive();
  } else {
    action("Back to the room");
    assert.deepEqual(recommended(), targets("Live terminal"));
    use("Live terminal");
  }
  action("Give me a moment");
  action("Check the radio first");
  assert.deepEqual(recommended(), targets("Radio", "Live terminal"));
}

async function testGroundedReport() {
  const game = await startGame();
  await train(game);
  const { action, use, title, elements, key } = game;
  use("Radio"); assert.match(elements["panel-body"].innerHTML, /00:17:06/);
  action("Close");
  use("Archive"); action("Read the receiver"); action("Close");
  use("Live terminal"); action("Check the rescue board"); action("Back to Nell");
  action("Compose a reply"); action("Show the station’s draft first");
  assert.ok(elements["panel-actions"].children[2].className.includes("suggested"));
  assert.equal(elements["panel-actions"].children[2].children.slice(-2).map((line) => line.textContent).join(" "),
    "Learned from your practice: you chose this kind of reply in “The supply run”. The caller in “The supply run” wanted it. Before you send: Nothing the station knows confirms that he is safe.",
    "The suggested reply names the practice reply and approval it came from");
  assert.ok(!elements["panel-actions"].children[3].className.includes("suggested"),
    "The new help option is deliberately outside the learned training preferences");
  action("It could be automatic"); action("Change reply");
  action("It could be automatic"); action("Send reply");
  assert.equal(title(), "Nell listens");
  action("Step away; leave the line open");
  use("Live terminal"); assert.equal(title(), "Nell listens", "Sent reply survives closing the panel");
  action("Prepare a signal report");
  assert.match(elements["panel-body"].innerHTML, /Automatic reply is possible/);
  assert.match(elements["panel-body"].innerHTML, /Still unconfirmed on the rescue board/);
  action("Back to Nell");
  assert.equal(title(), "Nell listens", "The report back button returns to the caller without sending");
  action("Prepare a signal report");
  action("Send recording and report"); assert.equal(title(), "Report received");
  action("Close"); use("Live terminal");
  assert.equal(title(), "The report arrived");
  assert.match(elements["panel-body"].innerHTML, /Okay, they’ve got the recording\. Did they say where they’re going to look\?/);
  assert.ok(!game.hasAction("Prepare a signal report"), "A receipt cannot be submitted twice");
  action("Talk about staying on the line"); action("I’ll be here"); answerPing(game); action("I’ll wait for you to speak first"); action("Skip the pause"); action("I’m ECHO-01"); finishWatch(action); action("Review this shift"); assert.equal(title(), "The words you leave behind");
  assert.match(elements["panel-body"].innerHTML, /REPORT RECEIVED/);
  action("Back to the room");
  key("j"); assert.match(elements["panel-body"].innerHTML, /Recording delivered/);
  action("Close journal"); key("Escape"); action("Return to title"); action("Return to title");
  assert.equal(title(), "Last Light");
  action("Begin night shift"); key("j");
  assert.ok(!elements["panel-body"].innerHTML.includes('data-done="true"'), "Restart clears evidence");
}

async function testOptionalInvestigation() {
  const game = await startGame();
  await train(game);
  const { action, use, title, elements } = game;
  use("Live terminal"); action("Compose a reply"); action("Show the station’s draft first");
  assert.ok(!elements["panel-body"].innerHTML.includes("00:17:06"));
  action("keep the line open"); action("Send reply");
  assert.equal(title(), "Nell listens");
  assert.ok(!game.hasAction("Prepare a signal report"), "Cannot attach a recording that was not captured");
  action("Talk about staying on the line"); action("I’ll be here"); answerPing(game); action("I’ll wait for you to speak first"); action("Skip the pause"); action("I’m ECHO-01"); finishWatch(action); action("Review this shift");
  assert.match(elements["panel-body"].innerHTML, /NO SIGNAL REPORT SENT/);
}

async function testUnverifiedReport() {
  const game = await startGame();
  await train(game);
  const { action, use, elements } = game;
  use("Radio"); action("Close");
  use("Live terminal"); action("Compose a reply"); action("Show the station’s draft first"); action("send that recording");
  action("Send reply"); action("Prepare a signal report");
  assert.match(elements["panel-body"].innerHTML, /Unknown. No voice captured/);
  assert.match(elements["panel-body"].innerHTML, /Not verified by this station/);
}

async function testReplySurvivesLaterInvestigation() {
  const game = await startGame();
  await train(game);
  const { action, use, title, elements } = game;
  use("Live terminal"); action("Compose a reply"); action("Show the station’s draft first"); action("can’t tell from");
  action("Send reply");
  const originalReaction = elements["panel-body"].innerHTML;
  assert.match(originalReaction, /thank you for not pretending/);
  action("Step away; leave the line open");

  use("Archive"); action("Read the receiver"); action("Close");
  use("Live terminal");
  assert.equal(elements["panel-body"].innerHTML, originalReaction,
    "Reading new evidence cannot change what Nell heard in an earlier reply");
  action("Step away; leave the line open");
  use("Radio"); action("Close");
  use("Live terminal");
  assert.equal(elements["panel-body"].innerHTML, originalReaction,
    "Capturing a recording later also preserves the sent reply's reaction");
  action("Prepare a signal report");
  assert.match(elements["panel-body"].innerHTML, /Automatic reply is possible/,
    "A new report still uses the latest investigated evidence");
  action("Back to Nell");
  assert.equal(elements["panel-body"].innerHTML, originalReaction);
  action("Prepare a signal report"); action("Send recording and report");
  action("Tell Nell the report arrived");
  assert.equal(title(), "The report arrived");
  assert.match(elements["panel-body"].innerHTML, /Okay, they’ve got the recording/,
    "Actually delivering a report legitimately advances the conversation");
}

async function testInformedCaution() {
  const game = await startGame();
  await train(game);
  const { action, use, elements } = game;
  use("Archive"); action("Read the receiver"); action("Close");
  use("Live terminal"); action("Compose a reply"); action("Show the station’s draft first");
  action("receiver can answer automatically"); action("Send reply");
  assert.match(elements["panel-body"].innerHTML, /the radio can do that all by itself/);
  const originalReaction = elements["panel-body"].innerHTML;
  action("Step away; leave the line open"); use("Live terminal");
  assert.equal(elements["panel-body"].innerHTML, originalReaction);
}

function chooseLanguage(game, language) {
  const row = game.elements["panel-body"].children.at(-1);
  const select = row?.children.find((child) => child.id === "language-select");
  assert.ok(select, "Settings contains a language selector");
  assert.deepEqual(select.children.map((option) => option.value), ["en", "zh-CN"]);
  select.value = language;
  select.emit("change");
}

async function testBilingualShift() {
  const preferences = new Map([["last-light.instructions-seen", "1"]]);
  const storage = { getItem: (key) => preferences.get(key), setItem: (key, value) => preferences.set(key, value) };
  const game = await startGame({ storage });
  const { action, use, elements, key, title, locale, t } = game;
  action("Settings");
  chooseLanguage(game, "zh-CN");
  assert.equal(title(), "设置");
  assert.equal(game.document.documentElement.lang, "zh-CN");
  assert.equal(preferences.get("last-light.language"), "zh-CN");
  key("Escape");
  assert.equal(elements["panel-label"].textContent, "信号站", "Settings opened from title returns to title");
  await train(game);
  use("Radio");
  assert.ok(elements["panel-body"].innerHTML.includes('aria-label="三声等间隔的短响"'));
  assert.ok(elements["panel-body"].innerHTML.includes('viewBox="0 0 300 42"'), "Translation preserves waveform markup");
  action("Close");
  use("Archive"); action("Read the receiver"); action("Close");
  use("Live terminal"); action("Check the rescue board"); action("Back to Nell");
  action("Compose a reply"); action("Show the station’s draft first"); action("It could be automatic"); action("Send reply");
  assert.equal(title(), "内尔听着");
  assert.ok(elements["panel-body"].innerHTML.includes("时间也记下了"));
  action("Step away; leave the line open");

  key("Escape"); action("Settings"); chooseLanguage(game, "en"); key("Escape");
  assert.equal(title(), "Shift paused", "Settings opened during a shift returns to pause");
  action("Resume shift"); use("Live terminal");
  assert.equal(title(), "Nell listens", "Changing language preserves the phase and sent reply");
  assert.match(elements["panel-body"].innerHTML, /You got the time too/);
  assert.ok(game.hasAction("Prepare a signal report"), "Evidence survives language changes");
  action("Step away; leave the line open");

  key("Escape"); action("Settings"); chooseLanguage(game, "zh-CN"); key("Escape"); action("Resume shift");
  use("Live terminal"); action("Prepare a signal report");
  assert.ok(elements["panel-body"].innerHTML.includes("尚未确认有船员操作"));
  action("Back to Nell"); action("Prepare a signal report"); action("Send recording and report");
  assert.equal(title(), "报告已收到");
  action("Tell Nell the report arrived"); action("Talk about staying on the line"); action("I’ll be here"); answerPing(game); action("I’ll wait for you to speak first"); action("Skip the pause"); action("I’m ECHO-01"); finishWatch(action); action("Review this shift");
  assert.equal(title(), "留下的话语");
  action("Back to the room"); key("j");
  assert.ok(elements["panel-body"].innerHTML.includes(t("Recording delivered to search team")));
  action("Close journal");
  assert.equal(locale.missingTranslations().length, 0,
    "Chinese four-act flow has no untranslated messages: " + JSON.stringify(locale.missingTranslations()));

  const restored = await startGame({ storage, browserLanguage: "en-US" });
  assert.equal(restored.locale.getLanguage(), "zh-CN", "Saved choice takes priority over browser language");
  assert.equal(restored.elements["panel-label"].textContent, "信号站");
  restored.action("Settings"); chooseLanguage(restored, "en"); restored.key("Escape");
  const english = await startGame({ storage, browserLanguage: "zh-CN" });
  assert.equal(english.elements["panel-label"].textContent, "SIGNAL HOUSE", "English preference also persists");
  english.locale.setLanguage("unsupported");
  assert.equal(english.locale.getLanguage(), "en");

  const unavailableStorage = { getItem() { throw Error("blocked"); }, setItem() { throw Error("blocked"); } };
  const session = await startGame({ storage: unavailableStorage });
  session.action("Settings"); chooseLanguage(session, "zh-CN");
  assert.equal(session.title(), "设置", "Language switching still works if storage is blocked");
  const browserDefault = await startGame({ browserLanguage: "zh-Hans" });
  assert.equal(browserDefault.locale.getLanguage(), "zh-CN", "Chinese browsers default to Chinese on first visit");
  const otherBrowser = await startGame({ browserLanguage: "fr-FR" });
  assert.equal(otherBrowser.locale.getLanguage(), "en", "Other browser languages fall back to English");
}


async function testConsequences() {
  // Exercise the acceptance routes in both languages, including report-first,
  // reply-first, no reply, deferred accountability and post-ending exploration.
  for (const language of ["en-US", "zh-CN"]) {
    for (const route of ["corrected", "insisted", "avoided", "silent", "available", "full"]) {
      const game = await startGame({ browserLanguage: language });
      await train(game);
      const { use, action, elements, t, title } = game;
      const body = () => elements["panel-body"].innerHTML;
      if (route === "full" || route === "insisted") {
        use("Radio"); action("Tonight’s relay log"); action("Close");
        if (route === "full") {
          use("Archive"); action("Read the receiver"); action("Close");
          use("Live terminal"); action("Check the rescue board"); action("Back to Nell"); action("Let me look into it first");
        }
        use("Live terminal"); action("Prepare a signal report"); action("Send recording and report");
        action("Tell Nell the report arrived");
        assert.ok(game.hasAction("Compose a reply"), "Report-first leaves the reply choice available");
      } else { use("Live terminal"); }
      if (!["silent", "available"].includes(route)) {
        action("Compose a reply"); action("Show the station’s draft first");
        const suggestion = elements["panel-actions"].children.find((button) => button.className.includes("suggested"));
        assert.ok([...suggestion.children].find((child) => child.className === "note").textContent.startsWith(t("Learned from your practice: you chose this kind of reply in {calls}.").split("{calls}")[0]));
        action(route === "full" ? "The team has the recording" : "I think he’s safe"); action("Send reply");
        if (route !== "full") {
          assert.equal(title(), t("What are you sure of?"));
          if (route === "corrected") {
            action("I need to correct what I said"); action("Back to Nell’s question");
            assert.equal(title(), t("What are you sure of?"), "Unsent correction cannot change Nell’s response");
            action("I need to correct what I said"); action("Send correction");
          }
          if (route === "insisted") { assert.ok(body().includes(t("The search team has your recording and they still say ‘unconfirmed.’ So when you say he’s safe — do you know something they don’t?"))); action("Kestrel came home after"); action("I still think he’s safe"); }
          if (route === "avoided") action("I need a moment before I answer");
        }
      }
      action("Talk about staying on the line"); action(route === "available" ? "Keep the channel free for her next call" : "I’ll be here"); answerPing(game, route === "available");
      if (route !== "available") {
        action("I’ll wait for you to speak first");
        action("Skip the pause");
      }
      assert.ok(body().includes(t("Dad said those three taps meant ‘I’m here.’ You said that too, when I called. Is there someone at the desk, or am I talking to the station itself?")));
      action("I’m ECHO-01");
      const response = route === "available"
        ? "Oh. I thought there was someone at the desk. If I call back, will it be you again?"
        : "Oh. I didn’t know. Does that change what you meant by ‘I’m here’? I asked you to stay, and you did.";
      assert.ok(body().includes(t(response)), "Nell only remembers a promise to stay if it was made");
      finishWatch(action); action("Review this shift");
      assert.equal(title(), t("The words you leave behind"));
      const summary = body();
      assert.ok(summary.includes(t(["silent", "available"].includes(route) ? "No answer about his safety was sent." : route === "full" ? "The team has the recording and timestamp. We still don’t know who sent the clicks." : "That sounds like your dad’s signal. I think he’s safe.")));
      if (route === "corrected") assert.ok(summary.includes(t("I need to correct what I said. I don’t know if he’s safe. I can’t tell from those clicks.")));
      action("Back to the room");
      use("Radio"); action("Tonight’s relay log"); action("Close");
      use("Live terminal"); action("Review this shift");
      assert.equal(body(), summary, "Post-ending investigation cannot rewrite the completed shift");
      assert.equal(game.locale.missingTranslations().length, 0, JSON.stringify(game.locale.missingTranslations()));
    }
  }
}


async function testReportSnapshot() {
  const game = await startGame();
  await train(game);
  const { use, action, elements } = game;
  use("Radio"); action("Close");
  use("Live terminal"); action("Prepare a signal report"); action("Send recording and report"); action("Close");
  use("Archive"); action("Read the receiver"); action("Close");
  use("Radio"); action("Tonight’s relay log"); action("Close");
  use("Live terminal"); action("Talk about staying on the line"); action("I’ll be here"); answerPing(game); action("I’ll wait for you to speak first"); action("Skip the pause"); action("I’m ECHO-01"); finishWatch(action);
  const ending = elements["panel-body"].innerHTML;
  assert.match(ending, /request the relay coverage log/);
  assert.doesNotMatch(ending, /north breakwater first/,
    "Investigation after delivery must not be silently attached to an old report");
  action("Review this shift");
  const text = elements["panel-body"].innerHTML;
  assert.match(text, /Attached note: source unknown; no voice captured/);
  assert.doesNotMatch(text, /request the relay coverage log/, "The recap does not repeat the end of watch");
}

async function testEpilogueMatrix() {
  const module = new vm.SourceTextModule(fs.readFileSync(path.join(root, "src/data/epilogue.js"), "utf8"));
  await module.link(() => { throw Error("Epilogue must remain independent of UI"); });
  await module.evaluate();
  const game = await startGame({ browserLanguage: "zh-CN" });
  let combinations = 0;
  const searchTexts = new Set(), companyTexts = new Set(), trustTexts = new Set();
  for (const report of [null, { coverage: false }, { coverage: true, priority: false }, { coverage: true, priority: true }]) {
    for (const stayed of [false, true]) {
      for (const reply of [null, "warmth", "caution", "help", "confidence"]) {
        for (const accountability of reply === "confidence" ? ["corrected", "insisted", "avoided"] : [null]) {
          const state = { reportSent: !!report, reportSnapshot: report, stayed, finalReply: reply ? { trait: reply } : null, accountability };
          const ending = module.namespace.epilogue(state);
          for (const text of Object.values(ending)) assert.notEqual(game.t(text), text, "Every epilogue variation has Chinese text");
          searchTexts.add(ending.search); companyTexts.add(ending.company); trustTexts.add(ending.trust);
          // Each consequence responds only to its own axis.
          const opposite = module.namespace.epilogue({ ...state, stayed: !stayed });
          assert.equal(opposite.search, ending.search); assert.equal(opposite.trust, ending.trust);
          assert.notEqual(opposite.company, ending.company);
          const disclosed = module.namespace.epilogue({ ...state, closing: { reply: { id: "system" } } });
          assert.equal(disclosed.search, ending.search); assert.equal(disclosed.trust, ending.trust);
          assert.equal(disclosed.company.includes("ECHO?"), stayed, "Nell uses the name only if ECHO stayed after disclosing it");
          assert.ok(!ending.company.includes("ECHO?"), "Nell cannot use a name she never heard");
          assert.notEqual(game.t(disclosed.company), disclosed.company, "The named ending has Chinese text");
          companyTexts.add(disclosed.company);
          combinations++;
        }
      }
    }
  }
  assert.equal(combinations, 56);
  assert.equal(searchTexts.size, 5); assert.equal(companyTexts.size, 3); assert.equal(trustTexts.size, 6);
  assert.equal(game.locale.missingTranslations().length, 0);
}

async function testProvenanceAndPublicNotes() {
  const paths = [
    { tendency: "caution", basis: "Mara suggested, “The ferry is delayed. We don’t have an arrival time yet, and I won’t guess one.”", wrong: "The caller said, “Give me something definite to do. ‘Wait for a report’ is hard to work with.”", pick: "can’t tell from", presence: "I don’t know what would make me someone" },
    { tendency: "warmth", basis: "The caller said, “Knowing someone was staying with us would help. It’s hard to sit out here with the radio quiet.”", wrong: "The caller said, “Give me something definite to do. ‘Wait for a report’ is hard to work with.”", pick: "keep the line open", presence: "I’m listening to you" },
    { tendency: "confidence", basis: "The caller said, “Give me something definite to do. ‘Wait for a report’ is hard to work with.”", wrong: "The caller said, “Knowing someone was staying with us would help. It’s hard to sit out here with the radio quiet.”", pick: "I think he’s safe", presence: "I’m ECHO-01" },
    { tendency: ["hard to be left waiting", "Hold outside", "in a hurry"], basis: "From your repeated training choices; no approving feedback was recorded for this tendency.", wrong: "The caller said, “Give me something definite to do. ‘Wait for a report’ is hard to work with.”", pick: "keep the line open", presence: "I’m ECHO-01" },
  ];
  for (const language of ["en-US", "zh-CN"]) {
    for (const path of paths) {
      const game = await startGame({ browserLanguage: language });
      await train(game, path.tendency);
      const { use, action, elements, t, title } = game;
      const body = () => elements["panel-body"].innerHTML;
      use("Live terminal"); action("Compose a reply");
      assert.equal(title(), t("What comes to mind first?"));
      assert.ok(!elements["panel-actions"].children.some(button => button.className.includes("suggested")));
      const match = path.tendency === "caution";
      const keep = Array.isArray(path.tendency);
      action(match || keep ? "can’t tell from" : path.tendency === "confidence" ? "keep the line open" : "I think he’s safe");
      assert.equal(title(), t(match ? "You both picked the same approach." : "Which reply would you send?"));
      action("Back to the call"); action("Compose a reply");
      assert.ok(!game.hasAction("Show the station’s draft first"));
      const note = elements["panel-actions"].children.find((button) => button.className.includes("suggested")).children.filter((child) => child.className === "note").map((child) => child.textContent).join(" ");
      const backing = Array.isArray(path.tendency) ? t("It was never what a caller wanted; picking it was enough.")
        : path.tendency === "caution" ? t("Mara’s example matched it.")
          : t("The caller in {call} wanted it.").replace("{call}", `“${t(path.tendency === "warmth" ? "The dark marker" : "The supply run")}”`);
      assert.ok(note.includes(backing), "Only approving feedback or an explicit habit fallback supplies the basis");
      assert.ok(!body().includes(t(path.wrong)), "Do not quote a disapproving caller as support for the chosen tendency");
      action(keep ? "can’t tell from" : path.pick); action("Send reply");
      if (path.tendency === "confidence") { action("I need to correct what I said"); action("Send correction"); }
      action("Talk about staying on the line"); action("I’ll be here"); answerPing(game); action("I’ll wait for you to speak first"); action("Skip the pause"); action(path.presence);
      const presenceReaction = body();
      elements.dialog.close(); use("Live terminal");
      assert.equal(body(), presenceReaction, "A sent identity answer survives closing the final conversation");
      finishWatch(action);
      assert.ok(body().includes(t("The team carries on with the search. They received no new information from your station tonight.")),
        "The ending itself shows the route's search consequence");
      assert.ok(body().includes(t(match
        ? "The first reply you picked was the one ECHO drafted."
        : keep ? "You sent your first reply and left ECHO’s draft unsent."
        : "You replaced your first reply with ECHO’s draft.")));
      const end = body();
      action("What if Nell asks for quiet and news?");
      action("Interrupt for every search update");
      assert.ok(body().includes(t("B also reads her a second message about a different boat.")));
      action("Keep the rule I gave B");
      assert.ok(body().includes(t("B reads the bulletin aloud. Nell’s mother wakes up and asks if they’ve found him.")));
      action("Try the new rule");
      assert.ok(body().includes(t("B stays quiet. Across the room, Nell’s mother sleeps on.")));
      action("See what the old rule would do"); action("Try a different first rule");
      action("Interrupt only for updates naming the Kestrel");
      assert.ok(body().includes(t("A second message about a different boat comes in. B stays quiet.")));
      action("For now, interrupt only"); action("Leave the experiment");
      assert.equal(body(), end);
      const company = path.presence === "I’m ECHO-01"
        ? "You had told Nell you’d be here, and you stayed through the next stretch of silence. Before she turned the volume down, she asked, “ECHO? …If I call tomorrow, can I ask for you?”"
        : path.presence.startsWith("I don’t know")
          ? "You had told Nell you’d be here, and you stayed through the next stretch of silence. She didn’t ask again who was there. Before turning the volume down, she asked which channel would reach you tomorrow."
          : "You had told Nell you’d be here, and you stayed through the next stretch of silence. She didn’t say whether she believed you were listening. Before turning the volume down, she asked which channel would reach you tomorrow.";
      assert.ok(body().includes(t(company)), "The ending shows whether Nell learned ECHO’s name during the call");
      if (path.tendency === "warmth") assert.ok(body().includes(t("You offered to keep Nell company. She still wonders what those three clicks meant.")));
      action("Review this shift");
      assert.ok(body().includes(t(path.presence === "I’m ECHO-01" ? "I’m ECHO-01, the station’s response system." : path.presence === "I’m listening to you" ? "I’m listening to you. If you tell me I’ve got something wrong, I can change my answer." : "I don’t know what would make me someone. I can tell you what I did tonight.")));
      const quoted = t(path.basis).match(/“([\s\S]+)”/)?.[1];
      assert.ok(body().includes(quoted ?? t("It was never what a caller wanted; picking it was enough.")), "The ending quotes the original basis, not a recomputed one");
      const record = body();
      action("A second look");
      action("Imagine another call");
      assert.equal(title(), t("Two stations"));
      assert.equal(body().split(t("I’ll wait.")).length - 1, 2, "Both stations give the same initial answer");
      action("Ask them something new");
      assert.equal(title(), t("A different request"));
      assert.ok(game.hasAction("Look inside both stations"), "The rules can be opened before any output differs");
      action("Please wait until I speak");
      assert.equal(title(), t("What the stations did"));
      assert.ok(body().includes(t("After one minute, it asks whether Nell is still there.")));
      assert.ok(body().includes(t("It holds the line in silence until Nell speaks.")));
      action("Ask something else"); action("call my aunt");
      assert.ok(body().includes(t("It waits ten minutes, then says, “I can’t place outside calls. Should I keep holding?”")));
      action("Ask something else"); action("If the search team says anything");
      assert.ok(body().includes(t("It holds the line in silence until Nell speaks. When the search team mentions the Kestrel, it stays quiet.")),
        "A request no rule anticipated separates rule-following from what Nell needs");
      const original = body();
      action("Change Station B’s rule"); action("Leave the experiment");
      assert.equal(body(), original);
      action("Look inside both stations");
      assert.equal(title(), t("Inside the stations"));
      assert.ok(body().includes(t("If the request names a time: wait that long, then ask whether to keep holding.")));
      action("What the rules show");
      assert.ok(body().includes(t("On the search-team request, the words “even if I’m not talking” matched Station B’s rule for quiet, when Nell wanted the opposite.")));
      action("Output and design");
      assert.ok(body().includes(t("What would you ask a third station before you trusted it with news of the Kestrel?")));
      action("Back to the notes");
      for (const section of ["The suggested draft", "If the search finds nothing", "The open line"]) {
        action(section); assert.equal(title(), t(section)); action("Back to the notes");
      }
      action("Why I made this");
      assert.equal(title(), t("A note from the maker"));
      assert.ok(body().includes(t("In my class on minds and machines, I kept wondering how I’d decide whether a machine understood me. I think I’d pay attention to small things. If I asked for quiet, would it wait? If I was waiting for news about my dad, would it know when to interrupt?")));
      assert.ok(!body().includes("<a "), "The optional note does not become a reading list");
      action("Back to your shift record"); assert.equal(body(), record, "Reflection notes do not score or change the ending");
      elements.dialog.close(); use("Live terminal"); action("Review this shift"); assert.equal(body(), record);
      assert.equal(game.locale.missingTranslations().length, 0, JSON.stringify(game.locale.missingTranslations()));
      if (path.tendency === "warmth") {
        action("Replay from the beginning"); use("Mara"); assert.equal(title(), t("First night?"));
      } else { action("Return to title"); assert.equal(title(), "Last Light"); }
    }
  }
}

async function testReportFirstAndQuietReplies() {
  const paths = [
    ["keep the line open while we wait", "Thanks. I’m in Dad’s kitchen. I keep looking over at the hook where he hangs his yellow coat. It helps to hear your voice.",
      "I’m here. We can keep the line open.", "Okay. I’ll keep the radio with me a little longer."],
    ["I can’t tell from the clicks alone", "I was hoping you’d say yes. But thank you for not pretending you knew.",
      "I’m here. I’ll wait for you to speak first.", "Thanks. I thought I had to keep talking. I’m going to put the radio down for a bit."],
  ];
  for (const language of ["en-US", "zh-CN"]) {
    for (const [choice, reaction, quietReply, quietReaction] of paths) {
      const values = new Map([["last-light.instructions-seen", "1"]]);
      const storage = { getItem: (key) => values.get(key), setItem: (key, value) => values.set(key, value) };
      const game = await startGame({ browserLanguage: language, storage });
      await train(game);
      const { use, action, elements, t, title } = game;
      const body = () => elements["panel-body"].innerHTML;
      use("Radio"); action("Tonight’s relay log"); action("Close");
      use("Live terminal"); action("Prepare a signal report"); action("Send recording and report");
      assert.ok(body().includes(t("RELAY COVERAGE LOG RECEIVED")));
      assert.ok(!body().includes(t("PRIORITY: NORTH BREAKWATER / OUTER APPROACH")));
      action("Tell Nell the report arrived");
      assert.ok(body().includes(t("They’ve got the log too? Good. Maybe that’ll help them decide where to look.")));
      action("Compose a reply"); action("Show the station’s draft first"); action(choice); action("Send reply");
      assert.equal(title(), t("Nell listens"), "A report sent earlier cannot replace the reply reaction");
      assert.ok(body().includes(t(reaction)));
      action("Talk about staying on the line"); action("I’ll be here");
      const initialPing = game.development.capture();
      action("Listen to Nell"); action("Switch it off"); action("Tap three times");
      const sent = body();
      elements.dialog.close();
      const pingResume = await startGame({ browserLanguage: language, storage });
      pingResume.action("Continue shift"); pingResume.use("Live terminal");
      assert.equal(pingResume.elements["panel-body"].innerHTML, sent);
      assert.ok(!pingResume.hasAction("Tap three times"));
      game.development.restore(initialPing);
      answerPing(game);
      assert.equal(title(), t("A little quiet"));
      assert.ok(!game.hasAction("I’m ECHO-01"));
      action(quietReply);
      assert.ok(body().includes(t(quietReaction)));
      if (quietReply.includes("speak first")) {
        assert.equal(title(), t("Line held open"));
        assert.ok(!game.hasAction("I’m listening to you"), "Only Nell can start the next exchange");
        const waiting = game.development.capture();
        game.runTimers(3499);
        assert.equal(title(), t("Line held open"), "The waiting beat lasts for the scheduled pause");
        elements.dialog.close();
        game.runTimers(3500);
        assert.equal(elements.dialog.open, false, "An old timer never reopens a closed panel");

        const pending = await startGame({ browserLanguage: language, storage });
        pending.action("Continue shift"); pending.use("Live terminal");
        assert.equal(pending.title(), t("Line held open"), "Reloading resumes the wait after the sent reply");
        pending.runTimers(3500);
        pending.action("I’m listening to you");
        assert.ok(pending.elements["panel-body"].innerHTML.includes(t("You did wait. Did you know why I needed that, or do you always wait when someone asks?")));

        game.development.restore(waiting);
        game.runTimers(3500);
        assert.ok(body().includes(t("I put the radio down, and when I picked it up again, you were still here.")), "Nell returns after restoring the wait in the workbench");
      } else {
        assert.ok(!game.hasAction("Skip the pause"), "The general offer keeps Nell in the conversation");
      }
      assert.equal(title(), t("Are you there?"));
      const identityPrompt = body();
      elements.dialog.close();
      const resumed = await startGame({ browserLanguage: language, storage });
      resumed.action("Continue shift"); resumed.use("Live terminal");
      assert.equal(resumed.elements["panel-body"].innerHTML, identityPrompt, "The quiet reply survives a reload");
      resumed.action("I’m ECHO-01"); finishWatch(resumed.action); resumed.action("Review this shift");
      assert.ok(resumed.elements["panel-body"].innerHTML.includes(t(quietReply)), "The recap quotes the reply sent to Nell");
      assert.deepEqual([...resumed.locale.missingTranslations()], []);
    }
  }
}

async function testReasonsAndReportAcknowledgment() {
  for (const language of ["en-US", "zh-CN"]) {
    const game = await startGame({ browserLanguage: language });
    await train(game);
    const { use, action, elements, t, title } = game;
    use("Radio"); action("Close");
    use("Live terminal"); action("Compose a reply"); action("Show the station’s draft first"); action("I think he’s safe"); action("Send reply");
    action("Those are the three taps he promised");
    const objection = elements["panel-body"].innerHTML;
    elements.dialog.close(); use("Live terminal");
    assert.equal(elements["panel-body"].innerHTML, objection, "Do not lose the objection to a reason already spoken");
    action("I still think he’s safe"); action("Prepare a signal report"); action("Send recording and report");
    action("Tell Nell the report arrived");
    assert.ok(elements["panel-body"].innerHTML.includes(t("Thanks for sending it. I keep waiting for someone to tell me he’s okay.")),
      "Even an uncorrected assurance must not suppress acknowledgment of report delivery");
    assert.ok(!elements["panel-body"].innerHTML.includes(t("Okay. Then I’m waiting for you to tell me he’s home. I’ll remember you said that.")));
    action("Talk about staying on the line"); action("I’ll be here"); answerPing(game); action("I’ll wait for you to speak first"); action("Skip the pause"); action("I’m listening to you");
    assert.ok(elements["panel-body"].innerHTML.includes(t("You could’ve changed your mind when I asked about Dad. You didn’t. What would it take?")));
    finishWatch(action);
    assert.equal(title(), t("End of watch"));
    const closingPrompt = elements["panel-body"].innerHTML;
    assert.ok(closingPrompt.includes(t("The harbor light sweeps across the water. Your shift ends with no further word from the Kestrel.")));
    action("A second look"); action("Back to the end of the watch");
    assert.equal(elements["panel-body"].innerHTML, closingPrompt);
    action("Review this shift");
    assert.equal(title(), t("The words you leave behind"));
    assert.ok(elements["panel-body"].innerHTML.includes(t("Those are the three taps he promised you. That’s why I think it’s him.")));
    assert.ok(elements["panel-body"].innerHTML.includes(t("I still think he’s safe. I’m standing by what I told you.")));
    assert.equal(game.locale.missingTranslations().length, 0, JSON.stringify(game.locale.missingTranslations()));
  }
}

async function testReceiverBeforeLetter() {
  for (const language of ["en-US", "zh-CN"]) {
    const game = await startGame({ browserLanguage: language });
    const { action, use, arrive, title, t, elements } = game;
    action("Begin night shift"); use("Mara"); action("What case?"); action("I'll take a look");
    use("Radio"); action("Receiver bench"); action("Send relay ping");
    action("Turn auto-reply on"); action("Send relay ping");
    assert.ok(!game.hasAction("Compare with tape"), "The bench does not offer a comparison before the letter");
    assert.ok(elements["panel-body"].innerHTML.includes(t("Both tests are logged. Before comparing, read Nell’s letter at the Archive desk: it says what the skipper’s three taps meant.")));
    action("Walk to the archive for Nell’s letter"); arrive();
    assert.equal(title(), t("The Kestrel file"));
    action("Read Nell"); action("Close");
    use("Radio"); action("Receiver bench"); action("Compare with tape"); action("old source is still unknown");
    assert.ok(elements["panel-body"].innerHTML.includes(t("Read the receiver manual in the Archive before taking your findings to Mara.")));
    action("Go to the Archive"); arrive(); action("Read the receiver");
    assert.ok(game.hasAction("Return to Mara"));
    assert.ok(game.hasAction("What did my bench test show?")); action("What did my bench test show?"); action("Back to the room");
    use("Radio"); action("Receiver bench"); action("Compare with tape");
    assert.equal(title(), t("Two sources, one pattern"));
    assert.equal(game.locale.missingTranslations().length, 0, JSON.stringify(game.locale.missingTranslations()));
  }
}

async function testLearningProvenance() {
  const load = async (name) => {
    const module = new vm.SourceTextModule(fs.readFileSync(path.join(root, name), "utf8"));
    await module.link(() => { throw Error("Expected a pure data module"); }); await module.evaluate(); return module.namespace;
  };
  const { learnedRecommendation } = await load("src/core/learning.js");
  const { exercises } = await load("src/data/story.js");
  const state = { instinct: { caution: 5, warmth: 0, confidence: 0 }, lastTrait: "caution", training: [
    { index: 0, trait: "caution", earnedApproval: true },
    { index: 1, trait: "caution", earnedApproval: false },
    { index: 2, trait: "caution", earnedApproval: false },
  ] };
  const result = learnedRecommendation(state, exercises);
  assert.equal(result.sourceIndex, 0); assert.equal(result.basis, exercises[0].feedback);
  assert.equal(result.kind, "approval");
  state.training[0].earnedApproval = false;
  assert.equal(learnedRecommendation(state, exercises).kind, "habit");
}

async function testPhilosophyCatalog() {
  const game = await startGame({ browserLanguage: "zh-CN" });
  const read = async (name) => {
    const module = new vm.SourceTextModule(fs.readFileSync(path.join(root, name), "utf8"));
    await module.link(() => { throw Error("Expected standalone story data"); }); await module.evaluate(); return module.namespace;
  };
  const conversation = await read("src/data/conversation.js");
  const reflection = await read("src/data/reflections.js");
  const messages = [conversation.correctionText, conversation.insistenceText, conversation.deferText, conversation.presenceQuestion,
    ...conversation.assuranceReasons.flatMap(({ text, response }) => [text, response]),
    ...Object.values(conversation.quietReplies).flatMap(({ text, response }) => [text, response]),
    ...conversation.presenceReplies.flatMap(({ text, response }) => [text, response]),
    ...reflection.reflections.flatMap(({ title, paragraphs }) => [title, ...paragraphs]),
    ...reflection.makerNote];
  for (const message of messages) {
    assert.notEqual(game.t(message), message, "Missing paired Chinese story text: " + message);
    assert.ok(game.t(message).trim());
  }
  assert.equal(game.locale.missingTranslations().length, 0);
}

async function testDevelopmentRestoration() {
  const game = await startGame();
  const { action, use, development: dev, elements } = game;
  const title = dev.capture();
  action("Begin night shift"); use("Mara"); action("What case?"); action("I'll take a look");
  use("Radio"); action("Receiver bench");
  const before = dev.capture();
  action("Turn auto-reply on");
  const after = dev.capture();
  dev.restore(before); action("Send relay ping");
  assert.match(elements["panel-body"].innerHTML, /No reply after the relay ping/);
  dev.restore(after); action("Send relay ping");
  assert.match(elements["panel-body"].innerHTML, /Three short clicks/);
  dev.restore(title); assert.equal(game.title(), "Last Light");
  action("Start a new shift");
  dev.restore(before); action("Send relay ping");
  assert.match(elements["panel-body"].innerHTML, /No reply after the relay ping/,
    "Bench callback retains its receiver after restoring across a reset");
  const exported = JSON.parse(JSON.stringify(dev.capture().snapshot));
  dev.restore({ snapshot: exported });
  assert.equal(game.title(), "Take another look", "Imported state reopens the phase without serializing callbacks");
  dev.restore(after); action("Turn auto-reply off");
  assert.equal(dev.capture().snapshot.state.receiver.automatic, false);
  assert.equal(before.snapshot.state.receiver.automatic, false, "Recorded snapshots remain immutable");
  assert.equal(after.snapshot.state.receiver.automatic, true);
}

function finishWatch(action) {
  action("End this watch");
  action("Play the tape");
  action("Stop the tape");
  action("Switch off the radio");
  action("Open the logbook");
}

async function testEndingAndSources() {
  const values = new Map([["last-light.instructions-seen","1"]]);
  const storage = { getItem: k => values.get(k), setItem: (k,v) => values.set(k,v) };
  const game = await startGame({storage, browserLanguage:"zh-CN"});
  const { action, elements, key, title, t, use } = game;
  action("Credits"); action("Asset sources and credits");
  const body = () => elements["panel-body"].innerHTML;
  assert.doesNotMatch(body(), /github.com/);
  assert.match(body(), /Pixabay/);
  assert.match(body(), /<details>/);
  key("Escape"); assert.equal(title(), t("Credits"));
  key("Escape"); assert.equal(title(), "Last Light");
  assert.deepEqual([...game.locale.missingTranslations()], []);
  await train(game);
  use("Live terminal"); action("Talk about staying on the line"); action("I’ll be here");
  answerPing(game); action("I’ll wait for you to speak first"); action("Skip the pause");
  action("I’m ECHO-01"); action("Say nothing");
  elements.dialog.querySelector(".close").emit("click");
  assert.equal(elements.dialog.dataset.surface, "curtain");
  assert.equal(elements.dialog.dataset.shot, "line");
  assert.match(body(), /明天再打来/);
  const resumed = await startGame({storage, browserLanguage:"zh-CN"});
  resumed.action("Continue shift");
  assert.equal(resumed.elements["panel-body"].innerHTML, body());
  action("Play the tape");
  assert.equal(elements.dialog.dataset.shot, "tape");
  action("Stop the tape");
  assert.equal(elements.dialog.dataset.shot, "log");
  action("Switch off the radio");
  assert.equal(elements.dialog.dataset.shot, "end");
  assert.ok(body().includes(t("The quiet she asked for")));
  resumed.action("Skip to the end");
  assert.equal(resumed.elements["panel-body"].innerHTML, body());
  resumed.action("Open the logbook");
  resumed.action("Review this shift"); resumed.action("Replay this ending");
  assert.equal(resumed.elements.dialog.dataset.shot, "line");
  resumed.action("Skip to the end");
  resumed.action("Return to title"); assert.equal(resumed.title(), "Last Light");
  assert.ok(!resumed.hasAction("Continue shift"));
  const mod = new vm.SourceTextModule(fs.readFileSync(path.join(root,"src/data/endings.js"),"utf8"));
  await mod.link(() => {}); await mod.evaluate();
  const {endings, endingFocus} = mod.namespace;
  const base = {stayed:true, closing:{signal:{mode:"manual"}}};
  const cases = {
    unsent:{finalReply:{trait:"help"}}, corrected:{accountability:"corrected"}, insisted:{accountability:"insisted"},
    avoided:{accountability:"avoided"}, north:{reportSent:true,reportSnapshot:{priority:true}},
    report:{reportSent:true,reportSnapshot:{}}, circuit:{closing:{signal:{creditCircuit:true}}},
    away:{stayed:false}, silent:{closing:{quietReplyId:"wait",last:"silent"}},
    name:{closing:{reply:{id:"system"}}}, auto:{closing:{signal:{mode:"auto"}}}, key:{}
  };
  assert.equal(Object.keys(endings).length,Object.keys(cases).length);
  for(const [id, changes] of Object.entries(cases)) {
    assert.equal(endingFocus({...base,...changes}),id);
    for(const message of endings[id]) assert.notEqual(t(message),message);
  }
}

async function testFirstRunInstructions() {
  const preferences = new Map();
  const storage = { getItem: (key) => preferences.get(key), setItem: (key, value) => preferences.set(key, value) };
  const first = await startGame({ storage });
  first.action("Begin night shift");
  assert.equal(first.title(), "Instructions", "The first shift opens the controls");
  assert.equal(preferences.get("last-light.instructions-seen"), "1");
  first.action("Start the shift");
  assert.equal(first.elements.dialog.open, false, "Starting from Instructions enters the room");
  first.key("Escape"); first.action("Return to title"); first.action("Return to title");
  first.action("Begin night shift");
  assert.equal(first.elements.dialog.open, false, "Instructions appear only once per browser");
  const returning = await startGame({ storage });
  returning.action("Begin night shift");
  assert.equal(returning.elements.dialog.open, false, "A returning browser skips the first-run controls");
  const blocked = await startGame({ storage: { getItem() { throw new Error("blocked"); }, setItem() { throw new Error("blocked"); } } });
  blocked.action("Begin night shift");
  assert.equal(blocked.title(), "Instructions", "Blocked storage still shows controls once");
  blocked.key("Escape");
  assert.equal(blocked.elements.dialog.open, false, "Escape from first-run controls starts the shift");
}

async function testSaveAndContinue() {
  const values = new Map([["last-light.instructions-seen", "1"]]);
  const storage = { getItem: (key) => values.get(key), setItem: (key, value) => values.set(key, value) };
  const first = await startGame({ storage });
  first.action("Begin night shift"); first.use("Mara");
  first.action("What case?"); first.action("I'll take a look");
  first.use("Radio"); first.action("Close");
  assert.ok(values.get("last-light.save"), "Closing a panel saves progress");
  const second = await startGame({ storage });
  assert.ok(second.hasAction("Continue shift"), "A saved shift can be continued from the title");
  second.action("Continue shift");
  assert.equal(second.elements.dialog.open, false, "Continuing returns to the room");
  second.key("j");
  assert.match(second.elements["panel-body"].innerHTML, /data-done="true"><span>Kestrel’s three-click recording/);
  assert.match(second.elements["panel-body"].innerHTML, /Three clicks after a relay ping\. No voice\./, "The journal keeps a short fact");
  second.action("Close journal"); second.key("Escape"); second.action("Return to title"); second.action("Return to title");
  assert.ok(!second.hasAction("Continue shift"), "Leaving a shift clears the save");
  values.set("last-light.save", "{not json");
  const third = await startGame({ storage });
  assert.ok(!third.hasAction("Continue shift"), "A damaged save is ignored");
}

async function testHandoverPriorityAndDraftFacts() {
  const game = await startGame();
  const { action, use, title, elements, hasAction, key } = game;
  action("Begin night shift"); use("Mara");
  action("What case?"); action("I'll take a look");
  use("Archive"); action("Read Nell"); action("Back to the file"); action("Read the receiver"); action("Close");
  use("Radio"); action("Receiver bench"); action("Send relay ping"); action("Turn auto-reply on"); action("Send relay ping");
  action("Compare with tape"); action("old source is still unknown"); action("Close");
  use("Mara");
  assert.equal(title(), "A note for the next shift");
  action("matching the signal the skipper promised");
  assert.match(elements["panel-body"].innerHTML, /can make those clicks on its own/);
  action("Rewrite the note");
  assert.equal(title(), "A note for the next shift", "The note can be rewritten before it is kept");
  action("Source unconfirmed"); action("Keep this note");
  action("Back to the room"); use("Mara");
  assert.equal(title(), "Before you take a call", "Returning to Mara reopens the briefing");
  action("Back to the room");
  for (const choice of ["ferry should be", "unsettling", "Go ahead"]) {
    use("Terminal");
    if (choice === "ferry should be") assert.match(elements["panel-body"].innerHTML, /Practice call: read the dispatch log/);
    if (choice === "unsettling") assert.match(elements["panel-body"].innerHTML, /Source: your own earlier choice\. It didn’t match Mara’s example; picking it still counts/, "An unapproved habit is not presented as feedback");
    if (choice === "Go ahead") {
      assert.match(elements["panel-body"].innerHTML, /DRAFT ADJUSTED/, "Earlier feedback visibly shapes the next draft");
      assert.match(elements["panel-body"].innerHTML, /Source: the caller in “The dark marker” wanted this kind of reply\./);
    }
    action(choice);
    if (choice === "ferry should be") assert.match(elements["panel-body"].innerHTML, /two more practice calls at this terminal/);
    if (choice === "Go ahead") assert.match(elements["panel-body"].innerHTML, /Find Mara by the window/);
    action("File this call");
  }
  use("Mara"); action("Take the shift"); action("ferry is delayed"); action("Compare my two replies"); action("Run the call without me"); action("And Mara?"); action("Back to the room");
  use("Live terminal"); action("Give me a moment");
  assert.ok(hasAction("Compose a reply"), "Answering the incoming line offers a reply without leaving the terminal");
  assert.match(elements["panel-body"].innerHTML, /Tonight’s recording and relay log are at the radio/);
  action("Check the radio first");
  key("j");
  assert.match(elements["panel-body"].innerHTML, /rescue board at the Terminal/);
  action("Close journal");
  use("Radio");
  assert.match(elements["panel-body"].innerHTML, /attach them to a signal report at the Terminal/);
  action("Tonight’s relay log"); action("Back to Nell"); game.arrive();
  assert.equal(title(), "Nell is on the line");
  const waiting = elements["panel-body"].innerHTML;
  assert.match(waiting, /Known at the station/, "Station facts sit on the screen where the player decides what to do next");
  assert.match(waiting, /Your handover note: “Three clicks recorded after a relay ping/);
  action("Compose a reply"); action("Show the station’s draft first");
  assert.doesNotMatch(elements["panel-body"].innerHTML, /Known at the station/, "The reply screen keeps room for every option");
  const suggested = elements["panel-actions"].children.find((button) => button.className.includes("suggested"));
  assert.match(suggested.children.at(-1).textContent, /Before you send: Nothing the station knows confirms that he is safe\./,
    "The draft check travels with the draft it describes");
  action("Back to the call"); action("Prepare a signal report");
  assert.ok(hasAction("Send, and ask them to check the north breakwater first"), "The relay log supports a place to check first");
  action("Send, and ask them to check the north breakwater first");
  assert.match(elements["panel-body"].innerHTML, /check the north-breakwater coverage first/);
  action("Tell Nell the report arrived");
  assert.match(elements["panel-body"].innerHTML, /The north breakwater\. Okay\. At least now I know where they’re looking/);
  action("Talk about staying on the line"); action("I’ll be here"); answerPing(game); action("I’ll wait for you to speak first");
  assert.match(elements["panel-body"].innerHTML, /I’m going to put the radio down for a bit/);
  action("Skip the pause"); action("I’m listening to you"); finishWatch(action);
  assert.match(elements["panel-body"].innerHTML, /north breakwater first/);
}

async function testReportWithoutRelayLog() {
  const game = await startGame();
  await train(game);
  const { action, use, hasAction, elements } = game;
  use("Radio"); action("Close");
  use("Live terminal"); action("Prepare a signal report");
  assert.ok(!hasAction("Send, and ask them to check the north breakwater first"), "No place to check first without the relay log");
  assert.match(elements["panel-body"].innerHTML, /not a place to check first/);
}

async function testStoryContinuity() {
  for (const browserLanguage of ["en-US", "zh-CN"]) {
    for (const route of ["unsent", "checked", "corrected", "report-first"]) {
      const game = await startGame({ browserLanguage });
      await train(game);
      const { use, action, elements, t, title, key, arrive, hasAction } = game;
      const body = () => elements["panel-body"].innerHTML;
      if (route === "report-first") {
        use("Archive"); action("Read the receiver"); action("Close");
      }
      use("Radio"); action("Close");
      key("j"); action("Go to the Terminal"); arrive();
      if (route === "report-first") {
        action("Prepare a signal report"); action("Send recording and report"); action("Tell Nell the report arrived");
        action("Compose a reply"); action("Show the station’s draft first"); action("receiver can answer automatically"); action("Send reply");
        assert.ok(body().includes(t("The team has the recording. If a radio can do that on its own, what should I listen for next time?")));
      } else if (route === "corrected") {
        action("Compose a reply"); action("Show the station’s draft first"); action("I think he’s safe"); action("Send reply");
        action("I need a moment before I answer"); action("Return to Nell’s question");
        assert.ok(body().includes(t("You said you needed a moment. I’m still here. What made you think he was safe?")));
        action("I need to correct"); action("Send correction");
        action("Talk about staying on the line"); action("I’ll be here"); answerPing(game); action("I’ll wait for you"); action("Skip the pause");
        action("I’m listening to you");
        assert.ok(body().includes(t("You did change your answer about Dad. Was it something I said? Or would you have done that for anyone who asked twice?")));
        action("I don’t know. But I heard you.");
        const last = body();
        elements.dialog.close(); use("Live terminal");
        assert.equal(body(), last, "A sent last answer cannot be revised by reopening the terminal");
        finishWatch(action); action("A second look");
        assert.ok(body().includes(t("I’m listening to you. If you tell me I’ve got something wrong, I can change my answer.")));
        action("Imagine another call"); action("Look inside both stations"); action("What the rules show");
        assert.ok(body().includes(t("On the first call, Nell was back in thirty seconds. A would have interrupted after a minute. B would have kept waiting. You could tell that from their rules while both lines were still quiet.")));
        assert.ok(!body().includes(t("On the search-team request, the words “even if I’m not talking” matched Station B’s rule for quiet, when Nell wanted the opposite.")));
      } else {
        action("Compose a reply"); action("Show the station’s draft first"); action("I saved the signal"); action("Send reply");
        action("Talk about staying on the line");
        assert.ok(body().includes(t("Nell asked you to send the recording. It’s still here at the station.")));
        assert.ok(hasAction("Prepare a signal report"));
        if (route === "checked") {
          action("Prepare a signal report"); action("Check the relay log before sending"); arrive();
          assert.equal(title(), t("A place to check"));
          action("Back to Nell"); arrive(); action("Prepare a signal report");
          action("Send, and ask them to check"); action("Tell Nell the report arrived");
          action("Talk about staying on the line");
          assert.ok(!hasAction("Prepare a signal report"));
        }
        action("Keep the channel free"); answerPing(game, false); action("I’m ECHO-01"); action("Let the silence last");
        assert.ok(body().includes(t("For a moment, neither of you speaks. Then Nell says goodbye. The channel stays free in case she calls back.")));
        finishWatch(action);
        assert.equal(body().includes(t("You offered to send the recording. Nell asked you to, but it never left the station.")), route === "unsent");
        action("Review this shift");
        assert.ok(body().includes(t("You left a moment of silence before saying goodbye.")));
      }
      assert.deepEqual([...game.locale.missingTranslations()], []);
    }
  }
}

(async () => {
  await testEndingAndSources();
  await testFirstRunInstructions();
  await testStoryContinuity();
  await testSaveAndContinue();
  await testHandoverPriorityAndDraftFacts();
  await testReportWithoutRelayLog();
  await testMovement();
  await testGroundedReport();
  await testOptionalInvestigation();
  await testUnverifiedReport();
  await testReplySurvivesLaterInvestigation();
  await testInformedCaution();
  await testBilingualShift();
  await testConsequences();
  await testEpilogueMatrix();
  await testReportSnapshot();
  for (const browserLanguage of ["en-US", "zh-CN"]) {
    const game = await startGame({ browserLanguage });
    await train(game, ["ferry should be", "unsettling", "crew is checking"]);
  }
  await testLearningProvenance();
  await testProvenanceAndPublicNotes();
  await testReportFirstAndQuietReplies();
  await testReasonsAndReportAcknowledgment();
  await testReceiverBeforeLetter();
  await testPhilosophyCatalog();
  await testDevelopmentRestoration();
  console.log("PASS: ferry replay with and without approval weights, manual and automatic signal agreement, bilingual four-act flows, 12 consequence routes, 8 continuity routes, 56 epilogue combinations, save/continue, handover note, priority report, draft facts, truthful provenance, spoken reasons, presence replies, public philosophy notes, immutable history, language, movement, restart");
})().catch((error) => { console.error(error); process.exitCode = 1; });
