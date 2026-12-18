import { endings, endingFocus } from "../data/endings.js?v=watch-25";
import { dialog, show, done, capturePanel, holdClicks } from "../ui/dialog.js?v=watch-25";
import { t, getLanguage } from "../i18n/index.js?v=watch-25";
import { assuranceReasons, correctionText, insistenceText, deferText, quietReplies, presenceReplies, presenceQuestion, handoverChoices } from "../data/conversation.js?v=watch-25";
import { reflectionMenu, tryRule } from "./reflection.js?v=watch-25";
import { epilogue } from "../data/epilogue.js?v=watch-25";
import { exercises } from "../data/story.js?v=watch-25";
import { playEffect, playSignal, stopSignal, fadeWatch } from "../audio/sound.js?v=watch-25";

// Caller reactions and report delivery share one session state so closing a
// panel never discards a sent reply or submits the same report twice.
export function createCallScene({ getState, setPhase, replyOptions, recommendation, goTo, checkRelay, restart, returnToTitle }) {
  // Nell's line when the player comes back changes after the first return.
  let returns = 0;
  function open() {
    const state = getState();
    if (state.phase === "ending") {
      reflectionScreen();
    } else if (state.closing) {
      closingQuestion();
    } else if (state.phase === "live") {
      returns = 0;
      show("Live call on channel 04", "Nell",
        '<p class="record">“Signal House? It’s Nell. My dad’s out on the Kestrel. He was supposed to call in, and he hasn’t. He should be inside the breakwater by now.”</p><p class="record">“I heard those three clicks again. Last time he came home. That was Dad just now, wasn’t it? He’s okay?”</p>', [
          { text: "“I’m here, Nell. Give me a moment.”", primary: true, run: () => {
            setPhase("investigation");
            callWaiting("<p>Nell waits. You pull up the note you wrote about the last time her dad went missing.</p>");
          } },
        ]);
    } else if (state.finalReply) {
      followup(state.reportSent && !state.finalReply.reportAtSend);
    } else {
      callWaiting(state.reportSent
        ? `<p class="record">“${t(reportUpdateLine(state))}”</p><p class="record">“${t("So… what do you think the clicks mean?")}”</p>`
        : returns++ === 0
          ? '<p class="record">“Hello? Are you still there? I couldn’t hear anything for a second.”</p>'
          : '<p class="record">“Oh, you’re back. It’s so quiet here in Dad’s kitchen.”</p>');
    }
  }

  function callWaiting(body) {
    const state = getState();
    const hint = state.evidence.has("live")
      ? !state.reportSent && !state.evidence.has("coverage")
        ? `<p class="muted">${t("You have the recording. The relay log at the Radio can help the team choose where to look.")}</p>` : ""
      : "<p class=\"muted\">Tonight’s recording and relay log are at the radio. You can answer now, or check the signal first and send the search team what you find.</p>";
    // What the station knows sits here, where the player decides whether to
    // investigate more, so the reply screen can show every option at once.
    show("Live call on channel 04", "Nell is on the line", body + hint + knownFacts(getState()), [
      { text: "Compose a reply", primary: true, run: compose },
      { text: "Check the rescue board", run: rescueBoard },
      ...reportAction(),
      { text: "Talk about staying on the line", run: goodbye },
      // Before tonight's recording is found, stepping away leads to the radio.
      getState().evidence.has("live") ? done("Let me look into it first") : { text: "Check the radio first", run: () => goTo("radio") },
    ]);
  }

  function rescueBoard() {
    getState().rescueChecked = true;
    show("Rescue board", "No confirmed sighting",
      '<p class="terminal">KESTREL MISSED CHECK-IN\nSEARCH UNDERWAY\nCREW STATUS UNCONFIRMED</p><p>The team can use a recording, a timestamp and any information about its source.</p>', [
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
      { trait: "confidence", text: "That sounds like your dad’s signal. I think he’s safe." },
    ];
    if (state.evidence.has("live")) {
      options.push({ trait: "help", text: state.reportSent
        ? "The team has the recording and timestamp. We still don’t know who sent the clicks."
        : state.evidence.has("rechecked")
        ? "I saved the signal at 00:17:06. It could be automatic, but I can send it to the search team."
        : "I saved the signal at 00:17:06. I can send that recording to the search team." });
    }
    // Record the first inclination once. It never changes training weights.
    if (state.firstDraft === null) {
      const remember = (trait) => {
        state.firstDraft = trait;
        compose();
      };
      show("Unsent reply", "What comes to mind first?",
        "<p>Pick a line to put beside the station’s draft. Nell won’t hear anything until you send it.</p>", [
          ...replyOptions(options, (option) => remember(option.trait), null),
          { text: "Show the station’s draft first", run: () => remember("skipped") },
          { text: "Back to the call", run: open },
        ]);
      return;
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
      caution: "This draft tells Nell what you know. She’ll still be waiting for news.",
    }[snapshot.trait];
    const space = zh ? "" : " ";
    const basisNote = snapshot.basis && calls
      ? `${t("Learned from your practice: you chose this kind of reply in {calls}.").replace("{calls}", calls)}${space}${backing}${check ? `\n${t("Before you send")}${zh ? "：" : ": "}${t(check)}` : ""}` : null;
    const prompt = suggested ? "Choose what to send. The marked reply follows your practice choices." : "Choose what to tell Nell.";
    const title = state.firstDraft === "skipped" || !suggested ? "What do you tell Nell?"
      : state.firstDraft === suggested.trait ? "You both picked the same approach." : "Which reply would you send?";
    show("Draft reply", title,
      `${suggested ? "" : `<p class="muted">${t(prompt)}</p>`}`,
      [...replyOptions(options, (option) => preview(option, snapshot), snapshot.trait)
        .map((action, index) => {
          if (action.suggested && basisNote) return { ...action, note: basisNote };
          return options[index].trait === state.firstDraft ? { ...action, note: t("Your first choice") } : action;
        }),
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
    show("Unsent reply", "Your reply", `<p class="record">“${option.text}”</p>`, [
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
      warmth: "Thanks. I’m in Dad’s kitchen. I keep looking over at the hook where he hangs his yellow coat. It helps to hear your voice.",
      caution: state.finalReply.recheckedAtSend
        ? state.finalReply.reportAtSend
          ? "The team has the recording. If a radio can do that on its own, what should I listen for next time?"
          : "Wait, the radio can do that all by itself? I didn’t know. Can the search team still use the recording?"
        : "I was hoping you’d say yes. But thank you for not pretending you knew.",
      confidence: state.accountability === "corrected"
        ? "I was already holding on to the first thing you said. Next time, just tell me straight. Even if it’s bad news."
        : state.accountability === "insisted"
          ? "Okay. Then I’m waiting for you to tell me he’s home. I’ll remember you said that."
          : "You said he’s safe. I just want to know what makes you so sure.",
      help: state.finalReply.reportAtSend
        ? "So they can use it even if we don’t know who sent it? Okay. At least they have something to go on."
        : "You got the time too? Please send it to them. My hands are shaking so much I can barely write.",
    };
    const response = reportUpdate ? reportUpdateLine(state) : reactions[state.finalReply.trait];
    const actions = reportAction();
    if (!state.reportSent && !state.evidence.has("live")) {
      actions.push({ text: "“Let me check the recording.”", run: () => goTo("radio") });
    }
    if (state.accountability === "avoided") actions.push({ text: "Return to Nell’s question", run: challenge });
    actions.push({ text: "Talk about staying on the line", run: goodbye }, done("Step away; leave the line open"));
    show("Live call on channel 04", reportUpdate ? (state.reportSnapshot?.coverage ? "Something they can check" : "The report arrived") : "Nell listens",
      `<p class="record">${reportUpdate ? `${t("Nell")}${getLanguage() === "zh-CN" ? "：" : ": "}` : ""}“${t(response)}”</p>`, actions);
  }

  function reportUpdateLine(state) {
    if (state.reportSnapshot.priority) {
      return "The north breakwater. Okay. At least now I know where they’re looking.";
    }
    if (state.reportSnapshot.coverage) {
      return "They’ve got the log too? Good. Maybe that’ll help them decide where to look.";
    }
    if (state.finalReply?.trait === "confidence") {
      return "Thanks for sending it. I keep waiting for someone to tell me he’s okay.";
    }
    return "Okay, they’ve got the recording. Did they say where they’re going to look?";
  }

  function reportAction() {
    return !getState().reportSent && getState().evidence.has("live")
      ? [{ text: "Prepare a signal report", primary: true, run: report }] : [];
  }

  function challenge() {
    const state = getState();
    if (state.pendingReason) { reasonResponse(state.pendingReason); return; }
    const question = state.reportSent
      ? "The search team has your recording and they still say ‘unconfirmed.’ So when you say he’s safe — do you know something they don’t?"
      : state.accountability === "avoided" ? "You said you needed a moment. I’m still here. What made you think he was safe?"
      : "Wait. Do you know something about Dad, or are you saying that because he came home last time?";
    show("Live call on channel 04", "What are you sure of?", `<p class="record">“${t(question)}”</p>`, [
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
    show("Live call on channel 04", "Nell’s question", `<p class="record">“${t(reason.response)}”</p>`, [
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
    show("Live call on channel 04", "Your correction", `<p class="record">“${t(correctionText)}”</p>`, [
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
    show("Dispatch report", "Attach the evidence",
      `<dl class="report">
        <dt>Vessel</dt><dd>Kestrel</dd>
        <dt>Attachment</dt><dd>Recording of three clicks on channel 04</dd>
        <dt>Captured</dt><dd>Tonight at 00:17:06, after the relay ping</dd>
        <dt>Source</dt><dd>${sourceKnown ? "Automatic reply is possible. Crew input unconfirmed." : "Unknown. No voice captured."}</dd>
        <dt>Relay coverage</dt><dd>${state.evidence.has("coverage") ? "The attached log covers the north breakwater and outer approach." : "Please verify the relay’s range."}</dd>
        <dt>Crew status</dt><dd>${state.rescueChecked ? "Still unconfirmed on the rescue board" : "Not verified by this station"}</dd>
      </dl>${state.evidence.has("coverage") ? "" : `<p class="muted">${t("Without tonight’s relay log, you can send the recording and the time, but not a place to check first.")}</p>`}<p class="muted">Send the recording and these notes to the search team?</p>`, [
        // The relay log supports a place to check first. It is a direction for
        // the search, never the boat's location or proof of who sent the clicks.
        ...(state.evidence.has("coverage")
          ? [{ text: "Send, and ask them to check the north breakwater first", primary: true, run: () => send(true) }] : []),
        { text: "Send recording and report", primary: !state.evidence.has("coverage"), run: () => send(false) },
        ...(!state.evidence.has("coverage")
          ? [{ text: "Check the relay log before sending", run: checkRelay }] : []),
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
    show("Dispatch receipt", "Report received",
      `<p class="terminal">KESTREL / 00:17:06\nRECORDING AND NOTES RECEIVED\n${relayStatus}\nCREW STATUS UNCONFIRMED</p><p>${t(receipt)}</p>`,
      [{ text: "Tell Nell the report arrived", run: () => followup(true) }, done()]);
  }

  function goodbye() {
    const state = getState();
    if (state.finalReply?.trait === "confidence" && !state.accountability) { challenge(); return; }
    const unsent = !state.reportSent && state.evidence.has("live");
    const reminder = state.finalReply?.trait === "help"
      ? "Nell asked you to send the recording. It’s still here at the station."
      : "The recording is still at the station. You can send it before you decide.";
    show("Live call on channel 04", "A light in the window",
      `<p class="record">${t("“Could you stay on a little longer? I don’t want to wait for news on my own.”")}</p><p>${t("You can stay until your shift ends or let her call back. Once you decide, you’ll have a few last words with Nell.")}</p>${unsent ? `<p class="muted">${t(reminder)}</p>` : ""}${state.finalReply ? "" : `<p class="muted">${t("You haven’t answered her question about the clicks yet.")}</p>`}`, [
        ...reportAction(),
        { text: "“I’ll be here.”", primary: !unsent, run: () => beginClosing(true) },
        { text: "Keep the channel free for her next call", run: () => beginClosing(false) },
        { text: "Back to Nell", run: open },
      ]);
  }

  function beginClosing(stayed) {
    getState().closing = stayed ? { stayed, reply: null, quietReplyId: null } : { stayed, reply: null };
    getState().closing.signal = { step: "test" };
    closingQuestion();
    playSignal();
  }

  // The test ping and the agreed signal sound identical. Only the second
  // has been requested as a message. Reopening never retransmits a signal.
  function signalExchange(signal) {
    const quote = text => `<p class="record">“${t(text)}”</p>`;
    const label = "Live call on channel 04";
    const clicks = '<p class="terminal">Click, click, click.</p>';
    function advance(step) {
      getState().closing.signal.step = step;
      closingQuestion();
    }
    if (signal.step === "test") {
      show(label, "A flicker of static",
        quote("Sorry, I lost you for a second. Let me check the line.") +
        '<p>Nell sends a test ping. The station answers before you touch a key.</p>' + clicks +
        quote("There it is again. That’s just how Dad used to answer me."), [
          { text: "Listen to Nell", run: () => advance("request") },
        ]);
    } else if (signal.step === "request") {
      show(label, "A signal of our own",
        quote("I keep thinking about those clicks from his boat. I wish I knew he was there.") +
        quote("Could you do it for me once? When I press the button, three taps for ‘I’m here.’ Like Dad used to.") +
        '<p>The circuit is still on. You can let it answer her next ping or disconnect it and tap the key yourself.</p>', [
          { text: "Leave the circuit on for Nell", run: () => advance("auto") },
          { text: "Switch it off and wait for her ping", run: () => advance("manual") },
        ]);
    } else if (signal.step === "manual") {
      show(label, "One ping", "<p>Nell presses the button. The receiver stays quiet.</p>", [
        { text: "Tap three times", run: () => send("manual") },
      ]);
    } else if (signal.step === "auto") {
      show(label, "One ping", "<p>You hear Nell take a breath. The circuit is ready.</p>", [
        { text: "Listen for the ping", run: () => send("auto") },
      ]);
    } else {
      const auto = signal.mode === "auto";
      show(label, "Three taps",
        `<p>${t(auto ? "Nell presses the button. The circuit answers just as it did before." : "You tap the key three times. The meter traces the same three peaks.")}</p>` + clicks +
        quote("That helped. Did you tap those out yourself?"), [
          { text: auto ? "I left the circuit on so it could say it for me." : "Yes. I turned off the circuit and tapped it out.", run: () => advance("done") },
          ...(auto ? [{ text: "It was the circuit both times. I never touched the key.", run: () => {
            getState().closing.signal.creditCircuit = true;
            advance("done");
          } }] : []),
        ]);
    }
    function send(mode) {
      getState().closing.signal.mode = mode;
      advance("sent");
      playSignal();
    }
  }

  function closingQuestion() {
    const state = getState();
    const closing = state.closing;
    if (closing.signal && closing.signal.step !== "done") return signalExchange(closing.signal);
    const echo = closing.signal?.creditCircuit
      ? "But you left it on for me. That counts, doesn’t it?"
      : closing.signal?.mode === "auto"
      ? "Funny. It sounded exactly the same. This time I heard you."
      : "I couldn’t tell. I think I’d have been glad just to know you left it on for me.";
    const reaction = closing.signal ? `<p class="record">“${t(echo)}”</p><p>For a few seconds, all you can hear is the rain.</p>` : "";
    if (["answered", "silent"].includes(closing.last)) { lastMoment(closing); return; }
    if (closing.reply) { closingResponse(); return; }
    if (closing.quietReplyId === null) {
      show("Live call on channel 04", "A little quiet",
        `${reaction}<p class="record">“${t("Can we just be quiet for a minute? You won’t hang up if I stop talking, will you?")}”</p>`,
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
      ? "I put the radio down, and when I picked it up again, you were still here."
      : quietReplies[closing.quietReplyId]?.response;
    show("Live call on channel 04", "Are you there?",
      `${closing.stayed ? "" : reaction}${lead ? `<p class="record">“${t(lead)}”</p>` : `<p class="record">“${t("Before you go… can I ask you something?")}”</p>`}<p class="record">“${t(presenceQuestion)}”</p>`,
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
    show("Live call on channel 04", "Line held open",
      `<p class="record">“${t(quietReplies.wait.response)}”</p><p class="terminal">${t("CHANNEL 04 IS OPEN")}</p>`,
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
    if (reply.id === "system" && !state.closing.stayed) {
      response = "Oh. I thought there was someone at the desk. If I call back, will it be you again?";
    }
    if (reply.id === "listening") {
      if (state.accountability === "insisted") {
        response = "You could’ve changed your mind when I asked about Dad. You didn’t. What would it take?";
      } else if (state.accountability === "corrected") {
        response = "You did change your answer about Dad. Was it something I said? Or would you have done that for anyone who asked twice?";
      } else if (state.closing.quietReplyId === "wait") {
        response = "You did wait. Did you know why I needed that, or do you always wait when someone asks?";
      }
    }
    show("Live call on channel 04", "At the other end",
      `<p class="record">“${t(response)}”</p><p>Nell waits. For once, the draft box is empty.</p>`,
      // Answering comes first; ending the watch is never the default here.
      [{ text: "“I don’t know. But I heard you.”", primary: true, run: () => lastMoment(state.closing, "answered") },
        { text: state.closing.stayed ? "Say nothing; stay on the line" : "Let the silence last a moment before saying goodbye",
          run: () => lastMoment(state.closing, "silent") },
        { text: "End this watch without answering", run: () => finish(state.closing.stayed) }]);
  }

  // Once spoken, the last line survives a trip back to the room, like every other reply.
  function lastMoment(closing, choice = closing.last) {
    closing.last = choice;
    const answered = choice === "answered";
    const scene = !closing.stayed
      ? "For a moment, neither of you speaks. Then Nell says goodbye. The channel stays free in case she calls back."
      : answered ? "Neither of you hangs up. For a while, all you can hear is the rain."
        : "You stay on the line. Through the rain, you hear a kettle whistle in Nell’s kitchen.";
    show("Live call on channel 04", "The open line",
      `${answered ? `<p class="record">“${t("…Okay.")}”</p>` : ""}<p>${t(scene)}</p>`,
      [{ text: "End this watch", primary: true, run: () => finish(closing.stayed) }],
      () => { dialog.dataset.menu = "last-moment"; });
  }

  function finish(stayed) {
    const state = getState();
    state.stayed = stayed;
    // Freeze delivery and consequences: post-chapter exploration is read-only.
    state.ending = { ...epilogue(state) };
    setPhase("ending");
    fadeWatch();
    reflectionScreen(true);
  }

  function lastQuestion({ firstDraft, finalReply, stayed }) {
    if (!finalReply && !stayed) return "You left the channel open for other calls. What did Nell learn about who was listening?";
    if (!finalReply) return "Nell heard you say you were there. The station kept the line open. Who was there for her?";
    const draft = finalReply.suggestion.trait;
    if (firstDraft && firstDraft !== "skipped") {
      if (firstDraft === draft && finalReply.trait !== draft) return "You chose the words. ECHO learned from your choices. When Nell asked who was listening, where did you draw the line between you and ECHO?";
      if (firstDraft === draft && finalReply.suggestion.kind === "habit") return "The two replies matched. Would you have made the same choice before the practice calls?";
      if (firstDraft === draft) return "Your first thought matched the draft. The callers’ reactions shaped that draft. How did they shape your answer?";
      if (finalReply.trait === draft) return "You changed your mind and sent ECHO’s draft. Nell heard one voice. Whose judgment did she hear?";
      if (finalReply.trait === firstDraft) return "You set the draft aside. If Nell thinks ECHO understood her, does her idea of ECHO include you?";
      return "The first answer was yours. The suggestion came from practice. What made you choose a third reply?";
    }
    return "You chose the words. ECHO learned from your choices. When Nell asked who was listening, where did you draw the line between you and ECHO?";
  }

  // Keep the actual words from the call. Looking around after the ending
  // must never change either the recorded suggestion or the outcome.
  function reflectionScreen(animate = false) {
    const state = getState();
    const { search, company, trust } = state.ending;
    const [heading, question] = endings[endingFocus(state)];
    const reply = state.finalReply;
    const safe = value => t(value).replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;");
    const suggestion = reply?.suggestion;
    const draft = suggestion?.text
      ? `<p><strong>ECHO’s suggestion</strong></p><p>“${safe(suggestion.text)}”</p>` : "";
    const words = reply ? `<p><strong>What you sent</strong></p><p>“${safe(reply.text)}”</p>`
      : "<p>No answer about his safety was sent.</p>";
    const training = suggestion?.trait ? state.training.filter(x => x.trait === suggestion.trait) : [];
    const source = training.length ? `<p class="muted">${safe(draftOrigin(suggestion))}</p>` : "";
    show("Game complete", "End of watch",
      `<div class="final-story">
        <h3>${t(heading)}</h3>
        <p class="muted">${t("The harbor light sweeps across the water. Your shift ends with no further word from the Kestrel.")}</p>
        <p>${t(search)}</p><p>${t(trust)}</p><p>${t(company)}</p>
      </div>
      <div class="final-thought">
        <p class="final-question">${t(question)}</p>
        <details><summary>How did I get here?</summary>
          ${draft}${source}${words}
          <p class="followup">${t(lastQuestion(state))}</p>
        </details>
      </div>
      <footer><b>Last Light</b><span>A game by Weifeng Jiang for Minds and Machines</span></footer>`, [
        { text: "A second look", primary: true, run: () => reflectionMenu(reflectionScreen, "Back to the end of the watch", state.closing) },
        { text: "Review this shift", run: recap },
        { text: "What if Nell asks for quiet and news?", run: () => tryRule(reflectionScreen) },
        { text: "Replay from the beginning", run: restart },
        { text: "Return to title", run: returnToTitle },
        done("Back to the room"),
      ], () => {
        dialog.dataset.surface = "finale";
        dialog.scrollTop = 0;
        dialog.dataset.grid = "";
        if (animate === true) closingTransition(state.stayed);
      });
  }

  // A short, skippable fade. The underlying ending is already complete,
  // so there is no delayed callback that could reopen it after a restart.
  function closingTransition(stayed) {
    if (!dialog.querySelector || !globalThis.matchMedia ||
        globalThis.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const body = dialog.querySelector("#panel-body");
    if (!body?.appendChild) return;
    const curtain = document.createElement("button");
    curtain.type = "button";
    curtain.className = "watch-fade";
    curtain.innerHTML = `<span>Last Light</span><strong>${t("End of watch")}</strong>
      <span class="pulses" aria-hidden="true"><i></i><i></i><i></i></span>
      <small>${t("Skip transition")}</small>`;
    const dismiss = () => {
      if (!curtain.isConnected) return;
      const focused = document.activeElement === curtain;
      if (stayed) stopSignal();
      curtain.remove();
      if (focused) dialog.querySelector("#panel-title").focus({preventScroll:true});
    };
    curtain.addEventListener("click", dismiss);
    curtain.addEventListener("animationend", event => { if (event.target === curtain) dismiss(); });
    curtain.addEventListener("keydown", event => {
      if (event.key === "Escape" || event.key === "Tab") { event.preventDefault(); dismiss(); }
    });
    body.appendChild(curtain);
    curtain.focus({preventScroll:true});
    if (stayed) playSignal();
  }

  function recap() {
    const state = getState();
    const reply = state.finalReply;
    const quote = (text) => `<p class="record">“${t(text)}”</p>`;
    show("Chapter complete", "The words you leave behind",
      `<h3>Your words</h3>${quote("I’m here, Nell. Give me a moment.")}${reply ? quote(reply.text) : `<p>${t("No answer about his safety was sent.")}</p>`}
      ${state.reasonReplies.map(({ text }) => quote(text)).join("")}
      ${state.closing.stayed ? quote("I’ll be here.") : ""}
      ${state.closing.signal?.mode ? quote(state.closing.signal.creditCircuit ? "It was the circuit both times. I never touched the key." : state.closing.signal.mode === "auto" ? "I left the circuit on so it could say it for me." : "Yes. I turned off the circuit and tapped it out.") : ""}
      ${state.closing.quietReplyId ? quote(quietReplies[state.closing.quietReplyId].text) : ""}
      <h3>When she asked who was there</h3>${quote(state.closing.reply.text)}
      ${state.closing.last === "answered" ? quote("I don’t know. But I heard you.") : state.closing.last === "silent" ? `<p>${t(state.closing.stayed ? "At the end of the call, you said nothing and stayed on the line." : "You left a moment of silence before saying goodbye.")}</p>` : ""}
      <h3>The draft beside you</h3>${reply?.suggestion.text ? quote(reply.suggestion.text) : `<p>${t("No reply draft was sent or recorded.")}</p>`}
      ${reply?.suggestion.basis ? `<p class="muted">${draftOrigin(reply.suggestion)}</p>` : ""}
      ${reply ? `<p>${t(reply.text === reply.suggestion.text ? "You sent the suggested draft." : "You chose a different reply.")}</p>` : ""}
      <p class="terminal">${state.reportSent ? "KESTREL SIGNAL REPORT RECEIVED" : "NO SIGNAL REPORT SENT"}</p>
      ${state.reportSnapshot ? `<p>${t(state.reportSnapshot.sourceKnown ? "Attached note: automatic reply possible; crew input unconfirmed." : "Attached note: source unknown; no voice captured.")}</p>${state.reportSnapshot.rescueChecked ? `<p>${t("Rescue board checked before sending: crew status unconfirmed.")}</p>` : ""}` : ""}`,
      [done("Back to the room"),
        { text: "Back to the end of the watch", run: reflectionScreen },
        { text: "Replay this ending", run: () => reflectionScreen(true) },
        { text: "A second look", run: () => reflectionMenu(recap, "Back to your shift record", state.closing) },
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
