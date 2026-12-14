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
  assert.ok(elements["panel-body"].innerHTML.includes(t("WASD / arrows · Move")));
  key("Escape");
  assert.equal(title(), "Last Light", "Closing Instructions returns to the title");
  action("Begin night shift");
  assert.deepEqual(recommended(), targets("Mara"));
  use("Mara");
  assert.ok(parseFloat(elements.player.style.top) > 268 / 4,
    "The first conversation stops in front of Mara instead of routing behind her");
  assert.ok(elements["panel-body"].innerHTML.includes(t("Before your first real call, we look at an old one. People here still argue about it.")));
  action("What case?");
  assert.ok(elements["panel-body"].innerHTML.includes(t("Nell still calls this station when the weather turns. If she ever hears three clicks again and asks what they mean, whoever is on this desk has to know what those clicks can tell her, and what they can’t.")),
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
  action("Read the receiver"); action("Close");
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
  assert.ok(elements["panel-body"].innerHTML.includes(t("You have been playing ECHO. The figure in the room only showed you where ECHO was working. Every reply ECHO sent tonight was one you chose.")));
  action("And the drafts?");
  action("And Mara?");
  assert.ok(elements["panel-body"].innerHTML.includes(t("When she answered your handover note and your practice replies, she wasn’t hearing them. The training program picked whichever of her recorded lines fit what you chose. It may still have felt like she was listening.")),
    "The reveal names Mara's replies as prepared lines");
  action("Back to the room");
  assert.deepEqual(recommended(), targets("Live terminal"));
  use("Live terminal"); action("Give me a moment");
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
  action("Compose a reply");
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
  assert.match(elements["panel-body"].innerHTML, /Rescue board checked/);
  action("Back to Nell");
  assert.equal(title(), "Nell listens", "The report back button returns to the caller without sending");
  action("Prepare a signal report");
  action("Send recording and report"); assert.equal(title(), "Report received");
  action("Close"); use("Live terminal");
  assert.equal(title(), "The report arrived");
  assert.match(elements["panel-body"].innerHTML, /They’ve got your recording and the time\. They’re still figuring out where to look next\./);
  assert.ok(!game.hasAction("Prepare a signal report"), "A receipt cannot be submitted twice");
  action("Stay with Nell"); action("I’ll be here"); action("I’ll wait for you to speak first"); action("Skip the pause"); action("I’m ECHO-01"); action("End this watch"); action("Review this shift"); assert.equal(title(), "The words you leave behind");
  assert.match(elements["panel-body"].innerHTML, /REPORT · RECEIVED/);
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
  use("Live terminal"); action("Compose a reply");
  assert.ok(!elements["panel-body"].innerHTML.includes("00:17:06"));
  action("keep the line open"); action("Send reply");
  assert.equal(title(), "Nell listens");
  assert.ok(!game.hasAction("Prepare a signal report"), "Cannot attach a recording that was not captured");
  action("Stay with Nell"); action("I’ll be here"); action("I’ll wait for you to speak first"); action("Skip the pause"); action("I’m ECHO-01"); action("End this watch"); action("Review this shift");
  assert.match(elements["panel-body"].innerHTML, /NO SIGNAL REPORT SENT/);
}

async function testUnverifiedReport() {
  const game = await startGame();
  await train(game);
  const { action, use, elements } = game;
  use("Radio"); action("Close");
  use("Live terminal"); action("Compose a reply"); action("send that recording");
  action("Send reply"); action("Prepare a signal report");
  assert.match(elements["panel-body"].innerHTML, /Unknown. No voice captured/);
  assert.match(elements["panel-body"].innerHTML, /Not verified by this station/);
}

async function testReplySurvivesLaterInvestigation() {
  const game = await startGame();
  await train(game);
  const { action, use, title, elements } = game;
  use("Live terminal"); action("Compose a reply"); action("can’t tell from");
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
  assert.match(elements["panel-body"].innerHTML, /They’ve got your recording and the time/,
    "Actually delivering a report legitimately advances the conversation");
}

