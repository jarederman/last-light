# Last Light — Public Philosophy Project

Weifeng Jiang · PHIL-UA 5 Minds & Machines

[Play the game](https://jarederman.github.io/last-light/player.html)

## Project statement

I made *Last Light* so players would feel how hard it is to tell, from a reply alone, whether anyone is listening. The game spans one night at a harbor radio station, and each part comes at that question from a new side.

It opens on an old mystery. Eighteen months ago, three clicks came over a missing fishing boat’s radio, and the skipper’s daughter, Nell, heard her father tapping “I’m here.” At a test bench, the player finds the same model of radio clicking three times by itself, no one at the microphone. This is the black box objection Copeland discusses: the same behaviour can come from a mind or from a mechanism, so behaviour alone cannot say which.

Next, Mara, the station keeper, coaches the player through practice calls whose replies train ECHO, the station’s draft system. Turing imagined educating a machine like a child, rewarding what should be repeated. Here the reward is a caller’s satisfaction, not the truth: a caller who wants to hear that a dock is clear before anyone has checked can teach ECHO to later tell Nell her father is safe.

Before Nell calls, the game reveals that Mara was a recording whose lines were matched to the player’s choices, ELIZA-style, and that the player has been ECHO all along. Turing’s test asks a judge to decide from conversation alone; Nell becomes that judge. When she asks, “When you say ‘I’m here,’ who am I talking to?”, the player knows they understood her. Searle’s room holds a man who understands nothing; this room holds someone who understands everything. As Copeland argues against Searle, neither fact settles what the whole system understands.

After the ending, two imagined stations answer Nell identically until she asks something new, and only then do their different rules show.

## 中文摘要

我做《Last Light》，是想让玩家亲身感受到：单凭一句回答，很难判断对面有没有人在听。游戏发生在港口无线电站的一个夜晚，每个部分都从不同角度碰触这个问题。

游戏从一桩旧案开始。十八个月前，一艘失踪渔船的无线电里传来三声咔哒，船长的女儿内尔听出那是父亲在敲“我在”。可在实验台上，玩家发现同型号的无线电没人碰麦克风，也会自己响三声。这就是 Copeland 讨论的黑箱反驳：同样的行为，可能来自心智，也可能来自机械，光看行为分不出是哪一种。

接着，站长玛拉带玩家接练习电话，玩家选的回答会训练站里的草稿系统 ECHO。图灵设想像教孩子一样教机器，奖励应当重复的行为；而在这里，奖励的是来电者满不满意，不是真假。一位在没人确认前就想听到“码头通了”的来电者，可能让 ECHO 后来对内尔说她父亲没事。

内尔来电之前，游戏揭晓：玛拉只是录音，台词按玩家的选择匹配，和 ELIZA 一样；而玩家自己一直就是 ECHO。图灵测试让评判者只凭对话下判断，现在内尔成了那个评判者。当她问“你说‘我在’的时候，我是在跟谁说话？”，玩家知道自己听懂了她。Searle 的房间里坐着一个什么都不懂的人；这个房间里坐着一个什么都懂的人。正如 Copeland 反驳 Searle 时指出的，这两件事都不能决定整个系统是否理解。

结局之后，两个假想的信号站对内尔的回答一模一样，直到她提出新的请求，它们不同的规则才显露出来。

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

- **Reading.** In the imitation game, an interrogator judges only from typed answers. The black box objection, which Copeland discusses as an objection to the Turing test, says outward behaviour is not a sufficient basis for judging that something thinks. His Superparry stores every short conversation in advance and could still pass. He suggests strengthening the test with a look at how the program works, and with open-ended tasks the programmer could not prepare for.
- **The Kestrel case.** The old case is a small relative of the objection, not the objection itself. The objection asks whether behaviour is enough to count as thinking; the Kestrel case asks which of two causes, one of them a person, produced a single signal. What they share is that the same output leaves open what lies behind it. The set-up is also close to Turing’s own: a person and a machine on one channel, with output that cannot be told apart. A skipper’s deliberate taps and an automatic reply circuit produce the same three clicks. The receiver manual is the look inside: it shows a mechanism that needs no one at the microphone. The bench test shows the mechanism working. The position of the Kestrel’s switch that night was never recorded. Even if it had been, it would settle less than it seems: with the switch off, the automatic mechanism is ruled out; with it on, the mechanism was available, but the skipper could still have tapped. So the player’s handover note has to say what the evidence can and cannot show. The old case settles nothing about understanding; it prepares the player for the idea that one output can come from different mechanisms.
- **In the game.** Nell cannot see how ECHO’s replies are produced; she judges by what it says and does, including whether it waits when she asks. The player can open the draft and see its basis. If the player answers Nell’s final question with “I’m ECHO-01, the station’s response system,” she asks whether “I’m here” means something else now. Copeland’s example of a friend who turns out to be made of chips stamped “Made in Taiwan” is relevant here, with care. For Copeland, learning what something is made of is not a reason to withdraw the attribution; finding a Superparry-style design inside would be. Nell’s next words, “You still heard me when I asked you to stay,” are closer to Copeland’s view than to a sense of betrayal.
- **ELIZA and Mara.** Copeland shows how ELIZA and Parry answer by matching patterns and choosing from lists of ready-made sentences, and how a Bolt Beranek and Newman vice-president, at a terminal Daniel Bobrow had left running ELIZA, took it for a person because it “never occurred to him to test this assumption by asking some suitably searching questions.” The player meets the same problem before Nell does. Mara answers their handover note and practice replies as if she were listening. At the start the player can ask her one off-script question, “How long have you kept this station?” She answers, “Long nights, mostly,” the nearest line to the word “long.” Mara is cruder than ELIZA, whose rules also transform the user’s own words; she only picks a prepared line, closer to Parry’s stock replies. The reveal tells them she was a recorded guide, and the training program picked one of her prepared lines to match what they chose. Nell, later, does ask a searching question. Whether her question is enough is left to the player.

### 3. Two voices in the room (Copeland, “The Curious Case of the Chinese Room”)

- **Reading.** Copeland retells Searle’s argument with Joe Soap, who hand-works the program, and Miss Wong Soo Ling, the Chinese-speaking voice the program produces. Searle concludes from Joe’s lack of understanding that the system lacks it. Copeland calls this inference invalid: the premise may be true while saying nothing about the wider system. He is careful that this does not prove the system does understand.
- **Searle’s reply and Copeland’s answer.** Searle answers the systems reply by letting Joe memorise the rules and work them in his head, so that he is the whole system and still understands nothing. Copeland answers that the part-whole problem returns: Joe’s lack of understanding still says nothing about the program now running inside him.
- **In the game, the analogy is loose.** The game borrows the structure of two voices: the player, who reads every word and knows why the draft appeared, and ECHO, whose replies reach Nell. Nell’s last question asks which one she has been talking to. But unlike Joe, the player understands the language and chooses each reply. The player is closer to the figure in Boden’s “Escaping from the Chinese Room”: the man in the room is not a blank, since he understands the English instructions, and Boden argues that a program’s instructions have a minimal, procedural kind of meaning for the machine that runs them. The game does not settle which picture is right. It only blocks one inference in each direction: the player’s understanding is not evidence that ECHO understands, just as Joe’s lack of it is not evidence that the system lacks it.

### 4. A different request (Copeland on counterfactuals and adaptability)

- **Reading.** Against Searle’s claim that a wall could be running Wordstar, Copeland argues that a device implements a program only if counterfactuals are true of it: what it *would have done* had the input been different. In “Can a Machine Think?” he suggests making the Turing Test open-ended, with tasks the programmer could not prepare for, and ties thinking to being “massively adaptable”: able to “revise beliefs in the light of experience” and “make reasonable decisions on the basis of imperfect information,” unlike the digger wasp that repeats its fixed routine forty times.
- **In the game.** On an optional page after the ending, two imagined stations both tell Nell “I’ll wait” and keep the line open. That call cannot tell them apart. The player then chooses what Nell asks next. If she asks them to wait until she speaks, Station A checks in after a minute and Station B holds the line. If she asks them to call her aunt after ten minutes, B waits ten minutes and says it cannot place outside calls. If she asks them to tell her when the search team mentions the Kestrel on the radio, “even if I’m not talking,” B stays silent: those words matched its rule for quiet. The player can then open both stations and read their rules.
- **Why B fails.** B does not lack a rule. A rule fires on the wrong words: “even if I’m not talking” matches its rule for quiet. That is ELIZA-style keyword matching. Dreyfus’s point in “From Micro-Worlds to Knowledge Representation” fits it: what is relevant in a situation depends on background understanding, and rules for applying rules threaten a regress. Dennett’s frame problem in “Cognitive Wheels” is a cousin rather than the same problem; it concerns how a system acting in the world decides which consequences of its actions are relevant.
- **What stays open.** Station B’s good answers came from rules too, and the search-team request shows a fixed routine where Nell needed judgment. That does not settle the question. Copeland himself thinks a program could one day be adaptable enough to count as thinking. The scene asks what further request, or what look inside, would show it.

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

