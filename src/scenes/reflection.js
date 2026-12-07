import { show } from "../ui/dialog.js?v=public-philosophy-1";
import { t } from "../i18n/index.js?v=public-philosophy-1";
import { reflections, makerNote } from "../data/reflections.js?v=public-philosophy-1";

export function reflectionMenu(back, backText = "Back to the end of the watch") {
  function menu() {
    show("After the line", "A second look",
      "<p>If you were Nell and called back tomorrow, what could happen on that call that would change your mind about ECHO?</p>", [
        { text: "Try another call", primary: true, run: compareCall },
        ...reflections.map((section) => ({ text: section.title, run: () => {
          show("After the line", section.title,
            section.paragraphs.map((text) => `<p>${t(text)}</p>`).join(""),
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

  function compareCall() {
    const line = t("I’ll wait.");
    show("After the line", "Two stations",
      `<p>Imagine Nell asks two stations for a minute of quiet.</p><p class="record">${t("Station A")}: “${line}”<br>${t("Station B")}: “${line}”</p><p>She comes back within the minute. Both lines are still open. What can Nell tell from that?</p>`, [
        { text: "Ask for a little longer", primary: true, run: compareResponse },
        { text: "Back to the notes", run: menu },
      ]);
  }

  function compareResponse() {
    show("After the line", "A different request",
      `<p class="record">“${t("I need to set the radio down again. If I’m gone longer this time, please wait until I speak.")}”</p><p><strong>${t("Station A")}</strong><br>${t("After one minute, it asks whether Nell is still there.")}</p><p><strong>${t("Station B")}</strong><br>${t("It holds the line in silence until Nell speaks.")}</p><p>Which response would change your mind about whether the station understood Nell? What if both stations were following rules?</p>`, [
        { text: "Try the first call again", run: compareCall },
        { text: "Back to the notes", run: menu },
        { text: backText, run: back },
      ]);
  }

  menu();
}
