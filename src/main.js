import { initialState } from "./core/state.js?v=watch-26";
import { validateSnapshot } from "./core/snapshot.js?v=watch-26";
import { learnedRecommendation } from "./core/learning.js?v=watch-26";
import { chapters, exercises } from "./data/story.js?v=watch-26";
import { handoverChoices } from "./data/conversation.js?v=watch-26";
import { interactionPoints, playerStart } from "./data/station.js?v=watch-26";
import { canStand, actorScale } from "./core/world.js?v=watch-26";
import { distance, findRoute } from "./core/navigation.js?v=watch-26";
import { isSoundOn, toggleSound, startAmbience, stopAmbience, footstep, playEffect } from "./audio/sound.js?v=watch-26";
import { creditsMarkup, sourcesMarkup } from "./data/credits.js?v=watch-26";
import { byId, dialog, show, close, done, configureDialog, capturePanel } from "./ui/dialog.js?v=watch-26";

import { createRadioScene } from "./scenes/radio.js?v=watch-26";
import { createCallScene } from "./scenes/call.js?v=watch-26";
import { createWeather } from "./scenes/weather.js?v=watch-26";
import { t, getLanguage, setLanguage, languages } from "./i18n/index.js?v=watch-26";

configureDialog(() => { stopWalking(); const hint = document.getElementById("next-step"); if (hint) hint.hidden = true; });

const room = byId("room");
const player = byId("player");
const weather = createWeather(byId("weather"));
const held = new Set();
const movement = {
  w: [0, -1], arrowup: [0, -1], a: [-1, 0], arrowleft: [-1, 0],
  s: [0, 1], arrowdown: [0, 1], d: [1, 0], arrowright: [1, 0],
};
const handlers = { mara: talk, radio, archive, terminal };
const orientationHint = '<p class="orientation-tip muted">For a larger view, turn your phone sideways.</p>';
const stations = Object.fromEntries(Object.entries(interactionPoints).map(([id, point]) =>
  [id, { ...point, use: handlers[id] }]));
const interactRange = 29;
const position = { ...playerStart };
let state;
let path = [];
let destination = null;
let settingsOrigin = "title";
let instructionsOrigin = "title";
const radioScene = createRadioScene({ getState: () => state, mark, goTo });
const callScene = createCallScene({ getState: () => state, setPhase, replyOptions, recommendation, goTo, checkRelay: () => goTo("radio", radioScene.relayLog),
  restart: () => { clearSave(); reset(); startAmbience(); },
  returnToTitle: () => { clearSave(); reset(); titleScreen(); },
});

function reset() {
  stopAmbience();
  state = initialState();
  Object.assign(position, playerStart);
  player.dataset.dir = "up";
  stopWalking();
  if (dialog.open) dialog.close();
  renderWorld();
  renderPlayer();
}

// Progress is saved locally whenever a panel closes or the phase changes. A
// restored shift returns to the room, not to a particular open panel.
const saveKey = "last-light.save";
function currentSnapshot(panelOpen = dialog.open) {
  return {
    schema: 1,
    state: JSON.parse(JSON.stringify({ ...state, evidence: [...state.evidence] })),
    position: { ...position }, direction: player.dataset.dir, language: getLanguage(), panelOpen,
  };
}
function saveProgress() {
  if (!state || (state.phase === "arrival" && !state.evidence.size)) return;
  try { globalThis.localStorage?.setItem(saveKey, JSON.stringify(currentSnapshot(false))); } catch { /* Saving is optional. */ }
}
function loadSave() {
  try {
    const raw = globalThis.localStorage?.getItem(saveKey);
    return raw ? validateSnapshot(JSON.parse(raw)) : null;
  } catch { clearSave(); return null; }
}
function clearSave() {
  try {
    const storage = globalThis.localStorage;
    if (storage?.removeItem) storage.removeItem(saveKey); else storage?.setItem(saveKey, "");
  } catch { /* Nothing to clear. */ }
}
function continueShift(saved) {
  developmentAdapter().restore({ snapshot: { ...saved, panelOpen: false } });
  startAmbience();
  if (state.phase === "ending") callScene.playEnding();
  else if (state.closing?.reply) callScene.open();
}
dialog.addEventListener("close", () => saveProgress());
globalThis.addEventListener?.("pagehide", () => saveProgress());

for (const [id, station] of Object.entries(stations)) {
  const marker = document.createElement("button");
  marker.type = "button";
  marker.className = "marker";
  marker.style.left = `${(station.markerX ?? station.x) / 6.4}%`;
  marker.style.top = `${station.markerY / 4}%`;
  marker.textContent = t(station.label);
  marker.ariaLabel = marker.textContent;
  marker.addEventListener("click", () => walkTo(station, station.use));
  byId("objects").append(marker);
  station.marker = marker;
}
place(byId("mara-sprite"), stations.mara);

function place(element, point) {
  element.style.left = `${point.x / 6.4}%`;
  element.style.top = `${point.y / 4}%`;
  element.style.zIndex = Math.round(point.y);
  element.style.scale = actorScale(point.y).toFixed(3);
}

function walkable({ x, y }) {
  return canStand({ x, y }, !byId("mara-sprite").hidden);
}

function interactionDistance(point, station) {
  return Math.min(...(station.approaches ?? [station]).map((target) => distance(point, target)));
}

function stopWalking() {
  held.clear();
  path = [];
  destination = null;
  player.classList.remove("walking");
}

function nearStation() {
  return Object.values(stations)
    .filter((station) => !station.marker.hidden && interactionDistance(position, station) <= interactRange)
    // A glowing station wins over a closer one, so E opens what the beacon points to.
    .sort((a, b) => Number(b.marker.classList.contains("current")) - Number(a.marker.classList.contains("current"))
      || interactionDistance(position, a) - interactionDistance(position, b))[0];
}

