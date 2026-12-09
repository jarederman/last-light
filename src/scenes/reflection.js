import { show } from "../ui/dialog.js?v=playtest-round-13a";
import { t, getLanguage } from "../i18n/index.js?v=playtest-round-13a";
import { reflections, makerNote, stationRequests, stationRules, insideNotes } from "../data/reflections.js?v=playtest-round-13a";

export function reflectionMenu(back, backText = "Back to the end of the watch") {
  const sep = () => getLanguage() === "zh-CN" ? "：" : ": ";
  function menu() {
    show("After the line", "A second look",
      "<p>If you were Nell and called back tomorrow, what could happen on that call that would change your mind about ECHO?</p>", [
        { text: "Imagine another call", primary: true, run: compareCall },
        ...reflections.map((section) => ({ text: section.title, run: () => {
          show("After the line", section.title,
            `${section.paragraphs.map((text) => `<p>${t(text)}</p>`).join("")}<p class="muted">${t("Course reading")}${sep()}${t(section.reading)}</p>`,
            [{ text: "Back to the notes", run: menu }, { text: backText, run: back }]);
        } })),
        { text: "Why I made this", run: () => {
          show("After the line", "A note from the maker",
            makerNote.map((text) => `<p>${t(text)}</p>`).join(""),
            [{ text: "Back to the notes", run: menu }, { text: backText, run: back }]);
        } },
        { text: backText, run: back },
      ]);
  }

  // A small open-ended test. Both stations pass the request they were built
  // for; only a new request separates them, and a look at their rules shows
  // that the better performer is still following rules it can outgrow.
  const tried = new Set();

  function compareCall() {
    const line = t("I’ll wait.");
    show("After the line", "Two stations",
      `<p>${t("Imagine Nell calls two stations and asks each for a minute of quiet.")}</p><p class="record">${t("Station A")}${sep()}“${line}”<br>${t("Station B")}${sep()}“${line}”</p><p>${t("She comes back within the minute. Both lines are still open. On this call, nothing tells them apart.")}</p>`, [
        { text: "Ask them something new", primary: true, run: chooseRequest },
        { text: "Back to the notes", run: menu },
      ]);
  }

  function chooseRequest() {
    const done = tried.size ? `<p class="muted">${t("Requests tried: {n} of {total}").replace("{n}", tried.size).replace("{total}", stationRequests.length)}</p>` : "";
    show("After the line", "A different request",
      `<p>${t("Nell sets the radio down again. What does she ask the stations this time?")}</p>${done}`, [
        ...stationRequests.map((request) => ({ text: request.text, run: () => requestResult(request) })),
        ...(tried.size ? [{ text: "Look inside both stations", primary: tried.size === stationRequests.length, run: lookInside }] : []),
        { text: "Back to the notes", run: menu },
      ]);
  }

  function requestResult(request) {
    tried.add(request.id);
    show("After the line", "What the stations did",
      `<p class="record">“${t(request.text)}”</p><p><strong>${t("Station A")}</strong><br>${t(request.a)}</p><p><strong>${t("Station B")}</strong><br>${t(request.b)}</p><p>${t(request.question)}</p>`, [
        { text: "Ask something else", primary: true, run: chooseRequest },
        { text: "Look inside both stations", run: lookInside },
        { text: "Back to the notes", run: menu },
      ]);
  }

  // The rules and what they show are two short pages, so neither scrolls on
  // the paper sheet.
  function lookInside() {
    const rules = (station) => `<ul>${stationRules[station].map((rule) => `<li>${t(rule)}</li>`).join("")}</ul>`;
    show("After the line", "Inside the stations",
      `<p><strong>${t("Station A")}</strong></p>${rules("a")}<p><strong>${t("Station B")}</strong></p>${rules("b")}`, [
        { text: "What the rules show", primary: true, run: rulesShow },
        { text: "Back to the notes", run: menu },
      ]);
  }

  function rulesShow() {
    show("After the line", "What the rules show",
      `${stationRequests.filter((request) => tried.has(request.id)).map((request) => `<p>${t(insideNotes[request.id])}</p>`).join("")}${
        tried.size < stationRequests.length ? `<p class="muted">${t(insideNotes.untried)}</p>` : `<p>${t(insideNotes.close)}</p><p>${t(insideNotes.question)}</p><p class="muted">${t("Course reading")}${sep()}${t(insideNotes.reading)}</p>`}`, [
        ...(tried.size < stationRequests.length ? [{ text: "Ask something else", primary: true, run: chooseRequest }] : []),
        { text: "Back to the notes", primary: tried.size === stationRequests.length, run: menu },
      ]);
  }

  menu();
}
