import { show } from "../ui/dialog.js?v=playtest-flow-1";
import { t } from "../i18n/index.js?v=playtest-flow-1";
import { reflections, makerNote } from "../data/reflections.js?v=playtest-flow-1";

export function reflectionMenu(back, backText = "Back to the end of the watch") {
  function menu() {
    show("After the line", "A second look",
      "<p>If you were Nell and called back tomorrow, what could happen on that call that would change your mind about ECHO?</p>", [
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
  menu();
}