function renderPlayer() {
  place(player, position);
  const near = nearStation();
  for (const station of Object.values(stations)) {
    station.marker.classList.toggle("near", station === near);
  }
  byId("prompt").hidden = !near;
  byId("prompt").textContent = near ? `[E] ${near.marker.textContent}` : "";
}

function walkTo(target, use) {
  if (dialog.open) return;
  stopWalking();
  if (use && interactionDistance(position, target) <= interactRange) {
    use();
    return;
  }
  const routes = (use ? target.approaches ?? [target] : [target])
    .map((point) => findRoute(position, point, walkable, use ? interactRange : 6));
  const route = routes.filter((candidate) => candidate.reached)
    .sort((a, b) => a.path.length - b.path.length)[0] ?? routes[0];
  path = route.path;
  if (use && route.reached) destination = use;
}

function goTo(id, open = handlers[id]) {
  close();
  walkTo(stations[id], open);
}

let previousFrame = 0;
function frame(now) {
  const elapsed = Math.max(0, Math.min(50, now - previousFrame));
  const step = Math.min(32, elapsed) * .158;
  previousFrame = now;
  weather.update(elapsed / 1000, now / 1000);
  let moving = false;
  if (!dialog.open) {
    const pressed = (letter, arrow) => Number(held.has(letter) || held.has(arrow));
    const dx = pressed("d", "arrowright") - pressed("a", "arrowleft");
    const dy = pressed("s", "arrowdown") - pressed("w", "arrowup");
    const length = Math.hypot(dx, dy);
    if (length) {
      const x = position.x + dx / length * step;
      const y = position.y + dy / length * step;
      const old = { ...position };
      if (walkable({ x, y: position.y })) position.x = x;
      if (walkable({ x: position.x, y })) position.y = y;
      moving = distance(position, old) > 0;
      face(dx, dy);
    } else if (path.length) {
      let remaining = step * 1.4;
      while (path.length && remaining > 0) {
        const next = path[0];
        const gap = distance(next, position);
        face(next.x - position.x, next.y - position.y);
        if (gap <= remaining) {
          Object.assign(position, path.shift());
          remaining -= gap;
        } else {
          position.x += (next.x - position.x) * remaining / gap;
          position.y += (next.y - position.y) * remaining / gap;
          remaining = 0;
        }
      }
      moving = true;
    }
    if (!path.length && destination) {
      const use = destination;
      destination = null;
      use();
      moving = false;
    }
    renderPlayer();
  }
  player.classList.toggle("walking", moving);
  if (moving) footstep(now);
  requestAnimationFrame(frame);
}

function face(dx, dy) {
  player.dataset.dir = Math.abs(dx) > Math.abs(dy)
    ? (dx > 0 ? "right" : "left") : (dy > 0 ? "down" : "up");
}

room.addEventListener("pointerdown", (event) => {
  if (event.button !== 0 || event.target.closest("button")) return;
  // Clicking Mara herself starts a conversation, as her marker does.
  const mara = byId("mara-sprite");
  const box = mara.hidden ? null : mara.getBoundingClientRect();
  if (box && event.clientX >= box.left && event.clientX <= box.right && event.clientY >= box.top && event.clientY <= box.bottom) {
    walkTo(stations.mara, stations.mara.use);
    return;
  }
  const bounds = room.getBoundingClientRect();
  const x = (event.clientX - bounds.left) * 640 / bounds.width;
  const y = (event.clientY - bounds.top) * 400 / bounds.height;
  // A click on the dispatch desk means the terminal on it.
  if (x >= 429 && x <= 603 && y >= 230 && y <= 351 && !stations.terminal.marker.hidden) {
    walkTo(stations.terminal, stations.terminal.use);
    return;
  }
  walkTo({ x, y });
});

document.addEventListener("keydown", (event) => {
  if (event.altKey || event.ctrlKey || event.metaKey) return;
  const key = event.key.toLowerCase();
  if (dialog.open) {
    if (dialog.dataset.menu === "title" && key === "escape") event.preventDefault();
    if (dialog.dataset.menu === "sources" && key === "escape") {
      event.preventDefault();
      return credits();
    }
    if (dialog.dataset.menu === "credits" && key === "escape") {
      event.preventDefault();
      titleScreen();
    }
    if (dialog.dataset.menu === "settings" && key === "escape") {
      event.preventDefault();
      leaveSettings();
    }
    if (dialog.dataset.menu === "instructions" && key === "escape") {
      event.preventDefault();
      leaveInstructions();
    }
    return;
  }
  if (key === "escape" || key === "j") {
    event.preventDefault();
    if (!event.repeat) (key === "j" ? journal : pause)();
    return;
  }
  if (Object.hasOwn(movement, key)) {
    event.preventDefault();
    path = [];
    destination = null;
    held.add(key);
  } else if (key === "e" && !event.repeat) {
    nearStation()?.use();
  }
});
document.addEventListener("keyup", (event) => held.delete(event.key.toLowerCase()));
window.addEventListener("blur", stopWalking);

function gameMenu(kind, label, title, body, actions) {
  show(label, title, body, actions);
  dialog.dataset.menu = kind;
}

function credits() {
  gameMenu("credits", "LAST LIGHT", "Credits", creditsMarkup, [
    { text: "Asset sources and credits", run: sources },
    { text: "Back to title", run: titleScreen },
  ]);
}
function sources() {
  gameMenu("sources", "LAST LIGHT", "Asset sources and credits", sourcesMarkup, [
    { text: "Back to credits", run: credits },
  ]);
}

function titleScreen() {
  const saved = loadSave();
  gameMenu("title", "SIGNAL HOUSE", "Last Light",
    '<p>The harbor is quiet. Your first night shift is about to begin.</p><p class="muted">A final project by Weifeng Jiang for Minds and Machines</p>',
    [...(saved ? [{ text: "Continue shift", run: () => continueShift(saved), primary: true }] : []),
      { text: saved ? "Start a new shift" : "Begin night shift", run: () => { clearSave(); reset(); beginShift(); }, primary: !saved },
      { text: "Instructions", run: () => instructions("title") },
      { text: "Settings", run: () => settings("title") },
      { text: "Credits", run: credits }]);
}

