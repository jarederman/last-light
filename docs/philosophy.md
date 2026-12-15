# Last Light — Public Philosophy Project

Weifeng Jiang · PHIL-UA 5 Minds & Machines

[Play the game](https://jarederman.github.io/last-light/player.html)

## Project statement

I designed *Last Light* around a question I had about the Turing test. If I ask someone to stay on the line and they do, how do I know whether they understood why I asked? I think keeping a promise gives me some reason to believe they understood. I might change my mind if I heard how they handled a slightly different request.

Mara trains the player for a night shift at a harbor radio station. In one practice call, a caller is pleased to be told to head for the west dock even though the inspection is still underway. Drawing on Turing’s idea of a learning machine, I made each choice count toward the next suggested reply. Matching Mara’s example or a caller’s preference counts triple. When Nell calls about her missing father, the player may recognize their own habit of giving definite answers in the draft “I think he’s safe.”

Just before Nell calls, the player learns that Mara’s replies were recordings and that they’ve been playing ECHO, the automated operator. I wanted players to remember how it felt to have Mara answer them. Now Nell has to decide whether anyone is listening to her.

In Searle’s Chinese Room, a person follows rules to answer questions in Chinese without understanding the language. Searle argues that running a program alone is insufficient for understanding. Copeland questions the inference from the person’s ignorance to the whole system’s ignorance. I wanted to try the reverse. The player may understand why Nell needs quiet and choose to wait until she speaks. Is that enough to say ECHO as a whole understands her?

In the optional epilogue, two stations promise to wait. Nell returns within a minute. Both are still there. The player can already see in their rules that one would interrupt after a minute and the other would wait until Nell spoke. The second rule works until Nell asks to hear search news even if she’s quiet. The station stays silent. The black box objection Copeland discusses asks what a test based on conversation alone leaves out. I let players look inside before either station makes a mistake because the difference in design already matters while both stations sound exactly alike to Nell.

## 中文摘要

设计《Last Light》时，我一直在想图灵测试引出的一个问题。如果我请一个人别挂电话，他也真的没挂，我怎么知道他是否明白我为什么这么说？我觉得，对方遵守约定，确实给了我们一些理由相信他听懂了。可要是我换个要求，他接下来的反应也可能让我重新考虑这个判断。

游戏开始时，玛拉带玩家在港口电台练习值夜班。有一通电话里，西码头还在检查，玩家就可以让来电者先过去排队。对方很满意，总算知道接下来该做什么了。我借用了图灵通过反馈教机器学习的想法。每次选择都会影响下一份草稿，符合玛拉示范或来电者偏好的回答会得到三倍的分数。等到内尔为了失联的父亲打来电话，电台可能已经从玩家的选择中学会了这样安慰她：“我觉得他应该没事。”

就在接到这通电话前，玩家发现玛拉的回答全是录音，而自己一直扮演着电台的自动应答系统 ECHO。我希望玩家想起刚才玛拉回答自己时的感受。现在，轮到内尔判断有没有人在听她说话了。

这里我借用了科普兰对塞尔中文房间的讨论。一个不懂中文的人也可以照着规则用中文回答问题。塞尔认为，单靠运行程序不足以产生理解。科普兰追问，从房间里那个人懂不懂中文，能否推断整个系统懂不懂中文？我想把这个推论反过来试一次。玩家也许明白内尔为什么想安静一会儿，于是决定等她先开口。那么，能说整个 ECHO 系统也理解她吗？

在可选的尾声里，两座电台都答应等内尔。她不到一分钟就回来了，两边都还在线。这时玩家就可以查看规则，发现一座电台等满一分钟就会出声，另一座会等到内尔先开口。后一条规则起初很管用。可当内尔说，即使自己没说话，有搜救消息也要告诉她时，第二座电台依旧沉默。科普兰讨论的黑箱反驳提醒我们，只凭对话来判断，会漏掉什么？我让玩家在两座电台都还没出错时就能查看规则，因为此时两者的设计差异已经很重要了，而内尔听到的却是一样的沉默。

## Design notes (optional appendix)

The statement above covers the main line. These notes give the fuller connection between the readings and what the player does. They are written for a reader who wants to check the details.

### 1. Learning from approval (Turing, §7)

- **Reading.** Turing proposes building a “child machine” and educating it. A punishment signal makes the events just before it unlikely to repeat, while a reward signal “increased the probability of repetition of the events which led up to it.” He describes learning as “a search for a form of behaviour which will satisfy the teacher (or some other criterion)”; the line comes from his discussion of random elements in learning. He adds that rewards and punishments “can at best be a part of the teaching process,” and that a teacher also needs “unemotional” channels of communication. He notes that a learning machine’s teacher “will often be very largely ignorant of quite what is going on inside.”
- **In the game.** On the first practice call, Mara’s example sets the standard. After that, each caller says what they wanted: company on the line, or a definite answer. Only the kind of reply the player picks is counted, three dots if it was what the caller wanted and one if not. Approval therefore amplifies the player’s own choices; it adds nothing to a reply the player never picked. The next draft shows which tendency it now favors and where that came from: a named caller, or only the player’s own earlier choices.
- **What the game dramatises.** Turing already warns that rewards and punishments are only part of teaching, and that a teacher needs “unemotional” channels too. The harbor log is such a channel, and ECHO’s counter ignores it. The supply-run caller wants a definite answer the log cannot support, and ECHO counts that preference like any other. The dark-marker call shows the cost: a confident reply sends a family toward an entrance nobody has cleared, and it still earns a dot. My own extension is the point that what satisfies a teacher may be false.
- **Which routes reach “he’s safe”.** If the player picks definite answers in practice, the draft for Nell becomes “That sounds like your dad’s signal. I think he’s safe.” A player who gives every caller what they wanted ties all three kinds at three dots; ties go to the most recent choice, the supply run’s definite answer, so the same draft appears. A careful player gets a careful draft. The game shows what ECHO learns, not that learning always goes wrong.
- **Lovelace.** Turing quotes Lady Lovelace: the Analytical Engine “has no pretensions to originate anything.” Part of his reply asks who can be certain that their own “original work” was not “the growth of the seed planted in him by teaching.” If the player tells Nell they do not know what would make them someone, she answers, “Dad taught me those three taps. I guess somebody taught you what to say, too. Is that any different?” Her question is related to Lovelace’s, not the same: Lovelace asks whether a machine can originate anything, and Nell asks whether a taught response can still be one’s own. Turing’s main replies are that machines often surprise him and, in §7, that a machine can learn; the “seed” remark is a smaller part of his answer. Nell’s version is the question the playtesters picked: whether a judgment learned from feedback is one’s own.
- **What the game adds.** Turing’s teacher cannot see inside the pupil. In the game the teacher can, because the player is shown the draft’s basis. The person who cannot see inside is Nell. The same learned reply looks different from each side of the line.

### 2. The interrogator and the black box (Turing §§1–2; Copeland, “Can a Machine Think?”)

- **Reading.** In the imitation game, an interrogator judges only from typed answers. The black box objection, which Copeland discusses as an objection to the Turing test, says outward behaviour is not a sufficient basis for judging that something thinks. His Superparry stores every short conversation in advance and could still pass. He suggests the test may need to be supplemented with a look at how the program works.
- **The Kestrel case.** The old case is a small relative of the objection, not the objection itself. The objection asks whether behaviour is enough to count as thinking; the Kestrel case asks which of two causes, one of them a person, produced a single signal. What they share is that the same output leaves open what lies behind it. The set-up is also close to Turing’s own: a person and a machine on one channel, with output that cannot be told apart. A skipper’s deliberate taps and an automatic reply circuit produce the same three clicks. The receiver manual is the look inside: it shows a mechanism that needs no one at the microphone. The bench test shows the mechanism working. The position of the Kestrel’s switch that night was never recorded. Even if it had been, it would settle less than it seems: with the switch off, the automatic mechanism is ruled out; with it on, the mechanism was available, but the skipper could still have tapped. So the player’s handover note has to say what the evidence can and cannot show. The old case settles nothing about understanding; it prepares the player for the idea that one output can come from different mechanisms.
- **In the game.** Nell cannot see how ECHO’s replies are produced; she judges by what it says and does, including whether it waits when she asks. The player can open the draft and see its basis. If the player answers Nell’s final question with “I’m ECHO-01, the station’s response system,” she asks whether “I’m here” means something else now. Copeland’s example of a friend who turns out to be made of chips stamped “Made in Taiwan” is relevant here, with care. For Copeland, learning what something is made of is not a reason to withdraw the attribution; finding a Superparry-style design inside would be. If the player stays, Nell brings up what ECHO did for her. “I asked you to stay, and you did.”
- **ELIZA and Mara.** Copeland shows how ELIZA and Parry answer by matching patterns and choosing from lists of ready-made sentences, and how a Bolt Beranek and Newman vice-president, at a terminal Daniel Bobrow had left running ELIZA, took it for a person because it “never occurred to him to test this assumption by asking some suitably searching questions.” The player meets the same problem before Nell does. Mara answers their handover note and practice replies as if she were listening. At the start the player can ask her one off-script question, “How long have you kept this station?” She answers, “Long nights, mostly,” the nearest line to the word “long.” Mara is cruder than ELIZA, whose rules also transform the user’s own words; she only picks a prepared line, closer to Parry’s stock replies. The reveal tells them she was a recorded guide, and the training program picked one of her prepared lines to match what they chose. Nell, later, does ask a searching question. Whether her question is enough is left to the player.

### 3. Two voices in the room (Copeland, “The Curious Case of the Chinese Room”)

- **Reading.** Copeland retells Searle’s argument with Joe Soap, who hand-works the program, and Miss Wong Soo Ling, the Chinese-speaking voice the program produces. Searle concludes from Joe’s lack of understanding that the system lacks it. Copeland calls this inference invalid: the premise may be true while saying nothing about the wider system. He is careful that this does not prove the system does understand.
- **Searle’s reply and Copeland’s answer.** Searle answers the systems reply by letting Joe memorise the rules and work them in his head, so that he is the whole system and still understands nothing. Copeland answers that the part-whole problem returns: Joe’s lack of understanding still says nothing about the program now running inside him.
- **In the game, the analogy is loose.** The game borrows the structure of two voices: the player, who reads every word and knows why the draft appeared, and ECHO, whose replies reach Nell. Nell’s last question asks which one she has been talking to. But unlike Joe, the player understands the language and chooses each reply. The player is closer to the figure in Boden’s “Escaping from the Chinese Room”: the man in the room is not a blank, since he understands the English instructions, and Boden argues that a program’s instructions have a minimal, procedural kind of meaning for the machine that runs them. The game does not settle which picture is right. It only blocks one inference in each direction: the player’s understanding alone cannot settle whether ECHO understands, just as Joe’s ignorance alone cannot settle whether the system lacks understanding.

### 4. A different request (Copeland on counterfactuals)

- **Reading.** Against Searle’s claim that a wall could be running Wordstar, Copeland argues that a device implements a program only if counterfactuals are true of it: what it *would have done* had the input been different. The same idea helps with conversation: two systems that say the same thing tonight can still differ in what they would say to a request nobody has made yet.
- **In the game.** On an optional page after the ending, two imagined stations both tell Nell “I’ll wait” and keep the line open. That call cannot tell them apart. The player then chooses what Nell asks next. If she asks them to wait until she speaks, Station A checks in after a minute and Station B holds the line. If she asks them to call her aunt after ten minutes, B waits ten minutes and says it cannot place outside calls. If she asks them to tell her when the search team mentions the Kestrel on the radio, “even if I’m not talking,” B stays silent: those words matched its rule for quiet. The player can open both stations and read their rules at any point, even on the first call, while both are still saying the same thing. New requests test output; the rules show design, the two sides of the black box objection as the course presented it.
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

Six people filled in a short playtest form; four finished the chapter. Asked which question stayed with them, all four chose “Is a judgment learned from feedback one’s own?” and two also chose “Does the same response mean the same understanding?” Asked what the game was asking, one wrote that we can hardly understand someone’s intentions from their outputs, and that ECHO was learning their way of speaking. Another read it as how to answer an anxious caller when the outcome is unknown, which is the story’s emotional frame more than its philosophical one. Earlier testers also said they did not see why the old case mattered and were unsure who ECHO and Mara were. The opening now ties the old case to Nell. The handover gives the player time to consider their role, the drafts and Mara’s recordings in turn.

## Readings

- Alan Turing (1950), “Computing Machinery and Intelligence,” §§1–2, §6 (Lady Lovelace’s objection) and §7.
- Jack Copeland, “Some Dazzling Exhibits,” “Can a Machine Think?” and “The Curious Case of the Chinese Room,” in *Artificial Intelligence: A Philosophical Introduction*.
- Margaret Boden, “Escaping from the Chinese Room.”
- Hubert Dreyfus, “From Micro-Worlds to Knowledge Representation.”
- Daniel Dennett, “Cognitive Wheels: The Frame Problem of AI” and “True Believers.”
- David Chalmers, “Could a Large Language Model Be Conscious?”
- Susan Schneider, “The Problem of AI Consciousness.”