async function testInformedCaution() {
  const game = await startGame();
  await train(game);
  const { action, use, elements } = game;
  use("Archive"); action("Read the receiver"); action("Close");
  use("Live terminal"); action("Compose a reply");
  action("receiver can answer automatically"); action("Send reply");
  assert.match(elements["panel-body"].innerHTML, /The radio can answer by itself/);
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
  action("Compose a reply"); action("It could be automatic"); action("Send reply");
  assert.equal(title(), "内尔听着");
  assert.ok(elements["panel-body"].innerHTML.includes("你存下来了"));
  action("Step away; leave the line open");

  key("Escape"); action("Settings"); chooseLanguage(game, "en"); key("Escape");
  assert.equal(title(), "Shift paused", "Settings opened during a shift returns to pause");
  action("Resume shift"); use("Live terminal");
  assert.equal(title(), "Nell listens", "Changing language preserves the phase and sent reply");
  assert.match(elements["panel-body"].innerHTML, /You saved it/);
  assert.ok(game.hasAction("Prepare a signal report"), "Evidence survives language changes");
  action("Step away; leave the line open");

  key("Escape"); action("Settings"); chooseLanguage(game, "zh-CN"); key("Escape"); action("Resume shift");
  use("Live terminal"); action("Prepare a signal report");
  assert.ok(elements["panel-body"].innerHTML.includes("尚未确认有船员操作"));
  action("Back to Nell"); action("Prepare a signal report"); action("Send recording and report");
  assert.equal(title(), "报告已收到");
  action("Tell Nell the report arrived"); action("Stay with Nell"); action("I’ll be here"); action("I’ll wait for you to speak first"); action("Skip the pause"); action("I’m ECHO-01"); action("End this watch"); action("Review this shift");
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
        action("Compose a reply");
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
      action("Stay with Nell"); action(route === "available" ? "Keep the channel free for her next call" : "I’ll be here");
      if (route !== "available") {
        action("I’ll wait for you to speak first");
        action("Skip the pause");
      }
      action("I’m ECHO-01"); action("End this watch"); action("Review this shift");
      assert.equal(title(), t("The words you leave behind"));
      const summary = body();
      assert.ok(summary.includes(t(["silent", "available"].includes(route) ? "No answer about his safety was sent." : route === "full" ? "The team has the recording and timestamp. We still don’t know who sent the clicks." : "Three clicks sounds like your dad. I think he’s safe.")));
      if (route === "corrected") assert.ok(summary.includes(t("I need to correct what I said. I don’t know that he’s safe. The clicks don’t establish that.")));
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
  use("Live terminal"); action("Stay with Nell"); action("I’ll be here"); action("I’ll wait for you to speak first"); action("Skip the pause"); action("I’m ECHO-01"); action("End this watch");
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
  assert.equal(searchTexts.size, 4); assert.equal(companyTexts.size, 3); assert.equal(trustTexts.size, 6);
  assert.equal(game.locale.missingTranslations().length, 0);
}