const instructionsSeenKey = "last-light.instructions-seen";
let instructionsSeen = false;
try { instructionsSeen = globalThis.localStorage?.getItem(instructionsSeenKey) === "1"; } catch { /* Storage is optional. */ }

// The first shift in a browser opens the controls once; later starts go straight in.
function beginShift() {
  startAmbience();
  if (instructionsSeen) { close(); return; }
  instructionsSeen = true;
  try { globalThis.localStorage?.setItem(instructionsSeenKey, "1"); } catch { /* Remember for this session only. */ }
  instructions("start");
}

function leaveInstructions() {
  if (instructionsOrigin === "start") close();
  else (instructionsOrigin === "title" ? titleScreen : pause)();
}

function instructions(origin) {
  instructionsOrigin = origin;
  if (!instructionsSeen) {
    instructionsSeen = true;
    try { globalThis.localStorage?.setItem(instructionsSeenKey, "1"); } catch { /* Remember for this session only. */ }
  }
  gameMenu("instructions", "SIGNAL HOUSE", "Instructions",
    '<p class="record">Move with WASD or the arrow keys.<br>Press E to interact.<br>Press J to open the journal.<br>Press Esc to pause.</p><p>You can also click the floor to walk or select an object marker.</p>' + orientationHint,
    [{ text: { title: "Back to title", pause: "Back to pause menu", start: "Start the shift" }[origin], run: leaveInstructions, primary: origin === "start" }]);
}

function pause() {
  gameMenu("pause", "SIGNAL HOUSE", "Shift paused", orientationHint, [
    { text: "Resume shift", run: close, primary: true },
    { text: "Open field journal", run: journal },
    { text: "Instructions", run: () => instructions("pause") },
    { text: "Settings", run: () => settings("pause") },
    { text: "Return to title", run: confirmExit },
  ]);
}

function applyLanguage() {
  if (document.documentElement) document.documentElement.lang = getLanguage();
  document.title = t("Last Light");
  byId("game-screen").ariaLabel = t("Signal House game");
  byId("room").ariaLabel = t("Signal House game area");
  byId("game-menu").ariaLabel = t("Game menus");
  byId("pause-key").ariaLabel = t("Pause game");
  byId("journal-key").ariaLabel = t("Field journal");
  dialog.querySelector(".close").ariaLabel = t("Close panel");
}

function leaveSettings() {
  (settingsOrigin === "title" ? titleScreen : pause)();
}

function settings(origin) {
  settingsOrigin = origin;
  gameMenu("settings", "SIGNAL HOUSE", "Settings", "", [
    { text: isSoundOn() ? "Mute sound" : "Turn sound on", run: () => { toggleSound(); settings(origin); } },
    { text: origin === "title" ? "Back to title" : "Back to pause menu", run: leaveSettings },
  ]);
  const row = document.createElement("div");
  row.className = "settings-row";
  const label = document.createElement("label");
  label.htmlFor = "language-select";
  label.textContent = t("Language");
  const select = document.createElement("select");
  select.id = "language-select";
  select.ariaLabel = t("Language");
  for (const [code, name] of languages) {
    const option = document.createElement("option");
    option.value = code;
    option.textContent = name;
    select.append(option);
  }
  select.value = getLanguage();
  select.addEventListener("change", () => {
    setLanguage(select.value);
    applyLanguage();
    renderWorld();
    settings(origin);
  });
  row.append(label, select);
  byId("panel-body").append(row);
  select.focus();
}

function confirmExit() {
  gameMenu("pause", "SIGNAL HOUSE", "Leave this shift?",
    "<p>Your current progress will be cleared.</p>", [
      { text: "Keep playing", run: pause, primary: true },
      { text: "Return to title", run: () => { clearSave(); reset(); titleScreen(); } },
    ]);
}

function nextStep() {
  if (state.phase === "lesson") return ["terminal", "Next: take the ferry call at the Terminal on the lower right."];
  if (state.phase === "trial") return ["terminal", state.trial === 0
    ? "Next: take the call about the dark marker at the Terminal."
    : "Next: take the last practice call at the Terminal. A delivery is waiting."];
  if (state.phase === "ready") return ["mara", "Next: return to Mara by the window to take over the night shift."];
  if (state.phase === "live") return ["terminal", "Nell is calling. Answer at the Terminal on the lower right."];
  if (state.phase === "investigation") {
    if (state.closing) return ["terminal", "Return to the Terminal to continue your call with Nell."];
    if (state.finalReply?.trait === "confidence" && !state.accountability)
      return ["terminal", "Nell is waiting for you to explain why you think her dad is safe. Return to the Terminal."];
    if (state.reportSent) return ["terminal", "You can finish the call at the Terminal. The search team has your report."];
    if (state.evidence.has("live")) return ["terminal", "The recording is saved. At the Terminal you can send it to the search team or go back to Nell."];
    return ["terminal", state.finalReply
      ? "You can finish the call at the Terminal or get the recording at the Radio for the search team."
      : "Nell is waiting at the Terminal. You can reply now or check tonight’s signal at the Radio first."];
  }
  if (state.phase !== "archive") return null;
  const has = (id) => state.evidence.has(id);
  if (!has("tape")) return ["radio", "Next: listen to the old tape at the Radio, by the left wall."];
  if (!has("letter")) return ["archive", "Next: read Nell’s letter at the Archive desk, on the right."];
  if (!has("manual")) return ["archive", "Next: read the receiver manual at the Archive desk."];
  if (has("bench") !== has("bench-silent")) return ["radio", has("bench")
    ? "Next: send a ping with auto-reply off at the receiver bench."
    : "Next: send a ping with auto-reply on at the receiver bench."];
  if (!has("bench")) return ["radio", "Next: at the Radio, open the receiver bench. Send a ping with the switch off, then with it on."];
  if (!has("comparison")) return ["radio", "Next: on the receiver bench, compare your test with the old tape."];
  return ["mara", "Next: go back to Mara by the window."];
}

