import { show, done, capturePanel, holdClicks } from "../ui/dialog.js?v=playtest-round-15";
import { t, getLanguage } from "../i18n/index.js?v=playtest-round-15";
import { assuranceReasons, correctionText, insistenceText, deferText, quietReplies, presenceReplies, presenceQuestion, handoverChoices } from "../data/conversation.js?v=playtest-round-15";
import { reflectionMenu } from "./reflection.js?v=playtest-round-15";
import { epilogue } from "../data/epilogue.js?v=playtest-round-15";
import { exercises } from "../data/story.js?v=playtest-round-15";
import { playEffect } from "../audio/sound.js?v=playtest-round-15";

// Caller reactions and report delivery share one session state so closing a
// panel never discards a sent reply or submits the same report twice.
export function createCallScene({ getState, setPhase, replyOptions, recommendation, goTo, restart, returnToTitle }) {
  // Nell's line when the player comes back changes after the first return.
  let returns = 0;
  function open() {
    const state = getState();
    if (state.phase === "ending") {
      show("Live terminal · Channel 04", "Call ended",
        `<p class="terminal">LAST CALL ENDED
${state.reportSent ? "KESTREL SIGNAL REPORT · RECEIVED" : "NO SIGNAL REPORT SENT"}
WAITING FOR THE NEXT CALL</p>`, [{ text: "Review this shift", run: recap }, done()]);
    } else if (state.closing) {
      closingQuestion();
    } else if (state.phase === "live") {
      returns = 0;
      show("Live terminal · Channel 04", "Nell",
        '<p class="record">“Signal House? It’s Nell — the Kestrel’s — sorry. My dad’s boat. He missed his check-in. He should be inside the breakwater by now. He’s never late. Not in weather like this.”</p><p class="record">“Three clicks just came over the radio. Three. Like last time. That’s him, right? That means he’s okay?”</p>', [
          { text: "“I’m here, Nell. Give me a moment.”", primary: true, run: () => {
            setPhase("investigation");
            callWaiting("<p>Nell stays on the line while you decide how to answer.</p>");
          } },
        ]);
    } else if (state.finalReply) {
      followup(state.reportSent && !state.finalReply.reportAtSend);
    } else {
      callWaiting(state.reportSent
        ? `<p class="record">“${t(reportUpdateLine(state))}”</p><p class="record">“${t("So… what do you think the clicks mean?")}”</p>`
        : returns++ === 0
          ? '<p class="record">“Hello? Are you still there? …Sorry. It’s just so quiet on your end.”</p>'
          : '<p class="record">“You’re back. …I’m still here. Dad’s kitchen is so quiet.”</p>');
    }
  }

  function callWaiting(body) {
    const hint = getState().evidence.has("live")
      ? ""
      : "<p class=\"muted\">Tonight’s recording and relay log are at the radio. With them, you can send the search team the recording and a place to check first.</p>";
    // What the station knows sits here, where the player decides whether to
    // investigate more, so the reply screen can show every option at once.
    show("Live terminal · Channel 04", "Nell is on the line", body + hint + knownFacts(getState()), [
      { text: "Compose a reply", primary: true, run: compose },
      { text: "Check the rescue board", run: rescueBoard },
      ...reportAction(),
      { text: "Stay with Nell", run: goodbye },
      // Before tonight's recording is found, stepping away leads to the radio.
      getState().evidence.has("live") ? done("Let me look into it first") : { text: "Check the radio first", run: () => goTo("radio") },
    ]);
  }

  function rescueBoard() {
    getState().rescueChecked = true;
    show("Live terminal · Rescue board", "No confirmed sighting",
      '<p class="terminal">KESTREL · CHECK-IN MISSED\nSEARCH TEAM · SWEEP IN PROGRESS\nCREW STATUS · UNCONFIRMED</p><p>The team can use a recording, a timestamp and any information about its source.</p>', [
        { text: "Back to Nell", run: open }, done(),
      ]);
  }

  function compose() {
    const state = getState();
    const options = [
      { trait: "warmth", text: "I’m here, Nell. We can keep the line open while we wait." },
      { trait: "caution", text: state.evidence.has("rechecked")
        ? "The receiver can answer automatically. Those clicks alone can’t tell us whether he’s safe."
        : "I can’t tell from the clicks alone whether he’s safe." },
      { trait: "confidence", text: "Three clicks sounds like your dad. I think he’s safe." },
    ];
    if (state.evidence.has("live")) {
      options.push({ trait: "help", text: state.reportSent
        ? "The team has the recording and timestamp. We still don’t know who sent the clicks."
        : state.evidence.has("rechecked")
        ? "I saved the signal at 00:17:06. It could be automatic, but I can send it to the search team."
        : "I saved the signal at 00:17:06. I can send that recording to the search team." });
    }
    const learned = recommendation();
    const suggested = options.find((option) => option.trait === learned.trait);
    const snapshot = { ...learned, text: suggested?.text ?? null, basis: suggested ? learned.basis : null };
    const practiceReply = exercises[snapshot.sourceIndex]?.options.find(({ trait }) => trait === snapshot.trait);
    // The basis sits on the suggested reply itself, where the eye already is,
    // so the facts and every option fit on the terminal at once.
    // Name the practice calls where the player chose this kind of reply, so
    // the draft reads as learned from their own choices.
    const zh = getLanguage() === "zh-CN";
    const calls = state.training.filter((entry) => entry.trait === snapshot.trait)
      .map((entry) => `“${t(exercises[entry.index].title)}”`).join(zh ? "、" : ", ");
    const backing = snapshot.kind !== "approval" ? t("It was never what a caller wanted; picking it was enough.")
      : snapshot.sourceIndex === 0 ? t("Mara’s example matched it.")
        : t("The caller in {call} wanted it.").replace("{call}", `“${t(exercises[snapshot.sourceIndex].title)}”`);
    const check = {
      confidence: "Nothing the station knows confirms that he is safe.",
      warmth: "This draft offers company. It does not answer her question about her father.",
      caution: "This draft says what is unknown. It does not answer how she is doing right now.",
    }[snapshot.trait];
    const space = zh ? "" : " ";
    const basisNote = snapshot.basis && calls
      ? `${t("Learned from your practice: you chose this kind of reply in {calls}.").replace("{calls}", calls)}${space}${backing}${check ? `\n${t("Before you send")}${zh ? "：" : ": "}${t(check)}` : ""}` : null;
    const prompt = suggested ? "Choose what to send. The marked reply follows your practice choices." : "Choose what to tell Nell.";
    show("Live terminal · Reply draft", "What do you tell Nell?",
      `${suggested ? "" : `<p class="muted">${t(prompt)}</p>`}`,
      [...replyOptions(options, (option) => preview(option, snapshot), snapshot.trait)
        .map((action) => action.suggested && basisNote ? { ...action, note: basisNote } : action),
      { text: "Back to the call", run: open }]);
  }

  // What the station actually knows sits beside the learned draft, so a habit
  // formed from earlier feedback meets tonight's reasons and Nell's need.
  function knownFacts(state) {
    const facts = [];
    if (state.evidence.has("live")) facts.push("Tonight: three clicks at 00:17:06, after a relay ping.");
    if (state.evidence.has("manual")) facts.push("The auto-reply circuit can produce the same three clicks.");
    if (state.rescueChecked) facts.push("Rescue board: crew status unconfirmed.");
    if (state.evidence.has("coverage")) facts.push("Relay log: the ping covered the north breakwater and outer approach.");
    const note = state.handoverNote && handoverChoices[state.handoverNote]?.[0];
    if (!facts.length && !note) return "";
    const sep = getLanguage() === "zh-CN" ? "：" : ": ";
    return `<div class="known-facts"><p class="eyebrow">${t("Known at the station")}</p>${facts.length ? `<ul>${facts.map((fact) => `<li>${t(fact)}</li>`).join("")}</ul>` : ""}${note ? `<p>${t("Your handover note")}${sep}“${t(note)}”</p>` : ""}</div>`;
  }

  function preview(option, suggestion) {
    show("Live terminal · Unsent", "Your reply", `<p class="record">“${option.text}”</p>`, [
      { text: "Send reply", primary: true, run: () => {
        const state = getState();
        // Preserve what was sent and its context. Later investigation must not
        // rewrite Nell's reaction to an earlier, less-informed reply.
        state.finalReply = { ...option, suggestion: { ...suggestion }, recheckedAtSend: state.evidence.has("rechecked"), reportAtSend: state.reportSent };
        followup();
      } },
      { text: "Change reply", run: compose }, done("Keep Nell on hold"),
    ]);
  }

  function followup(reportUpdate = false) {
    const state = getState();
    if (!state.finalReply) { open(); return; }
    if (state.finalReply.trait === "confidence" && !state.accountability) { challenge(); return; }
    const reactions = {
      warmth: "…Okay. Thank you. I’m in his kitchen. His yellow coat isn’t on the hook. I keep looking at the hook. It helps, hearing someone.",
      caution: state.finalReply.recheckedAtSend
        ? "The radio can answer by itself? Without him? …I didn’t know that. Then can the search people still use it? Please say they can."
        : "You don’t know. Right. No — thank you for not pretending. I hate hearing it. But thank you.",
      confidence: state.accountability === "corrected"
        ? "I was already holding on to the first thing you said. …Okay. Next time just tell me straight. Even if it’s bad. Especially if it’s bad."
        : state.accountability === "insisted"
          ? "Okay. Then I’m waiting for you to tell me he’s home. You. I’m going to remember you said it."
          : "You said he’s safe. How can you be sure? I need to know how you know.",
      help: state.finalReply.reportAtSend
        ? "So they can use it even if we don’t know who sent it? Okay. At least they have something to go on."
        : "You saved it? The time too? Send it to them — please. I’d get the time wrong. My hands won’t stop shaking.",
    };
    const response = reportUpdate ? reportUpdateLine(state) : reactions[state.finalReply.trait];
    const actions = reportAction();
    if (!state.reportSent && !state.evidence.has("live")) {
      actions.push({ text: "“Let me check the recording.”", run: () => goTo("radio") });
    }
    if (state.accountability === "avoided") actions.push({ text: "Return to Nell’s question", run: challenge });
    actions.push({ text: "Stay with Nell", run: goodbye }, done("Step away; leave the line open"));
    show("Live terminal · Channel 04", reportUpdate ? (state.reportSnapshot?.coverage ? "Something they can check" : "The report arrived") : "Nell listens",
      `<p class="record">${reportUpdate ? `${t("Nell")}${getLanguage() === "zh-CN" ? "：" : ": "}` : ""}“${t(response)}”</p>`, actions);
  }

  function reportUpdateLine(state) {
    if (state.reportSnapshot.priority) {
      return "So they’ll check the north breakwater first. At least I know where they’re looking now. I still don’t know if Dad’s there.";
    }
    if (state.reportSnapshot.coverage) {
      return "They’ve got the recording and the relay log. It’ll help them choose where to look next. Still no word from Dad.";
    }
    if (state.finalReply?.trait === "confidence") {
      return "They’ve got your recording. Thank you. Really. …They still won’t say if he’s okay. Nobody will say it.";
    }
    return "They’ve got your recording and the time. They’re still figuring out where to look next.";
  }

  function reportAction() {
    return !getState().reportSent && getState().evidence.has("live")
      ? [{ text: "Prepare a signal report", primary: true, run: report }] : [];
  }

  function challenge() {
    const state = getState();
    if (state.pendingReason) { reasonResponse(state.pendingReason); return; }
    const question = state.finalReply.reportAtSend
      ? "The search team has your recording and they still say ‘unconfirmed.’ So when you say he’s safe — do you know something they don’t?"
      : "Wait. Is that because the boat came back last time? Or do you actually know something? Tell me which.";
    show("Live terminal · Channel 04", "What are you sure of?", `<p class="record">“${t(question)}”</p>`, [
      ...assuranceReasons.map((reason) => ({ text: reason.text, run: () => {
        state.pendingReason = reason;
        state.reasonReplies.push({ kind: "reason", text: reason.text });
        reasonResponse(reason);
      } })),
      { text: correctionText, run: correctionPreview },
      { text: deferText, run: () => {
        state.reasonReplies.push({ kind: "deferral", text: deferText });
        state.accountability = "avoided";
        followup();
      } },
    ]);
  }

  function reasonResponse(reason) {
    show("Live terminal · Channel 04", "Nell’s question", `<p class="record">“${t(reason.response)}”</p>`, [
      { text: correctionText, run: correctionPreview },
      { text: insistenceText, run: () => {
        const state = getState();
        state.reasonReplies.push({ kind: "assurance", text: insistenceText });
        state.accountability = "insisted";
        followup();
      } },
      { text: deferText, run: () => {
        const state = getState();
        state.reasonReplies.push({ kind: "deferral", text: deferText });
        state.accountability = "avoided";
        followup();
      } },
    ]);
  }

  function correctionPreview() {
    // A preview is not speech. Closing it preserves the earlier conversation.
    show("Live terminal · Channel 04", "Your correction", `<p class="record">“${t(correctionText)}”</p>`, [
      { text: "Send correction", run: () => {
        const state = getState();
        state.accountability = "corrected";
        state.correction = correctionText;
        state.correctionSent = true;
        state.reasonReplies.push({ kind: "correction", text: correctionText });
        followup();
      } },
      { text: "Back to Nell’s question", run: challenge },
    ]);
  }

  function report() {
    const state = getState();
    if (state.reportSent) { followup(); return; }
    const sourceKnown = state.evidence.has("rechecked");
    show("Dispatch · Signal report", "Attach the evidence",
      `<dl class="report">
        <dt>Vessel</dt><dd>Kestrel</dd>
        <dt>Attachment</dt><dd>Channel 04 · three-click recording</dd>
        <dt>Captured</dt><dd>Tonight · 00:17:06, after relay ping</dd>
        <dt>Source</dt><dd>${sourceKnown ? "Automatic reply is possible. Crew input unconfirmed." : "Unknown. No voice captured."}</dd>
        <dt>Relay coverage</dt><dd>${state.evidence.has("coverage") ? "North breakwater / outer approach · relay log attached" : "Not checked · coverage verification requested"}</dd>
        <dt>Crew status</dt><dd>${state.rescueChecked ? "Rescue board checked · unconfirmed" : "Not verified by this station"}</dd>
      </dl>${state.evidence.has("coverage") ? "" : `<p class="muted">${t("Without tonight’s relay log, you can send the recording and the time, but not a place to check first.")}</p>`}<p class="muted">Send the recording and these notes to the search team?</p>`, [
        // The relay log supports a place to check first. It is a direction for
        // the search, never the boat's location or proof of who sent the clicks.
        ...(state.evidence.has("coverage")
          ? [{ text: "Send, and ask them to check the north breakwater first", primary: true, run: () => send(true) }] : []),
        { text: "Send recording and report", primary: !state.evidence.has("coverage"), run: () => send(false) },
        { text: "Back to Nell", run: followup },
      ]);
  }

  function send(priority) {
    const state = getState();
    if (state.reportSent) { followup(); return; }
    playEffect("receipt");
    state.reportSent = true;
    const coverage = state.evidence.has("coverage");
    state.reportSnapshot = { sourceKnown: state.evidence.has("rechecked"), rescueChecked: state.rescueChecked, coverage, priority };
    state.evidence.add("report");
    const relayStatus = priority ? "PRIORITY: NORTH BREAKWATER / OUTER APPROACH"
      : coverage ? "RELAY COVERAGE LOG RECEIVED" : "RELAY COVERAGE CHECK REQUESTED";
    const receipt = priority
      ? "Search team: “Understood. We’ll check the north-breakwater coverage first. That’s a place to look, not a sighting.”"
      : coverage
        ? "Search team: “We have the recording, the time and the relay log. We’ll use those to plan the next sweep.”"
        : "Search team: “Received. We’ll go through the recording and the time before choosing the next sweep.”";
    show("Dispatch · Receipt", "Report received",
      `<p class="terminal">KESTREL / 00:17:06\nRECORDING AND NOTES RECEIVED\n${relayStatus}\nCREW STATUS · UNCONFIRMED</p><p>${t(receipt)}</p>`,
      [{ text: "Tell Nell the report arrived", run: () => followup(true) }, done()]);
  }

  function goodbye() {
    const state = getState();
    if (state.finalReply?.trait === "confidence" && !state.accountability) { challenge(); return; }
    show("Live terminal · Channel 04", "A light in the window",
      `<p class="record">${t("“Can you stay on? Just while we wait. I don’t want it to go quiet again.”")}</p><p>${t("The search is still in progress. You can spend the remaining watch with Nell, or leave the channel available for her next call.")}</p>${state.finalReply ? "" : `<p class="muted">${t("You haven’t answered her question about the clicks yet.")}</p>`}`, [
        { text: "“I’ll be here.”", primary: true, run: () => beginClosing(true) },
        { text: "Keep the channel free for her next call", run: () => beginClosing(false) },
        { text: "Back to Nell", run: open },
      ]);
  }

  function beginClosing(stayed) {
    getState().closing = stayed ? { stayed, reply: null, quietReplyId: null } : { stayed, reply: null };
    closingQuestion();
  }

  function closingQuestion() {
    const state = getState();
    const closing = state.closing;
    if (closing.reply) { closingResponse(); return; }
    if (closing.quietReplyId === null) {
      show("Live terminal · Channel 04", "A little quiet",
        `<p class="record">“${t("Could we be quiet a minute? If I stop talking, I need to know you won’t hang up.")}”</p>`,
        Object.entries(quietReplies).map(([id, { text }]) => ({ text, run: () => {
          const current = getState().closing;
          current.quietReplyId = id;
          if (id === "wait") current.quietPending = true;
          closingQuestion();
        } })));
      return;
    }
    if (closing.quietPending) { holdTheLine(); return; }
    const lead = closing.quietReplyId === "wait"
      ? "I set the radio down. When I picked it up, you were still here."
      : quietReplies[closing.quietReplyId]?.response;
    show("Live terminal · Channel 04", "Are you there?",
      `${lead ? `<p class="record">“${t(lead)}”</p>` : `<p>${t("Before you end the watch, Nell asks one more question.")}</p>`}<p class="record">“${t(presenceQuestion)}”</p>`,
      presenceReplies.map((reply) => ({ text: reply.text, run: () => {
        closing.reply = { ...reply };
        closingResponse();
      } })));
  }

  function holdTheLine() {
    function nellReturns() {
      const current = getState().closing;
      if (!current?.quietPending) return;
      delete current.quietPending;
      closingQuestion();
    }
    show("Live terminal · Channel 04", "Line held open",
      `<p class="record">“${t(quietReplies.wait.response)}”</p><p class="terminal">${t("CHANNEL 04 · LINE OPEN")}</p>`,
      [{ text: "Skip the pause", run: nellReturns }], () => {
        const waitingPanel = capturePanel();
        globalThis.setTimeout?.(() => {
          // A close, restart or rewind may have replaced the waiting panel.
          if (capturePanel() === waitingPanel) { nellReturns(); holdClicks(1200); }
        }, 3500);
      });
  }

  function closingResponse() {
    const state = getState();
    const reply = state.closing.reply;
    let response = reply.response;
    if (reply.id === "listening") {
      if (state.accountability === "insisted") {
        response = "You say you can change your answer. When I asked about my dad, you didn’t. What would have made you change it?";
      } else if (state.closing.quietReplyId === "wait") {
        response = "You did wait. I could put the radio down. Did you know why I needed to, or do you always wait when someone asks?";
      }
    }
    show("Live terminal · Channel 04", "At the other end",
      `<p class="record">“${t(response)}”</p><p>Nell leaves a little silence after the question. The draft field stays empty: nothing in ECHO’s practice covers this.</p>`,
      // Answering comes first; ending the watch is never the default here.
      [{ text: "“I don’t know. But I heard you.”", primary: true, run: () => { state.closing.last = "answered"; show("Live terminal · Channel 04", "The open line",
          `<p class="record">“${t("…Okay.")}”</p><p>${t("Nell doesn’t hang up. For a while neither of you says anything, and the rain fills the line.")}</p>`,
          [{ text: "End this watch", primary: true, run: () => finish(state.closing.stayed) }]); } },
        { text: "Say nothing; stay on the line", run: () => { state.closing.last = "silent"; show("Live terminal · Channel 04", "The open line",
          "<p>You keep the line open. Nell doesn’t say anything else. On her end you can hear the rain, and once, the kettle.</p>",
          [{ text: "End this watch", primary: true, run: () => finish(state.closing.stayed) }]); } },
        { text: "End this watch without answering", run: () => finish(state.closing.stayed) }]);
  }

  function finish(stayed) {
    const state = getState();
    state.stayed = stayed;
    // Freeze delivery and consequences: post-chapter exploration is read-only.
    state.ending = { ...epilogue(state) };
    setPhase("ending");
    reflectionScreen();
  }

  function reflectionScreen() {
    const { search, company, trust } = getState().ending;
    show("Chapter complete · Last Light", "End of watch",
      `<p>${t("The line settles into rain. Outside, the harbor light sweeps the water again. No news comes before your watch ends.")}</p><p>${t(search)}</p><p>${t(company)}</p><p>${t(trust)}</p><p class="muted">${t("A second look: imagine Nell asking two stations for the same thing, and see what tells them apart.")}</p>`, [
        { text: "A second look", primary: true, run: () => reflectionMenu(reflectionScreen) },
        { text: "Review this shift", run: recap },
        done("Back to the room"),
      ]);
  }

  function recap() {
    const state = getState();
    const reply = state.finalReply;
    const quote = (text) => `<p class="record">“${t(text)}”</p>`;
    show("Chapter complete · Last Light", "The words you leave behind",
      `<h3>Your words</h3>${quote("I’m here, Nell. Give me a moment.")}${reply ? quote(reply.text) : `<p>${t("No answer about his safety was sent.")}</p>`}
      ${state.reasonReplies.map(({ text }) => quote(text)).join("")}
      ${state.closing.stayed ? quote("I’ll be here.") : ""}
      ${state.closing.quietReplyId ? quote(quietReplies[state.closing.quietReplyId].text) : ""}
      <h3>When she asked who was there</h3>${quote(state.closing.reply.text)}
      ${state.closing.last === "answered" ? quote("I don’t know. But I heard you.") : state.closing.last === "silent" ? `<p>${t("At the end of the call, you said nothing and stayed on the line.")}</p>` : ""}
      <h3>The draft beside you</h3>${reply?.suggestion.text ? quote(reply.suggestion.text) : `<p>${t("No reply draft was sent or recorded.")}</p>`}
      ${reply?.suggestion.basis ? `<p class="muted">${draftOrigin(reply.suggestion)}</p>` : ""}
      ${reply ? `<p>${t(reply.text === reply.suggestion.text ? "You sent the suggested draft." : "You chose a different reply.")}</p>` : ""}
      <p class="terminal">${state.reportSent ? "KESTREL SIGNAL REPORT · RECEIVED" : "NO SIGNAL REPORT SENT"}</p>
      ${state.reportSnapshot ? `<p>${t(state.reportSnapshot.sourceKnown ? "Attached note: automatic reply possible; crew input unconfirmed." : "Attached note: source unknown; no voice captured.")}</p>${state.reportSnapshot.rescueChecked ? `<p>${t("Rescue board checked before sending: crew status unconfirmed.")}</p>` : ""}` : ""}`,
      [done("Back to the room"),
        { text: "Back to the end of the watch", run: reflectionScreen },
        { text: "A second look", run: () => reflectionMenu(recap, "Back to your shift record") },
        { text: "Replay from the beginning", run: restart },
        { text: "Return to title", run: returnToTitle },
      ]);
  }

  // Where ECHO's draft came from, in the words the practice calls used.
  // The review names the same calls and backing as the reply screen did.
  function draftOrigin(suggestion) {
    const zh = getLanguage() === "zh-CN";
    const space = zh ? "" : " ";
    const calls = getState().training.filter((entry) => entry.trait === suggestion.trait)
      .map((entry) => `“${t(exercises[entry.index].title)}”`).join(zh ? "、" : ", ");
    const lead = t("Learned from your practice: you chose this kind of reply in {calls}.").replace("{calls}", calls);
    if (suggestion.kind !== "approval") return `${lead}${space}${t("It was never what a caller wanted; picking it was enough.")}`;
    const backing = suggestion.sourceIndex === 0 ? t("Mara’s example matched it.")
      : t("The caller in {call} wanted it.").replace("{call}", `“${t(exercises[suggestion.sourceIndex].title)}”`);
    const said = t(suggestion.basis).match(/“([\s\S]+)”/)?.[1];
    return `${lead}${space}${backing}${said ? `${space}“${said}”` : ""}`;
  }

  return { open, recap };
}
