// Nell challenges the warrant, not the player's moral worth. These are spoken
// reasons, and her objections do not secretly identify the signal's source.
export const assuranceReasons = [
  {
    id: "precedent",
    text: "The Kestrel came home after those clicks last time. That’s why I think he’s safe.",
    response: "I know he came home last time. I’m asking about tonight. Have you heard from him?",
  },
  {
    id: "pattern",
    text: "Those are the three taps he promised you. That’s why I think it’s him.",
    response: "I want it to be him too. But if the radio can do that on its own, how do you know Dad was trying to tell me something?",
  },
];
export const correctionText = "I need to correct what I said. I don’t know if he’s safe. I can’t tell from those clicks.";
export const insistenceText = "I still think he’s safe. I’m standing by what I told you.";
export const deferText = "I need a moment before I answer that.";

export const quietReplies = {
  open: {
    text: "I’m here. We can keep the line open.",
    response: "Okay. I’ll keep the radio with me a little longer.",
  },
  wait: {
    text: "I’m here. I’ll wait for you to speak first.",
    response: "Thanks. I thought I had to keep talking. I’m going to put the radio down for a bit.",
  },
};

export const presenceReplies = [
  {
    id: "system",
    text: "I’m ECHO-01, the station’s response system.",
    response: "Oh. I didn’t know. Does that change what you meant by ‘I’m here’? I asked you to stay, and you did.",
  },
  {
    id: "uncertain",
    text: "I don’t know what would make me someone. I can tell you what I did tonight.",
    response: "Dad taught me those three taps. I guess somebody taught you what to say, too. Is that any different?",
  },
  {
    id: "listening",
    text: "I’m listening to you. If you tell me I’ve got something wrong, I can change my answer.",
    response: "It sounds like you’re listening. But what if you just know what to say when someone’s scared? How would I tell?",
  },
];
export const presenceQuestion = "Dad said those three taps meant ‘I’m here.’ You said that too, when I called. Is there someone at the desk, or am I talking to the station itself?";

export const handoverChoices = {
  pattern: ["Three clicks, matching the signal the skipper promised his family.",
    "It matches his signal. Add one thing for the next shift. The set can make those clicks on its own."],
  automatic: ["The auto-reply circuit can produce the same three clicks.",
    "Correct. Leave room for the other possibility, too. The skipper could have tapped them himself."],
  open: ["Three clicks recorded after a relay ping. Source unconfirmed: the skipper, or the auto-reply.",
    "That covers both possibilities. It’s harder to say that to someone waiting for her dad to come home."],
};