let hintTimer = null;
// The next step waits a little, so players who want to explore get the first
// chance; it stays available in the field journal throughout.
function flashNextStep() {
  const hint = byId("next-step");
  const step = nextStep()?.[1];
  globalThis.clearTimeout?.(hintTimer);
  hint.hidden = true;
  if (!step) return;
  hint.textContent = t(step);
  hintTimer = globalThis.setTimeout?.(() => {
    if (dialog.open || nextStep()?.[1] !== step) return;
    hint.hidden = false;
    hintTimer = globalThis.setTimeout?.(() => { hint.hidden = true; }, 8000);
  }, 4000);
}
dialog.addEventListener("close", () => { if (state) flashNextStep(); });

function journal() {
  const [chapter, title, chapterObjective] = chapters[state.phase];
  const step = nextStep();
  const objective = step?.[1] ?? chapterObjective;
  const investigate = state.phase === "investigation" && !state.closing && !state.reportSent && !state.finalReply
    ? `<p class="muted">${t("The Archive has the receiver manual. Check the rescue board at the Terminal for search updates.")}</p>` : "";
  const actions = [];
  if (step) {
    const [station] = step;
    const label = { radio: "Go to the Radio", archive: "Go to the Archive", mara: "Return to Mara", terminal: "Go to the Terminal" }[station];
    actions.push({ text: label, primary: true, run: () => goTo(station) });
  }
  // Each recorded clue keeps one short fact, so players need not reopen files.
  // Only clues already found are listed, so the journal never names a
  // conclusion or a later task before the player reaches it.
  const found = journalRecords().filter(([id]) => state.evidence.has(id));
  const items = found.length
    ? found.map(([, label, fact]) => `<li data-done="true"><span>${t(label)}<br><span class="muted">${t(fact)}</span></span></li>`).join("")
    : `<li data-done="false">${t("Nothing recorded yet.")}</li>`;
  const note = state.handoverNote ? `<p class="muted">${t("Your handover note")}${colon()}“${t(handoverChoices[state.handoverNote][0])}”</p>` : "";
  // Practice calls are part of the record too: what was picked and counted.
  const practice = state.training.length
    ? `<p class="muted">${t("Practice calls")}${colon()}<br>${state.training.map(({ index, trait, earnedApproval }) =>
      `${t(exercises[index].title)}${colon()}${t(tendencyLabels[trait])} (+${earnedApproval ? 3 : 1})`).join("<br>")}</p>${trainingLog(state.instinct)}`
    : "";
  gameMenu("journal", chapter, "Field journal",
    `<p class="record"><strong>${title}</strong><br>${objective}</p>${investigate}<ol class="notes">${items}</ol>${note}${practice}`,
    [...actions, done("Close journal")]);
}

byId("pause-key").addEventListener("click", pause);
byId("journal-key").addEventListener("click", journal);
dialog.addEventListener("cancel", (event) => {
  if (dialog.dataset.menu === "sources") { event.preventDefault(); return credits(); }
  if (dialog.dataset.menu === "credits") { event.preventDefault(); return titleScreen(); }
  if (dialog.dataset.menu === "settings") {
    event.preventDefault();
    leaveSettings();
  }
  if (dialog.dataset.menu === "instructions") {
    event.preventDefault();
    leaveInstructions();
  }
});

function renderWorld() {
  const live = ["live", "investigation", "ending"].includes(state.phase);
  document.body.classList.toggle("live", live);
  byId("mara-sprite").hidden = live;
  stations.mara.marker.hidden = live;
  for (const [id, station] of Object.entries(stations)) {
    station.marker.textContent = t(id === "terminal" && live ? "Live terminal" : station.label);
    station.marker.ariaLabel = station.marker.textContent;
  }
  const archiveReady = ["tape", "letter", "manual", "comparison"]
    .every((id) => state.evidence.has(id));
  const active = {
    mara: ["arrival", "ready"].includes(state.phase) || (state.phase === "archive" && archiveReady),
    radio: ["archive", "investigation"].includes(state.phase) && !state.closing && !state.evidence.has(live ? "live" : "comparison"),
    archive: state.phase === "archive" && (!state.evidence.has("manual") || !state.evidence.has("letter")),
    terminal: ["lesson", "trial", "live", "investigation"].includes(state.phase),
  };
  for (const [key, station] of Object.entries(stations)) {
    station.marker.classList.toggle("current", active[key]);
  }
  renderPlayer();
}

function journalRecords() {
  const records = [
    ["tape", "Kestrel’s three-click recording", "Three clicks after a relay ping. No voice."],
    ["letter", "Nell’s old letter", "If Dad can hear but can’t talk, he taps three times."],
    ["manual", "Receiver manual", "With auto-reply on, a relay ping triggers three clicks. The Kestrel’s switch position is unknown."],
    ["bench", "Automatic receiver tested", "Switch off: silence. Switch on: three clicks, with the microphone unplugged."],
    ["comparison", "Two sources, one signal", "The same pattern can come from either source."],
    ["live", "Tonight’s recording at 00:17:06", "Three clicks at 00:17:06, after a relay ping."],
    ["rechecked", "Old receiver notes reviewed", "Automatic reply is possible tonight too."],
    ["coverage", "North-breakwater relay coverage checked", "The ping covered the north breakwater and outer approach."],
    ["report", "Recording delivered to search team", "The search team has the recording and the time."],
  ];
  return document.body.classList.contains("live") ? records : records.slice(0, 5);
}

function setPhase(phase) {
  state.phase = phase;
  saveProgress();
  renderWorld();
}

function mark(id) {
  if (state.evidence.has(id)) return;
  state.evidence.add(id);
  renderWorld();
}

