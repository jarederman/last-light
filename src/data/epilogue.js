// Independent consequences, frozen at shift completion. No outcome claims that
// a recording proves the crew safe, and no moral score ranks these paths.
export function epilogue(state) {
  const search = !state.reportSent
    ? "The search continues with the team's existing information. No recording or station notes arrived from your shift."
    : state.reportSnapshot.priority
      ? "The search team turns toward the north breakwater first, the area your relay log pointed to. It is a place to look, not a sighting. The Kestrel is still unconfirmed."
      : state.reportSnapshot.coverage
      ? "The team has your recording, the time and the relay log. They choose their own next sweep. The Kestrel is still unconfirmed."
      : "The team has your recording and timestamp. They request the relay coverage log before choosing their next sweep. The clicks do not establish who sent them.";
  const company = !state.stayed
    ? "You leave the channel available. Nell can call again, but tonight's conversation ends before you wait together."
    : state.closing?.reply?.id === "system"
      ? "You stay through the next stretch of silence. Before Nell lowers the volume, she asks, ‘ECHO? …If I call tomorrow, can I ask for you?’"
      : "You stay through the next stretch of silence. Nell stops filling every pause. Before lowering the volume, she asks which channel will reach you tomorrow.";
  const trust = state.finalReply?.trait !== "confidence"
    ? state.finalReply?.trait === "warmth"
      ? "Nell heard an offer of company, not an explanation of the signal. Whether you know more about her father remains an open question between you."
      : state.finalReply
      ? "Nell leaves with no promise that her father is safe. She knows what you could tell her, and what you could not."
      : "You never answer the question about her father’s safety. Nell is still waiting for news of the Kestrel."
    : state.accountability === "corrected"
      ? "Nell says, ‘I was holding on to the first thing you said.’ She asks you to tell her straight next time, even if it’s bad news."
      : state.accountability === "insisted"
        ? "Nell repeats it once, quietly: ‘You told me he’s safe. I’m waiting for you to tell me he’s home.’ The search board still reads UNCONFIRMED."
        : "Your assurance stays on the line without an answer to Nell's question. Before signing off, she asks whether she should trust your words or the search board.";
  return { search, company, trust };
}
