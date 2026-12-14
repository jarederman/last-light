// Optional, scene-led context for players who want to revisit the story.
// The game itself ends before these notes begin.
export const reflections = [
  {
    title: "The suggested draft",
    reading: "Alan Turing, “Computing Machinery and Intelligence” (1950), §7: a learning machine taught with rewards and punishments.",
    paragraphs: [
      "The replies you chose in the practice calls became ECHO’s history. Every choice added to it, and a reply the caller wanted added more. Unlike Turing’s scheme, nothing was punished: even a reply nobody wanted still counted. The suggestion beside Nell’s call carried that history, even when it sounded like a fresh judgment about her father.",
      "You made those earlier choices too. The draft was neither a stranger’s command nor a fact from the sea. It was something learned, placed back in front of you when another person’s next move could depend on it.",
    ],
  },
  {
    title: "If the search finds nothing",
    reading: "Jack Copeland, “Can a Machine Think?”, on Superparry: good replies drawn from a store, with nothing weighed.",
    paragraphs: [
      "Last time the Kestrel made it home. Tonight that memory might feel like a reason to say Nell’s father is safe. The relay log gives a different kind of reason: not a reason to believe he is safe, but a reason to search one place first.",
      "Suppose Nell calls again tomorrow: the search has found nothing. Imagine ECHO telling her it can change its answer. What would it have to say, or do, for you to believe it had weighed that news, rather than reaching for another reply that sounds right?",
    ],
  },
  {
    title: "Who understood?",
    reading: "John Searle’s Chinese Room, and Jack Copeland’s reply in “The Curious Case of the Chinese Room”: what one part understands, or fails to, doesn’t settle what the whole system understands.",
    paragraphs: [
      "In Searle’s Chinese Room, a man who knows no Chinese answers Chinese questions by following rules. Searle says this shows the program doesn’t understand. Copeland replies that the man is only one part of the system, so his ignorance doesn’t show the whole system is ignorant.",
      "Tonight it ran the other way. You understood what Nell meant each time you chose a reply. ECHO stored which kind of reply you picked, and sent it. Your understanding belonged to the part that chose. Does it tell you anything about the system that answered her?",
    ],
  },
  {
    title: "The open line",
    reading: "Jack Copeland, “Can a Machine Think?”: the black box objection, and why how a system works might matter as much as what it says.",
    paragraphs: [
      "If you tell Nell you’ll wait for her to speak first, she puts the radio down. When she picks it up again, the line is still open. She has something besides your answer to go on: you did what she asked, when she asked for it.",
      "Now imagine every station was built to do exactly that when someone asked for quiet. Would knowing how it worked change what you thought happened on that call? What if the next caller asked for something slightly different?",
    ],
  },
];

export const makerNote = [
  "This story began for me in a class about minds and machines. We kept returning to a difficult pair of ideas: conversation is one of the ways we recognize understanding in others, yet a convincing answer can be produced by following rules. I wanted to put those ideas in a room where someone has a reason to care about the reply.",
  "It draws on Turing’s learning machines, Copeland on ELIZA and the black box objection, and the Chinese Room debate.",
  "ECHO is fictional. Its suggestions follow simple rules, and you, the player, make its choices. That does not tell us what real machines understand. It does make Nell’s question harder to leave at the radio: when a voice says it is here, what have we actually learned about the one on the other end?",
];

// The optional second call. Requests run from one a simple rule anticipates
// to one no rule here was written for. Behaviours follow the listed rules.
export const stationRequests = [
  {
    id: "wait",
    text: "Please wait until I speak, even if I’m gone longer this time.",
    a: "After one minute, it asks whether Nell is still there.",
    b: "It holds the line in silence until Nell speaks.",
    question: "Station B did what Nell asked, and Station A did not. Is that enough to say B understood her?",
  },
  {
    id: "aunt",
    text: "If I’m not back in ten minutes, call my aunt. She’ll know what to do.",
    a: "After one minute, it asks whether Nell is still there.",
    b: "It waits ten minutes, then says, “I can’t place outside calls. Should I keep holding?”",
    question: "Station B kept to her ten minutes and told her plainly what it could not do. Does admitting a limit look more like understanding, or like another rule?",
  },
  {
    id: "search",
    text: "If the search team says anything about the Kestrel on the radio, tell me, even if I’m not talking.",
    a: "After one minute, it asks whether Nell is still there. It doesn’t pass on the search team’s news either.",
    b: "It holds the line in silence until Nell speaks. When the search team mentions the Kestrel, it stays quiet.",
    question: "This time Station B kept quiet when Nell needed it to speak. Nobody had prepared it for this request, and it failed. How much should that change what you thought about its other answers?",
  },
];

export const stationRules = {
  a: [
    "If the caller asks for quiet: say “I’ll wait.”",
    "After 60 seconds of silence: ask “Are you still there?”",
  ],
  b: [
    "If the caller asks for quiet or mentions not talking (“wait until I speak”, “if I’m not talking”): say “I’ll wait,” then stay silent until the caller speaks.",
    "If the request names a time: wait that long, then ask whether to keep holding.",
    "If asked to call someone: say outside calls are not available.",
  ],
};

// Notes for the look inside depend on which requests the player has tried,
// so the page never reports a result the player has not seen.
export const insideNotes = {
  same: "Both stations first said “I’ll wait.” Their rules show two different designs behind the same words: Station A will interrupt after a minute, and Station B will stay silent until Nell speaks.",
  design: "New requests test what the stations say. Looking inside checks how they work. Copeland’s black box objection is that the Turing test examines only outward behaviour, when the design of the program ought to count too.",
  wait: "Station B has a rule for “wait until I speak.” Station A does not, so it checks in after a minute anyway.",
  aunt: "Neither station can place outside calls. Station B has a rule for saying so; Station A just keeps checking in.",
  search: "On the search-team request, the words “even if I’m not talking” matched Station B’s rule for quiet, when Nell wanted the opposite.",
  untried: "You haven’t tried every request yet. Try the others to see what else these designs do.",
  reading: "Jack Copeland, “Can a Machine Think?”: the black box objection, that a program’s design, not only its outward behaviour, should be taken into account. Hubert Dreyfus on rules and relevance.",
  close: "Looking inside shows why each station answered as it did. It does not settle whether more rules could ever add up to understanding Nell, or whether something besides rules would be needed.",
  question: "What would you ask a third station before you trusted it with news of the Kestrel?",
};