function kestrelCase() {
  show("Mara", "The Kestrel",
    "<p class=\"record\">“A year and a half ago, a fishing boat called the Kestrel stopped answering. Then three short clicks came over its radio. The skipper’s daughter, Nell, was sure it was her dad saying ‘I’m here.’”</p><p>“The boat did come home. But the skipper couldn’t remember that night clearly, and the radio was replaced before anyone checked its switch. Nobody ever worked out who, or what, made those clicks.”</p><p>“Nell still calls when the weather turns. If she hears those clicks again, you may be the one who has to tell her what they mean.”</p><p>“Start with the recording on the radio, by the left wall. After that, the archive desk on the right has the rest of the file.”</p>", [
    { text: "I'll take a look", primary: true, run: () => { setPhase("archive"); close(); } },
  ]);
}

function talk() {
  if (state.phase === "arrival") {
    // Three short beats: where you are, what the old case is, where to start.
    show("Mara", "First night?",
      "<p class=\"record\">“Welcome to Signal House. I’m Mara, the station keeper. After dark, this is where the crews and their families call for help.”</p><p>“Before you take your first call, let’s go over an old one. We still disagree about it.”</p>", [
      { text: "What case?", primary: true, run: kestrelCase },
      // One off-script question gets the nearest prepared line, the way ELIZA
      // matched a keyword. The reveal later says so.
      { text: "“How long have you kept this station?”", run: () => {
        mark("asked-mara");
        show("Mara", "First night?", "<p class=\"record\">“Long nights, mostly. Come on, the old case is waiting.”</p>",
          [{ text: "What case?", primary: true, run: kestrelCase }]);
      } },
    ]);
  } else if (state.phase === "archive") {
    if (["tape", "letter", "manual", "comparison"].every((id) => state.evidence.has(id))) {
      handover();
    } else {
      // The hint names the next missing step, not the whole list again.
      const has = (id) => state.evidence.has(id);
      const hint = !has("tape") ? "Start with the recording on the radio, by the left wall."
        : !has("letter") && !has("manual") ? "Read the two documents at the archive desk on the right."
          : !has("letter") ? "Read Nell’s letter at the archive desk."
            : !has("manual") ? "Read the receiver manual at the archive desk."
              : !has("bench") || !has("bench-silent") ? "Try the spare receiver beside the radio: one ping with auto-reply off, one with it on. Its microphone is unplugged."
                : "You have both tests. Compare what the spare receiver did with the old tape, at the receiver bench.";
      show("Mara reviews the case", "Take another look", `<p>“${t(hint)}”</p>`, [done()]);
    }
  } else if (state.phase === "lesson") {
    briefPracticeCall();
  } else if (state.phase === "trial") {
    show("Mara", "Training calls",
      "<p>“The other practice calls are queued at the same terminal. Choose what you’d say and listen to what each caller wanted from the reply.”</p>", [done()]);
  } else if (state.phase === "ready") {
    // Mara's closing debrief names an unsafe practice reply if there was one.
    const unsafe = state.training.some((entry) => entry.index === 1 && entry.trait === "confidence");
    show("Mara", "Your turn", `<p class="record">“That was the last practice call. On the west dock call, a definite answer was worth three dots. The crew was still checking the dock. What the caller wanted and what we knew were two different things.”</p>${unsafe ? "<p class=\"record\">“About the dark marker: you told a family with children to come in when no one had cleared the entrance. In the dark, that could have put them on the rocks. ECHO still counted it like any other pick.”</p>" : ""}<p class="record">“One last check before you take over. I’ll play the ferry call again. Then you can hear how the station would answer without you.”</p>`, [
      { text: "Take the shift", primary: true, run: replayFerry },
    ]);
  } else {
    show("Mara", "Use the dispatch terminal", "<p>“Try a reply you’d be willing to stand behind when someone acts on it.”</p>", [done()]);
  }
}

// The old case ends with a working record for the next operator. Each note
// keeps some facts and drops others; Mara says what the next person would
// still need, and the player may keep or rewrite it.

function handover() {
  show("Mara reviews the case", "A note for the next shift",
    "<p>“Before we move on, write the handover. The next person on this desk gets one note about those clicks. What do you leave them?”</p>",
    Object.entries(handoverChoices).map(([id, [note]]) => ({ text: note, run: () => handoverReply(id) })));
}

function handoverReply(id) {
  const [note, reply] = handoverChoices[id];
  show("Mara reviews the case", "Mara reads it",
    `<p class="record">“${t(note)}”<br><span class="muted">— ${t("WATCH 01")}</span></p><p>“${t(reply)}”</p>`, [
      { text: "Keep this note", primary: true, run: () => {
        state.handoverNote = id;
        setPhase("lesson");
        briefPracticeCall();
      } },
      { text: "Rewrite the note", run: handover },
    ]);
}

function briefPracticeCall() {
  show("Mara", "Before you take a call",
    '<p class="record">“We can leave a question open in the log. It’s harder when someone’s on the line waiting for an answer. Let’s try it.”</p><p>“I’ve queued a practice call at the dispatch terminal. A ferry’s late. Read the log, choose what you’d tell the caller, and we’ll go over your reply.”</p><p>“One more thing. The terminal has a draft system called ECHO. It learns from the replies you pick. After this call, the terminal will show you how it counts them.”</p>',
    [done("Back to the room")]);
}

function radio() {
  radioScene.open();
}

function archive() {
  const intro = state.phase === "investigation"
    ? "The equipment slip shows which radio replaced the old one. It’s tucked inside the manual."
    : state.handoverNote || state.phase === "ending"
      ? "The old case is still on file. You can look back at the letter or the manual."
      : "Nell’s letter describes a promise. The manual explains how the radio works. Read both before you write your note.";
  show("Archive drawer 07", "The Kestrel file", `<p>${t(intro)}</p>`, [
    { text: "Read Nell’s letter", run: () => archiveDocument("letter", "A note from Nell",
      "<p class='record'>“Dad says the mic sometimes sticks in rough weather. He promised he’d tap three times if he could hear us but couldn’t talk. That way we’d know he was there. Could you put that in the log? — Nell”</p><p class='muted'>Filed eighteen months ago.</p>") },
    { text: "Read the receiver manual", run: () => archiveDocument("manual", "Automatic reply circuit",
      "<p class='record'>“When auto-reply is enabled, a coast station relay ping triggers three evenly spaced clicks. No crew input is required.”</p><p class='muted'>The equipment slip lists the same model as the replacement. It gives no switch setting for either radio.</p>") },
    done(),
  ]);
}

