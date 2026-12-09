# Last Light — Public Philosophy Project

Weifeng Jiang · PHIL-UA 5 Minds & Machines

[Play the game](https://jarederman.github.io/last-light/player.html)

## Project statement

I designed *Last Light*, a narrative game set at a harbor radio station, to explore what gives us reason to think an automated system understands us. The player trains at the radio desk, then takes a call from Nell, whose father’s boat is missing.

The practice calls draw on Turing’s learning machine, which is taught like a child: rewarded behaviour becomes more likely. Every pick counts toward ECHO’s next draft, a pick matching what Mara or the caller wanted counts triple, and nothing is punished. One caller is pleased to be told to head for the west dock before inspection ends. Keep giving definite answers like this, and ECHO later drafts a reply telling Nell her father is safe. I wanted players to see their own habits come back as a suggestion before deciding whether to send it.

Then the game reveals the player has been playing ECHO, the station’s automated operator. In Searle’s Chinese Room, a person follows rules to give fitting answers in Chinese without understanding it, and Searle concludes that running a program is not enough for understanding. Copeland argues that the person’s lack of understanding does not settle whether the system as a whole understands. The game turns this around: the player understands Nell, but ECHO keeps only which kind of reply they picked, so the player’s understanding does not show ECHO has any.

If the player stays on the line, Nell asks for a minute of quiet, and they can promise to wait until she speaks. After the ending, an optional scene has Nell ask two imagined stations to wait, and both agree. Her next requests tell them apart: the rule that keeps Station B silent until she speaks also silences it when she asks to hear search news. Probing like this can catch a shallow rule. The black box objection Copeland discusses concerns a system that never slips, like Superparry with its stored replies: judging it by outputs alone leaves out how it works. I wanted players to notice that Nell could judge their waiting only from outside, as she would Station B’s.

## 中文摘要

我设计《Last Light》这款发生在港口无线电站的叙事游戏，是想探讨：什么能让我们有理由认为一个自动系统理解了我们。玩家先在无线电台前接受训练，然后接到内尔的电话，她父亲的渔船失踪了。

练习电话借用了图灵的学习机器：这种机器像孩子一样被教，受奖励的行为会更常出现。玩家每选一次，都会计入 ECHO 的下一份草稿；符合玛拉或来电者心意的回答记三倍，而且没有惩罚。一位来电者在检查结束前被告知直接去西码头，很满意。如果一直给这样明确的答复，ECHO 之后就会起草一句回复，告诉内尔她父亲没事。我希望玩家在决定要不要发出之前，先看到自己的习惯以建议的形式回到面前。

接着游戏揭晓：玩家一直扮演的是电台的自动值守系统 ECHO。在 Searle 的中文房间里，一个人照着规则给出恰当的中文回答，却并不懂中文；Searle 由此认为，运行程序不足以构成理解。Copeland 认为，这个人不懂，并不能决定整个系统懂不懂。游戏把这一点反过来：玩家懂内尔，但 ECHO 只记下了玩家选了哪一类回答，所以玩家的理解并不说明 ECHO 有任何理解。

如果玩家留在线上，内尔会请求安静一会儿，玩家可以承诺等她先开口。结局之后，一个可选场景让内尔请两个假想的电台等她，两个都答应了。她接下来的请求把它们区分开：让 B 站在她开口前保持安静的那条规则，也让它在她想听搜救消息时一声不吭。这样追问能揭穿浅层的规则。Copeland 讨论的黑箱反驳针对的是从不出错的系统，比如靠预存回复的 Superparry：只凭输出判断它，就漏掉了它是怎么运作的。我希望玩家注意到，内尔对他们的等待也只能从外部判断，就像她判断 B 站一样。

## Design notes (optional appendix)

The statement above covers the main line. These notes give the fuller connection between the readings and what the player does. They are written for a reader who wants to check the details.

### 1. Learning from approval (Turing, §7)

- **Reading.** Turing proposes building a “child machine” and educating it. A punishment signal makes the events just before it unlikely to repeat, while a reward signal “increased the probability of repetition of the events which led up to it.” He describes learning as “a search for a form of behaviour which will satisfy the teacher (or some other criterion)”; the line comes from his discussion of random elements in learning. He adds that rewards and punishments “can at best be a part of the teaching process,” and that a teacher also needs “unemotional” channels of communication. He notes that a learning machine’s teacher “will often be very largely ignorant of quite what is going on inside.”
- **In the game.** On the first practice call, Mara’s example sets the standard. After that, each caller says what they wanted: company on the line, or a definite answer. Only the kind of reply the player picks is counted, three dots if it was what the caller wanted and one if not. Approval therefore amplifies the player’s own choices; it adds nothing to a reply the player never picked. The next draft shows which tendency it now favors and where that came from: a named caller, or only the player’s own earlier choices.
- **What the game dramatises.** Turing already warns that rewards and punishments are only part of teaching, and that a teacher needs “unemotional” channels too. The harbor log is such a channel, and ECHO’s counter ignores it. The supply-run caller wants a definite answer the log cannot support, and ECHO counts that preference like any other. The red-light call shows the cost: a confident reply sends a family toward an entrance nobody has cleared, and it still earns a dot. My own extension is the point that what satisfies a teacher may be false.
- **Which routes reach “he’s safe”.** If the player picks definite answers in practice, the draft for Nell becomes “Three clicks sounds like your dad. I think he’s safe.” A player who gives every caller what they wanted ties all three kinds at three dots; ties go to the most recent choice, the supply run’s definite answer, so the same draft appears. A careful player gets a careful draft. The game shows what ECHO learns, not that learning always goes wrong.
- **Lovelace.** Turing quotes Lady Lovelace: the Analytical Engine “has no pretensions to originate anything.” Part of his reply asks who can be certain that their own “original work” was not “the growth of the seed planted in him by teaching.” If the player tells Nell they do not know what would make them someone, she answers, “Dad taught me those three taps. Somebody taught you all this too, I guess. Is that the same thing?” Her question is related to Lovelace’s, not the same: Lovelace asks whether a machine can originate anything, and Nell asks whether a taught response can still be one’s own. Turing’s main replies are that machines often surprise him and, in §7, that a machine can learn; the “seed” remark is a smaller part of his answer. Nell’s version is the question the playtesters picked: whether a judgment learned from feedback is one’s own.
- **What the game adds.** Turing’s teacher cannot see inside the pupil. In the game the teacher can, because the player is shown the draft’s basis. The person who cannot see inside is Nell. The same learned reply looks different from each side of the line.

### 2. The interrogator and the black box (Turing §§1–2; Copeland, “Can a Machine Think?”)

- **Reading.** In the imitation game, an interrogator judges only from typed answers. The black box objection, which Copeland discusses as an objection to the Turing test, says outward behaviour is not a sufficient basis for judging that something thinks. His Superparry stores every short conversation in advance and could still pass. He suggests the test may need to be supplemented with a look at how the program works.
- **The Kestrel case.** The old case is a small relative of the objection, not the objection itself. The objection asks whether behaviour is enough to count as thinking; the Kestrel case asks which of two causes, one of them a person, produced a single signal. What they share is that the same output leaves open what lies behind it. The set-up is also close to Turing’s own: a person and a machine on one channel, with output that cannot be told apart. A skipper’s deliberate taps and an automatic reply circuit produce the same three clicks. The receiver manual is the look inside: it shows a mechanism that needs no one at the microphone. The bench test shows the mechanism working. The position of the Kestrel’s switch that night was never recorded. Even if it had been, it would settle less than it seems: with the switch off, the automatic mechanism is ruled out; with it on, the mechanism was available, but the skipper could still have tapped. So the player’s handover note has to say what the evidence can and cannot show. The old case settles nothing about understanding; it prepares the player for the idea that one output can come from different mechanisms.
- **In the game.** Nell cannot see how ECHO’s replies are produced; she judges by what it says and does, including whether it waits when she asks. The player can open the draft and see its basis. If the player answers Nell’s final question with “I’m ECHO-01, the station’s response system,” she asks whether “I’m here” means something else now. Copeland’s example of a friend who turns out to be made of chips stamped “Made in Taiwan” is relevant here, with care. For Copeland, learning what something is made of is not a reason to withdraw the attribution; finding a Superparry-style design inside would be. Nell’s next words, “You still heard me when I asked you to stay,” are closer to Copeland’s view than to a sense of betrayal.
- **ELIZA and Mara.** Copeland shows how ELIZA and Parry answer by matching patterns and choosing from lists of ready-made sentences, and how a Bolt Beranek and Newman vice-president, at a terminal Daniel Bobrow had left running ELIZA, took it for a person because it “never occurred to him to test this assumption by asking some suitably searching questions.” The player meets the same problem before Nell does. Mara answers their handover note and practice replies as if she were listening. At the start the player can ask her one off-script question, “How long have you kept this station?” She answers, “Long nights, mostly,” the nearest line to the word “long.” Mara is cruder than ELIZA, whose rules also transform the user’s own words; she only picks a prepared line, closer to Parry’s stock replies. The reveal tells them she was a recorded guide, and the training program picked one of her prepared lines to match what they chose. Nell, later, does ask a searching question. Whether her question is enough is left to the player.

### 3. Two voices in the room (Copeland, “The Curious Case of the Chinese Room”)

- **Reading.** Copeland retells Searle’s argument with Joe Soap, who hand-works the program, and Miss Wong Soo Ling, the Chinese-speaking voice the program produces. Searle concludes from Joe’s lack of understanding that the system lacks it. Copeland calls this inference invalid: the premise may be true while saying nothing about the wider system. He is careful that this does not prove the system does understand.
- **Searle’s reply and Copeland’s answer.** Searle answers the systems reply by letting Joe memorise the rules and work them in his head, so that he is the whole system and still understands nothing. Copeland answers that the part-whole problem returns: Joe’s lack of understanding still says nothing about the program now running inside him.
- **In the game, the analogy is loose.** The game borrows the structure of two voices: the player, who reads every word and knows why the draft appeared, and ECHO, whose replies reach Nell. Nell’s last question asks which one she has been talking to. But unlike Joe, the player understands the language and chooses each reply. The player is closer to the figure in Boden’s “Escaping from the Chinese Room”: the man in the room is not a blank, since he understands the English instructions, and Boden argues that a program’s instructions have a minimal, procedural kind of meaning for the machine that runs them. The game does not settle which picture is right. It only blocks one inference in each direction: the player’s understanding is not evidence that ECHO understands, just as Joe’s lack of it is not evidence that the system lacks it.

### 4. A different request (Copeland on counterfactuals)

- **Reading.** Against Searle’s claim that a wall could be running Wordstar, Copeland argues that a device implements a program only if counterfactuals are true of it: what it *would have done* had the input been different. The same idea helps with conversation: two systems that say the same thing tonight can still differ in what they would say to a request nobody has made yet.
- **In the game.** On an optional page after the ending, two imagined stations both tell Nell “I’ll wait” and keep the line open. That call cannot tell them apart. The player then chooses what Nell asks next. If she asks them to wait until she speaks, Station A checks in after a minute and Station B holds the line. If she asks them to call her aunt after ten minutes, B waits ten minutes and says it cannot place outside calls. If she asks them to tell her when the search team mentions the Kestrel on the radio, “even if I’m not talking,” B stays silent: those words matched its rule for quiet. The player can then open both stations and read their rules.
- **Why B fails.** B does not lack a rule. A rule fires on the wrong words: “even if I’m not talking” matches its rule for quiet. That is ELIZA-style keyword matching. Dreyfus’s point in “From Micro-Worlds to Knowledge Representation” fits it: what is relevant in a situation depends on background understanding, and rules for applying rules threaten a regress. Dennett’s frame problem in “Cognitive Wheels” is a cousin rather than the same problem; it concerns how a system acting in the world decides which consequences of its actions are relevant.
- **What stays open.** Station B’s good answers came from rules too, and the search-team request shows a fixed routine where Nell needed judgment. That does not settle the question. The scene asks what further request, or what look inside, would show it.

### 5. Deciding what to call it (Copeland, “Decision time”)

- **Reading.** Copeland argues that whether an artefact thinks is partly a decision about extending a concept to a new kind of case, made by considering what we use the concept for.
- **In the game.** If ECHO stays on the line and tells Nell what it is, the epilogue includes her asking, “ECHO? …If I call tomorrow, can I ask for you?” She has not settled whether ECHO understands her. She has decided how she will treat it for now.
- **Dennett.** The intentional stance in “True Believers” asks for more than willingness to keep talking: treating a system as having beliefs and goals has to help predict what it will do, and for Dennett being reliably predictable that way is all there is to being a believer. The game has one such moment. After ECHO waits when Nell asks it to, she can expect it to keep her request in mind. Her wish to call again is not that step by itself, and that line appears only on some routes, so the connection is suggestive rather than shown.

### 6. Limits

- ECHO is fictional and player-controlled. Its suggestions come from a small scoring rule, and every reply is chosen by a person. The game is a thought experiment about attributing understanding. It is not evidence about what real machines can do.
- The game mostly asks about understanding, but some of its words reach further. Nell asks whether “someone” is at the station, and one answer begins “I don’t know what would make me someone.” Nell does not separate understanding from consciousness, and the game leaves her question mixed. Chalmers and Schneider would add a caution: a system trained on human words saying “I’m here” or “I heard you” is weak evidence that anyone is there, because it learned such words from people.
- The game does not award a correct answer. Players who conclude that ECHO only follows rules, and players who conclude it understood Nell, are both asked what evidence would change their minds.

### 7. What players took from it

Six people filled in a short playtest form; four finished the chapter. Asked which question stayed with them, all four chose “Is a judgment learned from feedback one’s own?” and two also chose “Does the same response mean the same understanding?” Asked what the game was asking, one wrote that we can hardly understand someone’s intentions from their outputs, and that ECHO was learning their way of speaking. Another read it as how to answer an anxious caller when the outcome is unknown, which is the story’s emotional frame more than its philosophical one. Earlier testers also said they did not see why the old case mattered and were unsure who ECHO and Mara were. The opening now ties the old case to Nell, and the reveal explains ECHO and Mara in two steps.

## Readings

- Alan Turing (1950), “Computing Machinery and Intelligence,” §§1–2, §6 (Lady Lovelace’s objection) and §7.
- Jack Copeland, “Some Dazzling Exhibits,” “Can a Machine Think?” and “The Curious Case of the Chinese Room,” in *Artificial Intelligence: A Philosophical Introduction*.
- Margaret Boden, “Escaping from the Chinese Room.”
- Hubert Dreyfus, “From Micro-Worlds to Knowledge Representation.”
- Daniel Dennett, “Cognitive Wheels: The Frame Problem of AI” and “True Believers.”
- David Chalmers, “Could a Large Language Model Be Conscious?”
- Susan Schneider, “The Problem of AI Consciousness.”

