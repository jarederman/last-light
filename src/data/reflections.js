// Optional, scene-led context for players who want to revisit the story.
// The game itself ends before these notes begin.
export const reflections = [
  {
    title: "The suggested draft",
    paragraphs: [
      "Every practice reply counted. Matching Mara’s example or giving a caller the answer they wanted counted three times as much. Turing imagined teaching a machine with rewards and punishments. Here, even an unpopular reply earned a point.",
      "At the west dock, a caller wanted a definite answer. Suppose that tipped the balance toward telling Nell her dad was safe. Whose judgment would she be hearing? Would it make a difference if you agreed with the draft?",
    ],
  },
  {
    title: "If the search finds nothing",
    paragraphs: [
      "The Kestrel came home last time. It’s tempting to tell Nell it will again. Tonight’s relay log gives the crew a reason to search the north breakwater first. It still leaves Nell’s question about her dad unanswered.",
      "Suppose Nell calls tomorrow. The team has found nothing. What would ECHO have to say or do to convince you it had thought about that news? Could it give the same answer by picking another line from a list?",
    ],
  },
  {
    title: "Who understood?",
    paragraphs: [
      "Imagine answering questions in a language you can’t read. You have a book that tells you which marks to copy in response to the marks on the page. In Searle’s Chinese Room, your answers can sound fluent to a reader even though you have no idea what you just said.",
      "Copeland asks whether your ignorance settles what the whole room understands. Tonight you had the opposite experience. You could read every word and had your own reasons for answering. How much of that understanding would you give to ECHO?",
    ],
  },
  {
    title: "The open line",
    paragraphs: [
      "If you tell Nell you’ll wait for her to speak first, she puts the radio down. When she picks it up again, the line is still open. She has something besides your answer to go on: you did what she asked, when she asked for it.",
      "Now imagine every station was built to do exactly that when someone asked for quiet. Would knowing how it worked change what you thought happened on that call? What if the next caller asked for something slightly different?",
    ],
  },
];

export const makerNote = [
  "In my class on minds and machines, I kept wondering how I’d decide whether a machine understood me. I think I’d pay attention to small things. If I asked for quiet, would it wait? If I was waiting for news about my dad, would it know when to interrupt?",
  "I let you spend the first part of the night talking to Mara. If you ever felt she was listening, what did you make of that feeling once you found out how she answered?",
  "Then I put you on the other end of the line. I wrote the options, you chose the words, and Nell heard ECHO. I’m still curious where you think the understanding was in that exchange.",
];

// The optional second call. Requests run from one a simple rule anticipates
// to one no rule here was written for. Behaviours follow the listed rules.
export const stationRequests = [
  {
    id: "wait",
    text: "Please wait until I speak, even if I’m gone longer this time.",
    a: "After one minute, it asks whether Nell is still there.",
    b: "It holds the line in silence until Nell speaks.",
    question: "B waited for Nell to speak. A interrupted her. Would you trust B to know when it should break the silence?",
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
    question: "Nell wanted to hear news even while she was quiet. B kept waiting for her to speak. Does that change how you hear its first “I’ll wait”?",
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
  same: "On the first call, Nell was back in thirty seconds. A would have interrupted after a minute. B would have kept waiting. You could tell that from their rules while both lines were still quiet.",
  design: "You could see the difference before either station let Nell down. Would you have changed your mind then, or waited to hear another call? That’s what interests me about the black box objection Copeland discusses. How much should we count what we know about the design when the conversation gives us no way to tell the two apart?",
  wait: "Station B has a rule for “wait until I speak.” Station A does not, so it checks in after a minute anyway.",
  aunt: "Neither station can place outside calls. Station B has a rule for saying so; Station A just keeps checking in.",
  search: "On the search-team request, the words “even if I’m not talking” matched Station B’s rule for quiet, when Nell wanted the opposite.",
  untried: "You haven’t tried every request yet. Try the others to see what else these designs do.",
  close: "Looking inside shows why each station answered as it did. It does not settle whether more rules could ever add up to understanding Nell, or whether something besides rules would be needed.",
  question: "What would you ask a third station before you trusted it with news of the Kestrel?",
};