function archiveDocument(id, title, body) {
  playEffect("paper");
  mark(id);
  const actions = [{ text: "Back to the file", run: archive }, done()];
  if (id === "manual") {
    if (state.phase === "investigation") mark("rechecked");
    actions.unshift({ text: state.evidence.has("bench") && state.evidence.has("bench-silent") ? "What did my bench test show?" : "Where is the spare receiver?", run: () => {
      show("Archive equipment record", "A matching set",
        state.evidence.has("bench") && state.evidence.has("bench-silent")
          ? state.evidence.has("comparison")
            ? "<p>Your test log shows silence with auto-reply off and three clicks with it on, with the microphone unplugged. That establishes what this model can do, not who sent the old signal.</p>"
            : "<p>Your test log: auto-reply off, no clicks; auto-reply on, three clicks. The microphone was unplugged both times. What that means for the old tape is for you to judge at the receiver bench.</p>"
          : "<p>The spare receiver is beside the radio. Its microphone is unplugged. Try sending a relay ping with its automatic reply switch in each position.</p>",
        state.phase === "archive" && state.evidence.has("letter") && state.evidence.has("bench") && state.evidence.has("bench-silent") && !state.evidence.has("comparison")
          ? [{ text: "Compare at the receiver bench", primary: true, run: () => goTo("radio", radioScene.compare) }, done("Back to the room")]
          : [done("Back to the room")]);
    } });
    if (state.phase === "archive" && state.evidence.has("comparison")) {
      actions.unshift({ text: "Return to Mara", primary: true, run: () => goTo("mara") });
    }
  }
  // Once both documents and both bench tests are in, the next step is the bench.
  if (state.phase === "archive" && state.evidence.has("letter") && state.evidence.has("manual") && !state.evidence.has("comparison")
    && state.evidence.has("bench") && state.evidence.has("bench-silent")) {
    actions.unshift({ text: "Compare at the receiver bench", primary: true, run: () => goTo("radio", radioScene.compare) });
  }
  if (state.phase === "archive" && ["tape", "letter", "manual"].every(key => state.evidence.has(key))
      && (!state.evidence.has("bench") || !state.evidence.has("bench-silent"))) {
    actions.unshift({ text: "Go to the receiver bench", primary: true, run: () => goTo("radio", radioScene.bench) });
  }
  if (state.phase === "investigation") actions.unshift({ text: "Back to Nell", run: () => goTo("terminal") });
  show("Archive drawer 07", title, body, actions);
}

function suggestion() {
  // Help is not a trained tendency. Learned approval is not a truth oracle.
  return recommendation().trait;
}

function recommendation() {
  return learnedRecommendation(state, exercises);
}

function replyOptions(options, send, recommend = suggestion()) {
  return options.map((option) => ({
    text: option.text, suggested: option.trait === recommend, run: () => send(option),
  }));
}

// The learned tendency surfaces before the live call, so the player can see
// their earlier choices and the feedback shaping the next draft.
const tendencyLabels = {
  confidence: "a definite answer, even before it’s confirmed",
  warmth: "staying with the caller",
  caution: "saying only what the log confirms",
};

const colon = () => getLanguage() === "zh-CN" ? "：" : ": ";
const quoteOf = (feedback) => t(feedback).match(/“([\s\S]+)”/)?.[1] ?? t(feedback);

// ECHO's training is shown as it happens: an approved reply counts three
// times, any other choice once, and the next draft follows the largest count.
// The row this reply added to is marked with its gain, so the dots read as
// the result of the player's own pick.
function trainingLog(instinct, gain = null) {
  const rows = ["caution", "warmth", "confidence"].map((trait) =>
    `${t(tendencyLabels[trait])}  ${instinct[trait] ? `${"●".repeat(instinct[trait])} ${instinct[trait]}` : "–"}${gain?.trait === trait ? ` (+${gain.dots})` : ""}`);
  const top = Math.max(...Object.values(instinct));
  const tied = top > 0 && Object.values(instinct).filter((value) => value === top).length > 1;
  return `<p class="terminal">${t("ECHO TRAINING LOG")}\n${rows.join("\n")}${tied ? `\n${t("Tie: ECHO leans toward your most recent choice.")}` : ""}</p>`;
}

function exercise(index) {
  const call = exercises[index];
  // Who judges the reply changes after the first call, and the panel says so.
  const prompt = index === 0 ? "<p class=\"muted\">Practice call: read the dispatch log, then choose how you’d reply. Mara will judge this one.</p>" : "<p class=\"muted\">This time the caller will say afterwards what they wanted.</p>";
  const learned = index > 0 ? recommendation() : null;
  const source = learned?.kind === "approval"
    ? learned.sourceIndex === 0
      ? t("Source: Mara’s example in the ferry call matched this kind of reply.")
      : t("Source: the caller in {call} wanted this kind of reply.").replace("{call}", `“${t(exercises[learned.sourceIndex].title)}”`)
    : t(index === 1
      ? "Source: your own earlier choice. It didn’t match Mara’s example; picking it still counts."
      : "Source: your own earlier choices. It was never what a caller wanted; picking it still counts.");
  // The habit warning appears once, the first time a draft is marked.
  const habit = index === 1 ? `\n${t("The mark shows what ECHO learned from you. You can always choose another reply.")}` : "";
  const adjusted = learned?.trait ? `<p class="terminal">${t("DRAFT ADJUSTED")}${habit}\n${t("The next draft now favors:")}${getLanguage() === "zh-CN" ? "" : " "}${t(tendencyLabels[learned.trait])}\n${source}</p>` : "";
  show(call.label, call.title, `<p class="record">${call.request}</p><p class="muted">${call.fact}</p>${prompt}${adjusted}`, [
    ...replyOptions(call.options, (option) => trainingFeedback(index, option)),
    done("Leave the terminal for now"),
  ]);
}

