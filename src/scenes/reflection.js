import { show } from "../ui/dialog.js?v=playtest-round-23";
import { t, getLanguage } from "../i18n/index.js?v=playtest-round-23";
import { reflections, makerNote, stationRequests, stationRules, insideNotes } from "../data/reflections.js?v=playtest-round-23";

export function reflectionMenu(back, backText = "Back to the end of the watch", closing = null) {
  const sep = () => getLanguage() === "zh-CN" ? "：" : ": ";
  function menu() {
    show("After the line", "A second look",
      `${closing?.reply ? `<p class="record">${t("You said")}${sep()}“${t(closing.reply.text)}”</p>` : ""}<p>You knew why you chose those words. Nell heard them over a radio. Suppose she wanted to find out whether you understood her. What could she try next?</p>`, [
        { text: "Imagine another call", primary: true, run: compareCall },
        ...reflections.map((section) => ({ text: section.title, run: () => {
          show("After the line", section.title,
            `${section.paragraphs.map((text) => `<p>${t(text)}</p>`).join("")}`,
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

  // A small open-ended test with two ways in, as in the black box objection:
  // new requests test what the stations say (output); looking inside shows
  // how they work (design). The rules can be opened even while both stations
  // still say the same thing.
  const tried = new Set();

  function compareCall() {
    const line = t("I’ll wait.");
    show("After the line", "Two stations",
      `<p>${t("Imagine you’re Nell. You try two other stations. Each time you ask, “I need a little quiet. Will you wait for me?”")}</p><p class="record">${t("Station A")}${sep()}“${line}”<br>${t("Station B")}${sep()}“${line}”</p><p>${t("You pick up the radio half a minute later. Both stations are still there. So far, they sound exactly alike.")}</p>`, [
        { text: "Ask them something new", primary: true, run: chooseRequest },
        { text: "Look inside both stations", run: lookInside },
        { text: "Back to the notes", run: menu },
      ]);
  }

  function chooseRequest() {
    const done = tried.size ? `<p class="muted">${t("Requests tried: {n} of {total}").replace("{n}", tried.size).replace("{total}", stationRequests.length)}</p>` : "";
    show("After the line", "A different request",
      `<p>${t("What would you ask next? The search team might have news while you’re away from the radio.")}</p>${done}`, [
        ...stationRequests.map((request) => ({ text: request.text, run: () => requestResult(request) })),
        { text: "Look inside both stations", primary: tried.size === stationRequests.length, run: lookInside },
        { text: "Back to the notes", run: menu },
      ]);
  }

  function requestResult(request) {
    tried.add(request.id);
    show("After the line", "What the stations did",
      `<p class="record">“${t(request.text)}”</p><p><strong>${t("Station A")}</strong><br>${t(request.a)}</p><p><strong>${t("Station B")}</strong><br>${t(request.b)}</p><p>${t(request.question)}</p>`, [
        ...(request.id === "search" ? [{ text: "Change Station B’s rule", primary: true, run: () => tryRule(() => requestResult(request)) }] : []),
        { text: "Ask something else", primary: request.id !== "search", run: chooseRequest },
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
    // The opening note already covers the "wait" request, so it isn't repeated.
    const notes = stationRequests.filter((request) => tried.has(request.id) && request.id !== "wait")
      .map((request) => `<p>${t(insideNotes[request.id])}</p>`).join("");
    show("After the line", "What the rules show",
      `<p>${t(insideNotes.same)}</p>${notes}${tried.size < stationRequests.length ? `<p class="muted">${t(insideNotes.untried)}</p>` : ""}`, [
        { text: "Output and design", primary: tried.size === stationRequests.length, run: outputAndDesign },
        ...(tried.size < stationRequests.length ? [{ text: "Ask something else", primary: true, run: chooseRequest }] : []),
        { text: "Back to the notes", run: menu },
      ]);
  }

  // Two ways of judging the stations, as in Copeland's black box objection.
  function outputAndDesign() {
    const all = tried.size === stationRequests.length;
    show("After the line", "Output and design",
      `<p>${t(insideNotes.design)}</p>${all ? `<p>${t(insideNotes.close)}</p><p>${t(insideNotes.question)}</p>` : ""}`, [
        ...(all ? [] : [{ text: "Ask them something new", primary: true, run: chooseRequest }]),
        { text: "Back to the notes", primary: all, run: menu },
      ]);
  }

  menu();
}

// A hypothetical call. No part of this experiment changes the shift record.
export function tryRule(back) {
  const bulletin = "Search team here. We’re moving the search for the Kestrel east.";
  const request = "Mum’s finally asleep beside me. Only wake us if they find Dad, okay?";
  const quote = (text) => `<p class="record">“${t(text)}”</p>`;
  const leave = { text: "Leave the experiment", run: back };
  function start() {
    show("After the line", "A call to Station B",
      `<p>Imagine Nell calling another station. Before she puts the radio down, she says,</p>${quote("I need a little quiet. But if there’s news about the Kestrel, tell me right away.")}<p>Station B waits for Nell to speak first. An update comes in and passes in silence. What rule would you add?</p>`, [
        { text: "Interrupt for every search update", run: () => test(false) },
        { text: "Interrupt only for updates naming the Kestrel", run: () => test(true) },
        leave,
      ]);
  }
  function test(namedOnly) {
    const extra = namedOnly
      ? "A second message about a different boat comes in. B stays quiet."
      : "B also reads her a second message about a different boat.";
    show("After the line", "This time she hears it",
      `${quote(bulletin)}<p>${t(extra)}</p><p>Later, Nell whispers into the radio.</p>${quote(request)}<p>The team is about to repeat the first bulletin.</p>`, [
        { text: "Keep the rule I gave B", run: () => result(false) },
        { text: "For now, interrupt only if they find her father", run: () => result(true) },
        leave,
      ]);
  }
  function result(revised) {
    show("After the line", "The same bulletin",
      `${quote(bulletin)}<p>${t(revised
        ? "B stays quiet. Across the room, Nell’s mother sleeps on."
        : "B reads the bulletin aloud. Nell’s mother wakes up and asks if they’ve found him.")}</p><p>${t(revised
        ? "You changed one rule. B now does exactly what Nell asked. Who understood her request? Would you answer differently if you counted yourself as part of the station?"
        : "Imagine you’d been listening beside the radio. Would you have spoken? What would B need to know to make that choice without you?")}</p>`, [
        { text: revised ? "See what the old rule would do" : "Try the new rule", run: () => result(!revised) },
        { text: "Try a different first rule", run: start },
        leave,
      ]);
  }
  start();
}
