import { stopSignal, playEffect } from "../audio/sound.js?v=watch-26";
import { t, translateHtml } from "../i18n/index.js?v=watch-26";

export const byId = (id) => document.getElementById(id);
export const dialog = byId("dialog");
let beforeOpen = () => {};
let returnFocus = null;
let currentPanel = null;

// Development history retains authored callbacks only in memory, never in JSON.
export const capturePanel = () => dialog.open ? currentPanel : null;

export function configureDialog(onOpen) { beforeOpen = onOpen; }

function surfaceFor(label) {
  if (label.startsWith("Mara")) return "dialogue";
  if (label.startsWith("Radio")) return "radio";
  if (label.startsWith("Archive")) return "archive";
  if (["Live call on channel 04", "Rescue board", "Draft reply", "Unsent reply"].includes(label) || label.startsWith("Dispatch") || label.startsWith("Shift handover")) return "terminal";
  if (label.startsWith("Chapter complete")) return "terminal";
  if (label.startsWith("After the line")) return "archive";
  return "wood";
}

// Width-weighted length: CJK characters take roughly two Latin columns.
const visualLength = (text) => [...text].reduce((sum, char) => sum + (/[\u2e80-\u9fff\uff00-\uffef]/.test(char) ? 2 : 1), 0);
const narrowQuery = globalThis.matchMedia?.("(max-width: 700px), (max-height: 550px)");

// The radio tray only fits short device controls. Sentence-length answers move
// the radio into its stacked layout, where every choice is a full-width row.
function applyLayout() {
  const surface = dialog.dataset.surface;
  const device = surface === "radio" || surface === "terminal";
  const labels = (currentPanel?.actions ?? []).map(({ text }) => String(t(text)));
  const dense = surface === "radio" && labels.some((text) => visualLength(text) > 34);
  const narrow = Boolean(narrowQuery?.matches);
  // Wide screens keep sentence-length radio answers on the instrument's own
  // display; only short device keys remain in the tray below it.
  dialog.dataset.layout = device && narrow ? "stacked" : dense ? "screen" : "";
  // Three or more short terminal keys sit two to a row, so none falls below
  // the edge of the screen.
  const short = (limit) => labels.every((text) => visualLength(text) <= limit);
  dialog.dataset.grid = surface !== "terminal" || labels.length < 3 ? ""
    : labels.length === 3 && short(18) ? "three" : short(30) ? "two" : "";
  if (narrowQuery) placeChoices(dialog.dataset.layout === "screen");
  updateMoreCue();
}

function placeChoices(onScreen) {
  const tray = byId("panel-actions");
  const body = byId("panel-body");
  const buttons = [...(tray.children ?? []), ...(body.querySelector?.(".screen-choices")?.children ?? [])]
    .filter((button) => button.dataset?.index !== undefined)
    .sort((a, b) => a.dataset.index - b.dataset.index);
  if (!onScreen) {
    if (body.querySelector?.(".screen-choices")) tray.replaceChildren(...buttons);
    body.querySelector?.(".screen-choices")?.remove();
    return;
  }
  let holder = body.querySelector?.(".screen-choices");
  if (!holder) {
    holder = document.createElement("div");
    holder.className = "screen-choices";
    body.append(holder);
  }
  // Answers go on the display; navigation keys ("Back to ...") stay in the tray.
  const long = buttons.filter((button) => !/^(Back to |Close$)/.test(button.dataset.message ?? ""));
  holder.replaceChildren(...long);
  tray.replaceChildren(...buttons.filter((button) => !long.includes(button)));
}

const moreCue = document.createElement("button");
moreCue.type = "button";
moreCue.className = "more-cue";
moreCue.hidden = true;
dialog.append?.(moreCue);

function scroller() {
  for (const element of [byId("panel-body"), byId("panel-body").parentElement]) {
    if (!element || typeof getComputedStyle !== "function") continue;
    if (/(auto|scroll)/.test(getComputedStyle(element).overflowY) && element.scrollHeight > element.clientHeight + 2) return element;
  }
  return null;
}

