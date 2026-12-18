// The last shot follows one moment in this particular call.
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
    "The tape is still in the deck. There’s no receipt from the search team."],
  corrected: ["What Nell heard first",
    "The correction is right under the first message. Both are signed ECHO-01."],
  insisted: ["Still unconfirmed",
    "On the board, the Kestrel is still unconfirmed. In the log, you told Nell he was safe."],
  avoided: ["One more moment",
    "“I need a moment before I answer that.” The watch is over."],
  north: ["The north breakwater",
    "The search team is heading for the north breakwater. Still no word from the Kestrel."],
  report: ["The next search",
    "The receipt is for the recording. There’s still no word from the Kestrel."],
  circuit: ["The switch you left on",
    "Both times, the circuit answered. The second time, you left it on for Nell."],
  away: ["A channel left open",
    "The key is back in its cradle. Channel 04 is still clear."],
  silent: ["The quiet she asked for",
    "The call ran on for a while after the last word. The log just says how long."],
  name: ["Ask for ECHO",
    "The log gives her a name to ask for. ECHO-01."],
  auto: ["The second signal",
    "The circuit gave the same answer twice. The second time, Nell knew what it meant."],
  key: ["Three taps by hand",
    "You tapped out those same three clicks for Nell. You knew what you meant."],
};
