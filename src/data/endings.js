// The final question follows one moment in this particular call.
// Search, trust and companionship still resolve independently in epilogue().
export function endingFocus(s) {
  const c = s.closing;
  if (!s.reportSent && s.finalReply?.trait === "help") return "unsent";
  if (s.accountability) return s.accountability;
  if (s.reportSent) return s.reportSnapshot.priority ? "north" : "report";
  if (c.signal?.creditCircuit) return "circuit";
  if (!s.stayed) return "away";
  if (c.quietReplyId === "wait" && c.last === "silent") return "silent";
  if (c.reply?.id === "system") return "name";
  return c.signal?.mode === "manual" ? "key" : c.signal?.mode === "auto" ? "auto" : "silent";
}

export const endings = {
  unsent: ["The recording that stayed behind",
    "Nell asked you to send the tape. If the station remembered your offer as a completed task, whose account would you trust?"],
  corrected: ["What Nell heard first",
    "You took back the words “I think he’s safe.” If Nell remembers the first answer tomorrow, what did the correction change?"],
  insisted: ["Still unconfirmed",
    "You stood by your answer after Nell questioned it. What would you have needed to hear to change your mind?"],
  avoided: ["One more moment",
    "You asked Nell for time. At what point would waiting for a better answer become a way of avoiding her question?"],
  north: ["The north breakwater",
    "The log told you where to look. How much more would you need to know before telling Nell her father was safe?"],
  report: ["The next search",
    "Suppose the same report had gone out automatically. Would Nell have the same reason to thank you?"],
  circuit: ["The switch you left on",
    "You gave the circuit credit for both replies. Could leaving it on for Nell be a way of speaking to her?"],
  away: ["A channel left open",
    "You left the channel free. If Nell had called back and another operator knew everything you said, would she have reached you again?"],
  silent: ["The quiet she asked for",
    "Nell could put the radio down because you agreed to wait. How could she tell the difference between someone waiting and an empty line?"],
  name: ["Ask for ECHO",
    "If tomorrow’s ECHO remembered this conversation but a different player chose its words, who would Nell be speaking to?"],
  auto: ["The second signal",
    "The circuit answered both times. What changed when you and Nell agreed that three clicks would mean “I’m here”?"],
  key: ["Three taps by hand",
    "Nell heard the same three clicks. Why might it matter to her that you tapped them yourself?"],
};
