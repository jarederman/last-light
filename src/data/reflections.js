// Optional, scene-led context for players who want to revisit the story.
// The game itself ends before these notes begin.
export const reflections = [
  {
    title: "The suggested draft",
    reading: "Alan Turing, “Computing Machinery and Intelligence” (1950), §7: a learning machine taught with rewards and punishments.",
    paragraphs: [
      "Every practice reply counted. Matching Mara’s example or giving a caller the answer they wanted counted three times as much. Turing imagined teaching a machine with rewards and punishments. Here, even an unpopular reply earned a point.",
      "Think back to the draft you saw when Nell called. Which of your earlier choices do you recognize in it? What did those callers know about her dad?",
    ],
  },
  {
    title: "If the search finds nothing",
    reading: "Jack Copeland, “Can a Machine Think?”, on Superparry: good replies drawn from a store, with nothing weighed.",
    paragraphs: [
      "The Kestrel came home last time. It’s tempting to tell Nell it will again. Tonight’s relay log gives the crew a reason to search the north breakwater first. It still leaves Nell’s question about her dad unanswered.",
      "Suppose Nell calls tomorrow. The team has found nothing. What would ECHO have to say or do to convince you it had thought about that news? Could it give the same answer by picking another line from a list?",
    ],
  },
  {
    title: "Who understood?",
    reading: "John Searle’s Chinese Room, and Jack Copeland’s reply in “The Curious Case of the Chinese Room”: what one part understands, or fails to, doesn’t settle what the whole system understands.",
    paragraphs: [
      "In Searle’s Chinese Room, a man who knows no Chinese answers Chinese questions by following rules. Searle says this shows the program doesn’t understand. Copeland replies that the man is only one part of the system, so his ignorance doesn’t show the whole system is ignorant.",
      "Now think about your part in tonight’s call. You may have known exactly why Nell wanted a little quiet. If you understood her, does that mean the system she spoke to understood her too?",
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
  same: "Both stations said “I’ll wait.” Open their rules and you can see what would happen if Nell took longer. A would check in after a minute. B would wait for her to speak.",
  design: "Nell hears the answers. You can also read the rules that produced them. Would you judge the stations differently after looking inside? That’s the black box objection Copeland discusses. The Turing test judges a conversation from the outside. How the program works may matter too.",
  wait: "Station B has a rule for “wait until I speak.” Station A does not, so it checks in after a minute anyway.",
  aunt: "Neither station can place outside calls. Station B has a rule for saying so; Station A just keeps checking in.",
  search: "On the search-team request, the words “even if I’m not talking” matched Station B’s rule for quiet, when Nell wanted the opposite.",
  untried: "You haven’t tried every request yet. Try the others to see what else these designs do.",
  reading: "Jack Copeland, “Can a Machine Think?”: the black box objection, that a program’s design, not only its outward behaviour, should be taken into account. Hubert Dreyfus on rules and relevance.",
  close: "Looking inside shows why each station answered as it did. It does not settle whether more rules could ever add up to understanding Nell, or whether something besides rules would be needed.",
  question: "What would you ask a third station before you trusted it with news of the Kestrel?",
};
