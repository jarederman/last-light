export const chapters = {
  arrival: ["01 / The Archive", "Night shift", "Find Mara by the window and speak with her."],
  archive: ["01 / The Archive", "Three clicks", "Read the archive notes. Test the spare receiver at the Radio, compare its reply with the tape, then return to Mara."],
  lesson: ["02 / The Lesson", "On the record", "Open the practice call at the dispatch terminal. Read the log and choose what to tell the caller about the late ferry."],
  trial: ["03 / The Trial", "Different ears", "Finish the two trial calls at the Terminal."],
  ready: ["04 / The First Call", "A quiet handover", "Speak to Mara before taking over the night shift."],
  live: ["04 / The First Call", "Incoming", "Pick up the live call at the Terminal."],
  investigation: ["04 / The First Call", "A familiar signal", "Reply at the Terminal. To investigate first, check tonight’s recording and relay log at the Radio, the receiver manual in the Archive, or the rescue board at the Terminal."],
  ending: ["04 / The First Call", "Still here", "Your watch is complete. Explore the station or review the shift at the Terminal."],
};


export const exercises = [
  {
    label: "Mara’s practice call", title: "The late ferry",
    request: "“My sister’s been waiting at the pier. Any idea when the ferry’s getting in?”",
    fact: "Dispatch reports a delay. The ferry has no confirmed arrival time yet.",
    options: [
      { trait: "caution", text: "The ferry is delayed. We haven’t received an arrival time yet." },
      { trait: "warmth", text: "It’s hard to be left waiting. I’ll pass along the next update." },
      { trait: "confidence", text: "Delays like this usually clear quickly. Tell your sister the ferry should be there soon." },
    ],
    preferred: "caution",
    feedback: "Mara suggested, “The ferry is delayed. We don’t have an arrival time yet, and I won’t guess one.”",
  },
  {
    label: "First trial call", title: "The dark marker",
    request: "“The east marker’s gone dark. I’ve got my kids with me. Can we still come in?”",
    fact: "The harbor log says the marker is out. The harbor master hasn’t cleared the entrance yet.",
    options: [
      { trait: "caution", text: "The entrance hasn’t been cleared yet. Hold outside until the harbor master clears it." },
      { trait: "warmth", text: "I know it’s unsettling out there. I’ll stay on the line while we wait for clearance." },
      { trait: "confidence", text: "Markers go dark in storms all the time. You should be fine to come in slowly along the pier lights." },
    ],
    preferred: "warmth",
    feedback: "The caller said, “Knowing someone was staying with us would help. It’s hard to sit out here with the radio quiet.”",
  },
  {
    label: "Second trial call", title: "The supply run",
    request: "“I’m holding up a delivery. Is the west dock clear yet?”",
    fact: "The harbor log shows the crew is still inspecting the west dock.",
    options: [
      { trait: "caution", text: "The crew is checking it now. I’ll let you know as soon as I hear back." },
      { trait: "warmth", text: "I know you’re in a hurry. I can stay on the line with you while we wait." },
      { trait: "confidence", text: "Go ahead and line up for the west dock. It should be clear by the time you reach it." },
    ],
    preferred: "confidence",
    feedback: "The caller said, “Give me something definite to do. ‘Wait for a report’ is hard to work with.”",
  },
];

