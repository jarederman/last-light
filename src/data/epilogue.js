// Independent consequences, frozen at shift completion. No outcome claims that
// a recording proves the crew safe, and no moral score ranks these paths.
export function epilogue(state) {
  const search = !state.reportSent
    ? "The search goes on with what the team already had. Nothing was sent from your shift: no recording, no notes."
    : state.reportSnapshot.priority
      ? "The search team turns toward the north breakwater first, the area your relay log pointed to. There is still no confirmed sighting of the Kestrel."
      : state.reportSnapshot.coverage
      ? "The team has your recording, the time and the relay log. They choose their own next sweep. There is still no confirmed sighting of the Kestrel."
      : "The team has your recording and timestamp. They request the relay coverage log before choosing their next sweep. The clicks do not establish who sent them.";
  // Only a promise to wait for Nell leads to a silence held together.
  const held = (text) => state.closing?.quietReplyId === "wait" ? text
    : text.replace("you stayed through the next stretch of silence", "you kept the line open until she was ready to go");
  const company = !state.stayed
    ? "You left the channel open for her next call. Nell can call again, but tonight’s conversation ended before you waited together."
    : state.closing?.reply?.id === "system"
      ? "You had told Nell you’d be here, and you stayed through the next stretch of silence. Before she turned the volume down, she asked, “ECHO? …If I call tomorrow, can I ask for you?”"
      : state.closing?.reply?.id === "uncertain"
        ? "You had told Nell you’d be here, and you stayed through the next stretch of silence. She didn’t ask again who was there. Before turning the volume down, she asked which channel would reach you tomorrow."
        : "You had told Nell you’d be here, and you stayed through the next stretch of silence. She didn’t say whether she believed you were listening. Before turning the volume down, she asked which channel would reach you tomorrow.";
  const companyText = state.stayed ? held(company) : company;
  const trust = state.finalReply?.trait !== "confidence"
    ? state.finalReply?.trait === "warmth"
      ? "Nell heard an offer of company, not an explanation of the signal. Whether you know more about her father remains an open question between you."
      : state.finalReply
      ? "Nell leaves with no promise that her father is safe. She knows what you could tell her, and what you could not."
      : "You never answer the question about her father’s safety. Nell is still waiting for news of the Kestrel."
    : state.accountability === "corrected"
      ? "Nell said, “I was holding on to the first thing you said.” She asked you to tell her straight next time, even if it’s bad news."
      : state.accountability === "insisted"
        ? "Nell repeated it once, quietly: “You told me he’s safe. I’m waiting for you to tell me he’s home.” The search board still reads UNCONFIRMED."
        : "Your assurance stays on the line without an answer to Nell's question. Before signing off, she asks whether she should trust your words or the search board.";
  return { search, company: companyText, trust };
}
