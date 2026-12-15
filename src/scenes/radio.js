import { show, done } from "../ui/dialog.js?v=playtest-round-23";
import { playSignal, stopSignal, playEffect } from "../audio/sound.js?v=playtest-round-23";
import { signalTrace } from "../ui/signal.js?v=playtest-round-23";
import { t, getLanguage } from "../i18n/index.js?v=playtest-round-23";

export function createRadioScene({ getState, mark, goTo }) {
  function open(playing = false) {
    const state = getState();
    if (state.phase === "live") {
      show("Radio · Channel 04", "Open line", "<p>The call is holding at the Terminal.</p>", [done()]);
      return;
    }
    const live = ["investigation", "ending"].includes(state.phase);
    mark(live ? "live" : "tape");
    // Playing shows on screen too, for players without sound.
    const actions = [{ text: "Play recording", run: () => { playSignal(); open(true); } }];
    // With both tests and the letter in, comparing is offered right here.
    const ready = !live && state.evidence.has("letter") && state.evidence.has("bench") && state.evidence.has("bench-silent") && !state.evidence.has("comparison");
    if (ready) actions.unshift({ text: "Compare with tape", primary: true, run: compare });
    if (live) actions.push({ text: "Tonight’s relay log", run: relayLog });
    actions.push({ text: "Receiver bench", run: bench });
    if (state.phase === "investigation") actions.push({ text: "Back to Nell", run: () => goTo("terminal") });
    actions.push(done());
    show(live ? "Radio · Channel 04" : "Radio · Archive tape 07",
      live ? "Tonight’s signal" : "Kestrel recording",
      // The instruction comes first: the radio display is small.
      `${live ? `<p>${t(state.phase === "ending" ? "The recording is in the station log. Your shift is over." : state.reportSent ? "The search team already has your report. This is the station’s copy." : "Recording and timestamp saved for the rescue team.")}${state.phase === "investigation" && !state.reportSent ? `${getLanguage() === "zh-CN" ? "" : " "}${t("You can attach them to a signal report at the Terminal.")}` : ""}</p>` : "<p>The old tape is loaded. The spare receiver beside you is the same model the Kestrel used.</p><p>A relay ping is a short signal the coast station sends to see which radios answer.</p>"}
      <p class="terminal">${live ? "CHANNEL 04 · 00:17:06 · TONIGHT" : "ARCHIVE 07 · EIGHTEEN MONTHS AGO"}
Captured after the coast station’s relay ping.${playing ? '\n<span class="playing">▶ PLAYING · CLICK · CLICK · CLICK · THEN SILENCE</span>' : ""}</p>${signalTrace(live ? "Captured live recording" : "Archived recording")}
      `, actions);
  }

  function relayLog() {
    const returningToCall = getState().phase === "investigation";
    mark("coverage");
    show("Radio · Relay log", "A place to check",
      '<p class="terminal">00:17:04 · NORTH BREAKWATER RELAY PING\n00:17:06 · THREE-CLICK RETURN\nCOVERAGE · NORTH BREAKWATER / OUTER APPROACH</p><p>The relay only reaches the north breakwater and the water just beyond it. The team can check there first. The log can’t tell us who sent the clicks.</p>' + (getState().reportSent && !getState().reportSnapshot.coverage
        ? `<p class="muted">${t("The report has already gone out. This log stays in your journal.")}</p>` : ""),
      [...(returningToCall ? [{ text: "Back to Nell", primary: true, run: () => goTo("terminal") }] : []),
        { text: "Back to the radio", run: open }, done()]);
  }

  function bench() {
    const { receiver: test, evidence } = getState();
    const testedBoth = evidence.has("bench") && evidence.has("bench-silent");
    show("Radio · Isolated receiver bench", "The spare receiver",
      `<div class="terminal">MICROPHONE · DISCONNECTED
AUTO-REPLY · ${test.automatic ? "ON" : "OFF"}</div>
      ${test.result === null ? '<p>A spare of the Kestrel’s radio is connected to a local test line. Its microphone is unplugged.</p>' : signalTrace("Bench output", test.result)}
      <p class="muted">${testedBoth
        ? evidence.has("comparison") ? "Both tests are logged, and your comparison is in the field journal."
          : evidence.has("letter") ? "Both tests are logged. Compare the automatic reply with the old tape." : "Both tests are logged. Before comparing, read Nell’s letter at the Archive desk: it says what the skipper’s three taps meant."
        : evidence.has("bench") || evidence.has("bench-silent")
          ? evidence.has(test.automatic ? "bench" : "bench-silent")
            ? "One test logged. Now flip the switch and send another ping."
            : "One test logged. Send a ping in this switch position."
          : "Check the switch, then send a ping. Try both positions with the microphone unplugged."}</p>`, [
        { text: `Turn auto-reply ${test.automatic ? "off" : "on"}`, run: () => {
          stopSignal();
          playEffect("switch");
          test.automatic = !test.automatic;
          test.result = null;
          bench();
        } },
        { text: "Send relay ping", primary: !testedBoth, run: () => {
          stopSignal();
          test.result = test.automatic;
          mark(test.automatic ? "bench" : "bench-silent");
          bench();
          if (test.result) playSignal();
        } },
        // The old-tape comparison belongs to the archive case, not the live call.
        ...(testedBoth && !["investigation", "ending"].includes(getState().phase) ? evidence.has("letter")
          ? [{ text: "Compare with tape", primary: true, run: compare }]
          : [{ text: "Walk to the archive for Nell’s letter", primary: true, run: () => goTo("archive") }] : []),
        { text: "Back to the radio", run: open }, done(),
      ]);
  }

  function compare() {
    if (!getState().evidence.has("letter")) {
      show("Radio · Signal comparison", "One source tested",
        '<p>The unplugged receiver can make the same three clicks, so an automatic source is possible. Read Nell’s letter in the Archive first. Then come back to this bench and compare your test with the old tape.</p>',
        [{ text: "Go to the Archive", primary: true, run: () => goTo("archive") }, { text: "Back to the bench", run: bench }, done()]);
      return;
    }
    show("Radio · Signal comparison", "Two sources, one pattern",
      `<div class="trace-pair">${signalTrace("Archive 07 · source unknown")}${signalTrace("Bench · automatic, microphone unplugged")}</div>
      <p>What can the match establish about the old recording?</p>`, [
        { text: "The old recording was definitely automatic.", run: () => comparisonResult(false, "automatic") },
        { text: "An automatic set can make the same reply. The old source is still unknown.", run: () => comparisonResult(true) },
        { text: "The skipper must have answered by hand.", run: () => comparisonResult(false, "skipper") },
        { text: "Back to the bench", run: bench }, done(),
      ]);
  }

  function comparisonResult(grounded, wrong = null) {
    if (grounded) mark("comparison");
    const state = getState();
    const archivePhase = state.phase === "archive";
    const hasManual = state.evidence.has("manual");
    const next = archivePhase
      ? hasManual
        ? "Go back to Mara by the window."
        : "Read the receiver manual in the Archive before taking your findings to Mara."
      : "";
    show("Radio · Signal comparison", grounded ? "An observation for the log" : "Not quite",
      grounded
        ? `<p>The bench made the same three clicks with its microphone unplugged. Either source could explain the old tape.</p><p class="muted">Comparison added to your field journal.</p>${next ? `<p class="muted">${next}</p>` : ""}`
        // Each wrong answer gets the evidence that cuts against it.
        : `<p>${wrong === "skipper"
          ? "Nell’s letter says he would tap three times. But the bench made the same clicks with nobody there, so the tape alone can’t show it was him."
          : "The bench shows a set like this can make the clicks by itself. It doesn’t show the Kestrel’s set did: its switch position is unknown, and the skipper promised three taps of his own."}</p>`, [
        ...(grounded && archivePhase
          ? [hasManual
            ? { text: "Return to Mara", primary: true, run: () => goTo("mara") }
            : { text: "Go to the Archive", primary: true, run: () => goTo("archive") }]
          : []),
        { text: grounded ? "Back to the radio" : "Compare the recordings again", primary: !grounded, run: grounded ? open : compare }, done(),
      ]);
  }

  return { open, bench, compare, relayLog };
}