// Long screens keep their scroll position inside the device; a cue shows that
// more text or choices remain below the visible edge.
function updateMoreCue() {
  const element = dialog.open ? scroller() : null;
  // The bottom spacer (26px) is not content; ignore it when deciding.
  const more = Boolean(element) && element.scrollTop + element.clientHeight < element.scrollHeight - 40;
  moreCue.hidden = !more;
  if (!more) return;
  moreCue.textContent = `▾ ${t("More below")}`;
  const box = element.getBoundingClientRect();
  const frame = dialog.getBoundingClientRect();
  // Bottom-right corner of the scrolling area, clear of centred text.
  // Just below the scrolling area, on the frame, so it never covers text.
  moreCue.style.left = `${box.right - frame.left - 10}px`;
  moreCue.style.top = `${Math.min(box.bottom - frame.top + 4, frame.height - 30)}px`;
}
moreCue.addEventListener?.("click", () => {
  const element = scroller();
  element?.scrollBy({ top: element.clientHeight * .8, behavior: "smooth" });
});
for (const element of [byId("panel-body"), byId("panel-body").parentElement]) {
  element?.addEventListener?.("scroll", updateMoreCue, { passive: true });
}
globalThis.addEventListener?.("resize", applyLayout);
narrowQuery?.addEventListener?.("change", applyLayout);

dialog.addEventListener("close", () => {
  stopSignal();
  // A close event may arrive after a new modal has already opened (e.g. title
  // reset). Do not take focus away from that new modal or discard its opener.
  if (dialog.open) return;
  const opener = returnFocus;
  returnFocus = null;
  const available = opener && opener !== document.body && opener.isConnected
    && !opener.closest("dialog") && !opener.closest("[hidden]")
    && !opener.disabled && opener.getClientRects().length;
  (available ? opener : byId("room")).focus({ preventScroll: true });
});
dialog.addEventListener("cancel", (event) => {
  if (["title", "end"].includes(dialog.dataset.menu)) event.preventDefault();
  if (dialog.dataset.menu === "closing") {
    event.preventDefault();
    currentPanel.actions[1].run();
  }
  if (dialog.dataset.menu === "last-moment") {
    event.preventDefault();
    currentPanel.actions[0].run();
  }
});

let shownAt = 0;
let guardUntil = 0;
const clock = () => globalThis.performance?.now?.() ?? 0;
// A panel that replaces itself on a timer ignores clicks briefly, so a click
// aimed at the old panel cannot choose an answer on the new one.
export function holdClicks(ms) { guardUntil = clock() + ms; }

export function show(label, title, body, actions, afterOpen) {
  currentPanel = { label, title, body, actions, afterOpen };
  beforeOpen();
  if (!dialog.open) returnFocus = document.activeElement;
  dialog.dataset.menu = "";
  dialog.dataset.surface = surfaceFor(label);
  byId("panel-label").textContent = t(label);
  byId("panel-title").textContent = t(title);
  byId("panel-body").innerHTML = translateHtml(body);
  byId("panel-actions").replaceChildren(...actions.map(({ text, run, primary, suggested, note }, index) => {
    const button = document.createElement("button");
    button.type = "button";
    button.className = `action${primary ? " primary" : ""}${suggested ? " suggested" : ""}`;
    button.dataset.message = text;
    button.dataset.index = String(index);
    if (suggested) {
      const tag = document.createElement("span");
      tag.className = "tag";
      tag.textContent = t("ECHO’s draft");
      button.append(tag);
    }
    button.append(t(text));
    if (note) {
      for (const line of note.split("\n")) {
        const detail = document.createElement("span");
        detail.className = "note";
        detail.textContent = line;
        button.append(detail);
      }
    }
    button.addEventListener("click", (event) => {
      if (event?.isTrusted && (clock() - shownAt < 250 || clock() < guardUntil)) return;
      playEffect("button"); run();
    });
    return button;
  }));
  shownAt = clock();
  if (!dialog.open) dialog.showModal();
  for (const element of [byId("panel-body"), byId("panel-body").parentElement]) if (element) element.scrollTop = 0;
  applyLayout();
  byId("panel-title").focus();
  afterOpen?.();
}

export const close = () => dialog.close();
export const done = (text = "Close") => ({ text, run: close });
dialog.querySelector(".close").addEventListener("click", () => {
  if (dialog.dataset.menu === "last-moment") currentPanel.actions[0].run();
  else close();
});