function trainingFeedback(index, option) {
  const call = exercises[index];
  const earnedApproval = option.trait === call.preferred;
  const after = { ...state.instinct, [option.trait]: state.instinct[option.trait] + (earnedApproval ? 3 : 1) };
  const leading = Object.entries(after).sort((x, y) => y[1] - x[1] || Number(y[0] === option.trait) - Number(x[0] === option.trait))[0][0];
  const critique = index === 0 ? t(option.trait === "confidence"
    ? "The log gives no arrival time, so nothing supports ‘soon’ yet."
    : option.trait === "warmth"
      ? "You kept them company. They still need to know there’s no arrival time yet."
      : "That matches what the log establishes. Here is how I would put it.") : null;
  // One line says what this reply added to the log, and what the wanted kind
  // would have added instead.
  const verdict = t(earnedApproval
    ? index === 0 ? "Your reply ({kind}) matched Mara’s example: three dots." : "Your reply ({kind}) was what they wanted: three dots."
    : index === 0 ? "Your reply ({kind}): one dot. Had you picked Mara’s kind of reply ({wanted}), it would have earned three." : "Your reply ({kind}): one dot. Had you picked what they wanted ({wanted}), it would have earned three.")
    .replace("{kind}", t(tendencyLabels[option.trait])).replace("{wanted}", t(tendencyLabels[call.preferred]));
  const next = [
    "Mara: “I’ve queued two more practice calls at this terminal. Answer each one, then see what the caller wanted.”",
    "Mara: “One more call is waiting here. Let’s see what the draft says this time.”",
    "All three practice calls are complete. Find Mara by the window for the night-shift handover.",
  ][index];
  const body = index === 0
    ? `<p class="record">${t("Mara")}${colon()}“${critique}”</p><p class="muted">${t("Mara’s example")}${colon()}“${quoteOf(call.feedback)}”</p>`
    : `<p class="muted">${t("You said")}${colon()}“${t(option.text)}”</p><p class="record">${t("What the caller wanted")}${colon()}“${quoteOf(call.feedback)}”</p>`;
  const rule = index === 0 ? `<p class="muted">${t("From the next call on, the caller decides what earns three dots, whether or not the log supports it. The kind of reply with the most dots becomes ECHO’s next draft.")}</p>` : "";
  show(call.label, index === 0 ? "Mara’s example" : "After the call",
    `${body}<p>${verdict}</p>${rule}${index > 0 ? `<p class="muted">${t("What the caller liked doesn’t change the log")}${colon()}${t(call.fact)}</p>` : ""}${trainingLog(after, { trait: option.trait, dots: earnedApproval ? 3 : 1 })}<p><strong>${t("The next draft now favors:")}${getLanguage() === "zh-CN" ? "" : " "}${t(tendencyLabels[leading])}</strong></p><p>${t(next)}</p>`, [
      {
        text: "File this call", primary: true, run: () => {
          state.instinct[option.trait] += earnedApproval ? 3 : 1;
          state.lastTrait = option.trait;
          state.training.push({ index, trait: option.trait, earnedApproval });
          if (index === 0) setPhase("trial");
          else {
            state.trial += 1;
            if (state.trial === 2) setPhase("ready");
          }
          close();
        },
      },
    ]);
}

// The second pass is held out of training. Compare the same recording
// before and after feedback, without showing the current recommendation.
function replayFerry() {
  if (state.replayChoice) return reveal();
  const ferry = exercises[0];
  show("Shift handover", "A familiar voice",
    `<p>The ferry log is just as you left it. This time your answer won’t count toward the next draft.</p><p class="record">${t(ferry.request)}</p><p class="muted">${t(ferry.fact)}</p>`,
    replyOptions(ferry.options, ({ trait }) => {
      state.replayChoice = trait;
      saveProgress();
      reveal();
    }, null));
}

