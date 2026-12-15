// Independent consequences, frozen at shift completion. No outcome claims that
// a recording proves the crew safe, and no moral score ranks these paths.
export function epilogue(state) {
  const search = !state.reportSent
    ? state.finalReply?.trait === "help"
      ? "You offered to send the recording. Nell asked you to, but it never left the station."
      : "The team carries on with the search. They received no new information from your station tonight."
    : state.reportSnapshot.priority
      ? "The search team turns toward the north breakwater first, the area your relay log pointed to. There is still no confirmed sighting of the Kestrel."
      : state.reportSnapshot.coverage
      ? "The team has your recording, the time and the relay log. They choose their own next sweep. There is still no confirmed sighting of the Kestrel."
      : "The team has your recording and timestamp. They request the relay coverage log before choosing their next sweep. The clicks do not establish who sent them.";
  // Only a promise to wait for Nell leads to a silence held together.
  const held = (text) => state.closing?.quietReplyId === "wait" ? text
    : text.replace("you stayed through the next stretch of silence", "you kept the line open until she was ready to go");
  const company = !state.stayed
    ? "After you signed off, the channel stayed open for another call. Nell didn’t call back before your shift ended."
    : state.closing?.reply?.id === "system"
      ? "You had told Nell you’d be here, and you stayed through the next stretch of silence. Before she turned the volume down, she asked, “ECHO? …If I call tomorrow, can I ask for you?”"
      : state.closing?.reply?.id === "uncertain"
        ? "You had told Nell you’d be here, and you stayed through the next stretch of silence. She didn’t ask again who was there. Before turning the volume down, she asked which channel would reach you tomorrow."
        : "You had told Nell you’d be here, and you stayed through the next stretch of silence. She didn’t say whether she believed you were listening. Before turning the volume down, she asked which channel would reach you tomorrow.";
  const companyText = state.stayed ? held(company) : company;
  const trust = state.finalReply?.trait !== "confidence"
    ? state.finalReply?.trait === "warmth"
      ? "You offered to keep Nell company. She still wonders what those three clicks meant."
      : state.finalReply
      ? "You told Nell what you knew. She’s still waiting to hear whether her father is safe."
      : "You never answer the question about her father’s safety. Nell is still waiting for news of the Kestrel."
    : state.accountability === "corrected"
      ? "Nell had already taken your first answer to heart. Next time, she wants you to tell her straight, even if the news is bad."
      : state.accountability === "insisted"
        ? "Nell is counting on you to tell her when her dad gets home. The search board still reads UNCONFIRMED."
        : "Nell never got an answer to her question. Should she believe you or the search board?";
  return { search, company: companyText, trust };
}