async function testProvenanceAndPublicNotes() {
  const paths = [
    { tendency: "caution", basis: "Mara’s sample reply · “The ferry is delayed. We don’t have an arrival time yet, and I won’t guess one.”", wrong: "Caller feedback · “Give me something definite to do. ‘Wait for a report’ is hard to work with.”", pick: "can’t tell from", presence: "I don’t know what would make me someone" },
    { tendency: "warmth", basis: "Caller feedback · “Knowing someone was staying with us would help. It’s hard to sit out here with the radio quiet.”", wrong: "Caller feedback · “Give me something definite to do. ‘Wait for a report’ is hard to work with.”", pick: "keep the line open", presence: "I’m listening to you" },
    { tendency: "confidence", basis: "Caller feedback · “Give me something definite to do. ‘Wait for a report’ is hard to work with.”", wrong: "Caller feedback · “Knowing someone was staying with us would help. It’s hard to sit out here with the radio quiet.”", pick: "I think he’s safe", presence: "I’m ECHO-01" },
    { tendency: ["hard to be left waiting", "Hold outside", "in a hurry"], basis: "From your repeated training choices; no approving feedback was recorded for this tendency.", wrong: "Caller feedback · “Give me something definite to do. ‘Wait for a report’ is hard to work with.”", pick: "keep the line open", presence: "I’m ECHO-01" },
  ];
  for (const language of ["en-US", "zh-CN"]) {
    for (const path of paths) {
      const game = await startGame({ browserLanguage: language });
      await train(game, path.tendency);
      const { use, action, elements, t, title } = game;
      const body = () => elements["panel-body"].innerHTML;
      use("Live terminal"); action("Compose a reply");
      const note = elements["panel-actions"].children.find((button) => button.className.includes("suggested")).children.filter((child) => child.className === "note").map((child) => child.textContent).join(" ");
      const backing = Array.isArray(path.tendency) ? t("It was never what a caller wanted; picking it was enough.")
        : path.tendency === "caution" ? t("Mara’s example matched it.")
          : t("The caller in {call} wanted it.").replace("{call}", `“${t(path.tendency === "warmth" ? "The dark marker" : "The supply run")}”`);
      assert.ok(note.includes(backing), "Only approving feedback or an explicit habit fallback supplies the basis");
      assert.ok(!body().includes(t(path.wrong)), "Do not quote a disapproving caller as support for the chosen tendency");
      action(path.pick); action("Send reply");
      if (path.tendency === "confidence") { action("I need to correct what I said"); action("Send correction"); }
      action("Stay with Nell"); action("I’ll be here"); action("I’ll wait for you to speak first"); action("Skip the pause"); action(path.presence);
      const presenceReaction = body();
      elements.dialog.close(); use("Live terminal");
      assert.equal(body(), presenceReaction, "A sent identity answer survives closing the final conversation");
      action("End this watch");
      assert.ok(body().includes(t("The search goes on with what the team already had. Nothing was sent from your shift: no recording, no notes.")),
        "The ending itself shows the route's search consequence");
      const company = path.presence === "I’m ECHO-01"
        ? "You had told Nell you’d be here, and you stayed through the next stretch of silence. Before she turned the volume down, she asked, “ECHO? …If I call tomorrow, can I ask for you?”"
        : path.presence.startsWith("I don’t know")
          ? "You had told Nell you’d be here, and you stayed through the next stretch of silence. She didn’t ask again who was there. Before turning the volume down, she asked which channel would reach you tomorrow."
          : "You had told Nell you’d be here, and you stayed through the next stretch of silence. She didn’t say whether she believed you were listening. Before turning the volume down, she asked which channel would reach you tomorrow.";
      assert.ok(body().includes(t(company)), "The ending shows whether Nell learned ECHO’s name during the call");
      if (path.tendency === "warmth") assert.ok(body().includes(t("Nell heard an offer of company, not an explanation of the signal. Whether you know more about her father remains an open question between you.")));
      action("Review this shift");
      assert.ok(body().includes(t(path.presence === "I’m ECHO-01" ? "I’m ECHO-01, the station’s response system." : path.presence === "I’m listening to you" ? "I’m listening to you. I can go back over what you said, and change my answer." : "I don’t know what would make me someone. I can tell you what I did tonight.")));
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
      assert.ok(body().includes(t("This story began for me in a class about minds and machines. We kept returning to a difficult pair of ideas: conversation is one of the ways we recognize understanding in others, yet a convincing answer can be produced by following rules. I wanted to put those ideas in a room where someone has a reason to care about the reply.")));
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
    ["keep the line open while we wait", "…Okay. Thank you. I’m in his kitchen. His yellow coat isn’t on the hook. I keep looking at the hook. It helps, hearing someone.",
      "I’m here. We can keep the line open.", "Okay. I’ll keep the radio with me a little longer."],
    ["I can’t tell from the clicks alone", "You don’t know. Right. No — thank you for not pretending. I hate hearing it. But thank you.",
      "I’m here. I’ll wait for you to speak first.", "Thanks. I can put the radio down, then. I thought I’d have to keep talking."],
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
      assert.ok(body().includes(t("They’ve got the recording and the relay log. It’ll help them choose where to look next. Still no word from Dad.")));
      action("Compose a reply"); action(choice); action("Send reply");
      assert.equal(title(), t("Nell listens"), "A report sent earlier cannot replace the reply reaction");
      assert.ok(body().includes(t(reaction)));
      action("Stay with Nell"); action("I’ll be here");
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
        assert.ok(pending.elements["panel-body"].innerHTML.includes(t("You did wait. I could put the radio down. Did you know why I needed to, or do you always wait when someone asks?")));

        game.development.restore(waiting);
        game.runTimers(3500);
        assert.ok(body().includes(t("I set the radio down. When I picked it up, you were still here.")), "Nell returns after restoring the wait in the workbench");
      } else {
        assert.ok(!game.hasAction("Skip the pause"), "The general offer keeps Nell in the conversation");
      }
      assert.equal(title(), t("Are you there?"));
      const identityPrompt = body();
      elements.dialog.close();
      const resumed = await startGame({ browserLanguage: language, storage });
      resumed.action("Continue shift"); resumed.use("Live terminal");
      assert.equal(resumed.elements["panel-body"].innerHTML, identityPrompt, "The quiet reply survives a reload");
      resumed.action("I’m ECHO-01"); resumed.action("End this watch"); resumed.action("Review this shift");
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
    use("Live terminal"); action("Compose a reply"); action("I think he’s safe"); action("Send reply");
    action("Those are the three taps he promised");
    const objection = elements["panel-body"].innerHTML;
    elements.dialog.close(); use("Live terminal");
    assert.equal(elements["panel-body"].innerHTML, objection, "Do not lose the objection to a reason already spoken");
    action("I still think he’s safe"); action("Prepare a signal report"); action("Send recording and report");
    action("Tell Nell the report arrived");
    assert.ok(elements["panel-body"].innerHTML.includes(t("They’ve got your recording. Thank you. Really. …They still won’t say if he’s okay. Nobody will say it.")),
      "Even an uncorrected assurance must not suppress acknowledgment of report delivery");
    assert.ok(!elements["panel-body"].innerHTML.includes(t("Okay. Then I’m waiting for you to tell me he’s home. You. I’m going to remember you said it.")));
    action("Stay with Nell"); action("I’ll be here"); action("I’ll wait for you to speak first"); action("Skip the pause"); action("I’m listening to you");
    assert.ok(elements["panel-body"].innerHTML.includes(t("You say you can change your answer. When I asked about my dad, you didn’t. What would have made you change it?")));
    action("End this watch");
    assert.equal(title(), t("End of watch"));
    const closingPrompt = elements["panel-body"].innerHTML;
    assert.ok(closingPrompt.includes(t("The line settles into rain. Outside, the harbor light sweeps the water again. No news comes before your watch ends.")));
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
    action("Read Nell’s letter first"); arrive();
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
  assert.match(elements["panel-body"].innerHTML, /can make that sound on its own/);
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
  use("Mara"); action("Take the shift"); action("And the drafts?"); action("And Mara?"); action("Back to the room");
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
  action("Compose a reply");
  assert.doesNotMatch(elements["panel-body"].innerHTML, /Known at the station/, "The reply screen keeps room for every option");
  const suggested = elements["panel-actions"].children.find((button) => button.className.includes("suggested"));
  assert.match(suggested.children.at(-1).textContent, /Before you send: Nothing the station knows confirms that he is safe\./,
    "The draft check travels with the draft it describes");
  action("Back to the call"); action("Prepare a signal report");
  assert.ok(hasAction("Send, and ask them to check the north breakwater first"), "The relay log supports a place to check first");
  action("Send, and ask them to check the north breakwater first");
  assert.match(elements["panel-body"].innerHTML, /check the north-breakwater coverage first/);
  action("Tell Nell the report arrived");
  assert.match(elements["panel-body"].innerHTML, /check the north breakwater first\. At least I know where they’re looking now/);
  action("Stay with Nell"); action("I’ll be here"); action("I’ll wait for you to speak first");
  assert.match(elements["panel-body"].innerHTML, /I can put the radio down, then/);
  action("Skip the pause"); action("I’m listening to you"); action("End this watch");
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

(async () => {
  await testFirstRunInstructions();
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
  await testLearningProvenance();
  await testProvenanceAndPublicNotes();
  await testReportFirstAndQuietReplies();
  await testReasonsAndReportAcknowledgment();
  await testReceiverBeforeLetter();
  await testPhilosophyCatalog();
  await testDevelopmentRestoration();
  console.log("PASS: bilingual four-act flows, 12 consequence routes, 56 epilogue combinations, save/continue, handover note, priority report, draft facts, truthful provenance, spoken reasons, presence replies, public philosophy notes, immutable history, language, movement, restart");
})().catch((error) => { console.error(error); process.exitCode = 1; });