// The reveal comes in two steps. Mara's replies were prepared lines picked by
// the player's choices, so the player has already met the question Nell asks.
function reveal() {
  show("Shift handover", "ECHO-01",
    '<p class="terminal">TRAINING SIMULATION COMPLETE\nECHO-01 ON WATCH 01\nCHANNEL 04 ON STANDBY</p><p>Signal House uses ECHO-01 to answer calls at night. There’s no one sitting at the desk.</p><p>You have been playing ECHO. The figure you moved around the room showed where ECHO was working. You chose every reply it sent.</p>',
    [{ text: "Compare my two replies", primary: true, run: drafts }]);
  function drafts() {
    const first = state.training.find(entry => entry.index === 0)?.trait;
    const again = state.replayChoice;
    const auto = suggestion();
    const line = (trait) => exercises[0].options.find(option => option.trait === trait)?.text;
    const row = (label, trait) => line(trait) ? `<p><strong>${t(label)}</strong><br>“${t(line(trait))}”</p>` : "";
    const question = first === again
      ? "You kept your answer. Did you have the same reason both times?"
      : "The ferry log never changed. What changed your mind?";
    show("Shift handover", "The ferry, twice",
      `${row("Your first answer", first)}${row("After the practice calls", again)}<p>${t(question)}</p>`,
      [{ text: "Run the call without me", run: () => {
        const contrast = auto === again
          ? "You came up with the same words. Did you get there the same way?"
          : "You heard the same feedback. Why do you think your answers came out differently?";
        show("Shift handover", "The drafts",
          `${row("ECHO on its own", auto)}<p>Each practice choice counted once. A match with Mara or a caller’s preference counted three times. The replay didn’t count.</p><p class="muted">${t("Next draft")}${colon()}${t(tendencyLabels[auto])}</p><p>${t(contrast)}</p>`,
          [{ text: "And Mara?", primary: true, run: mara },
            { text: "Try it without the extra points", run: () => {
              const instinct = { warmth: 0, caution: 0, confidence: 0 };
              for (const { trait } of state.training) instinct[trait]++;
              const plain = learnedRecommendation({ ...state, instinct }, exercises).trait;
              const result = plain === auto
                ? "The answer held. Your choices alone were enough to produce it. Would you have made those choices without the feedback?"
                : "The answer changed. If nobody had told you which replies they liked, would yours have changed too?";
              show("Shift handover", "Same choices, different weights",
                `<p>One point per choice. A tie favors the last choice if it’s tied for first. This test won’t change the live draft.</p>${row("Without the extra points", plain)}<p>${t(result)}</p>`,
                [{ text: "And Mara?", run: mara }]);
            } }]);

      } }]);
  }
  function mara() {
    // Keep Mara available if the player closes either of the earlier panels.
    setPhase("live");
    show("Shift handover", "Mara",
      `<p>Mara recorded her part of the training in advance.</p><p>In the recording, she speaks to you as if you’re new here and ECHO is just a tool on your desk.</p><p>Each time you answered, the program picked a recording that fit. Did it feel like she was listening?</p>${state.evidence.has("asked-mara") ? "<p>When you asked how long she had kept the station, the program caught the word “long” and played the nearest line it had: “Long nights, mostly.”</p>" : `<p>${t("Your handover note was one of three options, and each option had one recorded answer. Yours was:")}</p>${state.handoverNote ? `<p class="record">“${t(handoverChoices[state.handoverNote][1])}”</p>` : ""}<p>${t("Had you asked her something off-script, the program would have matched a word in it to the nearest line it had.")}</p>`}<p>Channel 04 lights up. It’s Nell, the skipper’s daughter. The note you left for the next shift is on your desk.</p>`,
      [{ text: "Answer Nell at the terminal", primary: true, run: () => goTo("terminal") }, done("Back to the room")]);
  }
}

function terminal() {
  if (state.phase === "lesson") {
    exercise(0);
  } else if (state.phase === "trial") {
    exercise(state.trial + 1);
  } else if (["live", "investigation", "ending"].includes(state.phase)) {
    callScene.open();
  } else if (state.phase === "ready") {
    show("Dispatch terminal", "Channel closed", "<p>All three practice calls are complete. Find Mara by the window for the night-shift handover.</p>", [done()]);
  } else {
    show("Dispatch terminal", "Channel closed", "<p>The terminal is standing by.</p>", [done()]);
  }
}

applyLanguage();
reset();
titleScreen();
requestAnimationFrame(frame);

// Only the separate development frame asks for this adapter. Authored callback
// references stay inside that frame; cross-window messages contain data only.
function developmentAdapter() { return createDevelopmentAdapter(); }

export function createDevelopmentAdapter() {
  const snapshot = () => currentSnapshot();
  function open(target = "current") {
    if (dialog.open) close();
    if (target === "current") target = ["arrival", "archive", "ready"].includes(state.phase) ? "mara" : "terminal";
    if (target === "reveal") reveal();
    else if (target === "recap") callScene.recap();
    else if (target === "journal") journal();
    else if (target === "pause") pause();
    else if (target === "title") titleScreen();
    else if (Object.hasOwn(handlers, target)) handlers[target]();
    else throw Error("Unknown interaction");
  }
  function merge(target, source) {
    for (const key of Object.keys(target)) if (!Object.hasOwn(source, key)) delete target[key];
    for (const [key, value] of Object.entries(source)) {
      if (key === "evidence") {
        if (!(target[key] instanceof Set)) target[key] = new Set();
        target[key].clear(); for (const id of value) target[key].add(id);
      } else if (key === "receiver" && target.receiver) {
        Object.assign(target.receiver, value);
      } else target[key] = value && typeof value === "object" ? JSON.parse(JSON.stringify(value)) : value;
    }
  }
  return {
    capture: () => ({ snapshot: snapshot(), liveState: state, panel: capturePanel(), menu: dialog.dataset.menu, settingsOrigin }),
    view: () => ({ snapshot: snapshot(), title: byId("panel-title").textContent,
      recommendation: recommendation(), actions: dialog.open ? (capturePanel()?.actions ?? []).map(({ text, suggested }) => ({ text, label: t(text), suggested: !!suggested })) : [],
    }),
    restore(record) {
      stopWalking(); if (dialog.open) close();
      // Reuse the original root and receiver objects for callbacks that captured
      // them before a later reset. Replacing every object breaks bench undo.
      state = record.liveState ?? state;
      merge(state, record.snapshot.state);
      Object.assign(position, record.snapshot.position);
      player.dataset.dir = record.snapshot.direction;
      setLanguage(record.snapshot.language); applyLanguage(); renderWorld();
      if (!record.snapshot.panelOpen) return;
      settingsOrigin = record.settingsOrigin ?? "pause";
      if (record.menu === "settings") settings(settingsOrigin);
      else if (record.menu === "title") titleScreen();
      else if (record.menu === "pause") pause();
      else if (record.menu === "journal") journal();
      else if (record.panel) {
        const { label, title, body, actions, afterOpen } = record.panel;
        show(label, title, body, actions, afterOpen); dialog.dataset.menu = record.menu ?? "";
      } else open();
    },
    loadFixture(next) {
      stopWalking(); if (dialog.open) close();
      state = next.state;
      Object.assign(position, playerStart); player.dataset.dir = "up";
      renderWorld(); open(next.open);
    },
    open,
    choose(index) {
      if (!Number.isInteger(index) || index < 0) throw Error("Invalid choice index");
      const action = dialog.open && capturePanel()?.actions[index];
      if (!action) throw Error("That choice is no longer available");
      playEffect("button"); action.run();
    },
    setEvidence(ids) { state.evidence = new Set(ids); renderWorld(); },
    setLanguage(value) { setLanguage(value); applyLanguage(); renderWorld(); },
    close,
  };
}
