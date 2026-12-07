# Last Light — Public Philosophy Project

Weifeng Jiang · PHIL-UA 5 Minds & Machines

[Play the game](https://jarederman.github.io/last-light/player.html)

## Project statement

In *Last Light*, the player takes a night shift at a harbor radio station and later learns they have been playing ECHO, the station’s automated operator. Turing’s learning machine is taught with rewards, so learning becomes “a search for a form of behaviour which will satisfy the teacher.” ECHO’s teachers are practice callers, and what satisfies them is not always true. One caller prefers a definite answer before the harbor confirms anything. That approval can later make ECHO suggest telling Nell that her missing father is safe.

Nell, like Turing’s interrogator, only has ECHO’s replies. Copeland’s black box objection holds that outward behaviour cannot settle whether something thinks, so he adds a “design criterion” that checks how the program works. The player has that inside view, since each draft shows the practice reply behind it. They have also been on Nell’s side: Mara, the guide who seemed to answer them, was picking prepared lines, much as ELIZA did.

Copeland’s Chinese Room has two voices, Joe and the system answering in Chinese, and Joe not understanding does not show the system doesn’t. The player and ECHO are two voices as well. In an optional last call, two stations answer Nell the same way until she changes her request. For Copeland, what program a machine runs shows in what it would have done with different input. Opening the stations shows the better one follows more rules and still fails a request no rule anticipated.

In six playtests, all four players who finished named “Is a judgment learned from feedback one’s own?” as the question that stayed with them. One wrote that the game asks whether we can really understand someone’s intentions from outputs alone. I wanted players to leave with that question and a sense of what evidence would change their answer.

## 中文摘要

《Last Light》是一款面向公众的双语叙事游戏。玩家接下港口信号站的夜班，后来发现自己一直在扮演应答系统 ECHO。练习里的选择和来电者的赞许，会影响 ECHO 在内尔真的打来时给出的建议草稿。图灵在“学习机器”一节里说，奖励会让导致它的行为更可能重复；在游戏里，让来电者满意的回答不一定是真的。

内尔处在图灵测试里提问者的位置，只听得到回答。玩家其实先经历过一次：一路上好像在回应自己的玛拉，原来只是训练程序按玩家的选择，挑出事先录好的台词，和 ELIZA 的做法相似。Copeland 的“黑箱反驳”认为，只看外在表现不足以判断一个东西是否在思考，所以要再看程序如何运作。玩家能看到草稿的依据，内尔看不到。Copeland 转述的中文房间里有两个声音：照规则操作的 Joe，和用中文回答的系统。Joe 不懂，推不出系统不懂；同样，玩家懂，也推不出 ECHO 懂。

结束后的可选来电里，两个信号站对同一个请求给出同样的回答。玩家替内尔换新的请求，才看出它们的差别，再打开两边的规则来看。这呼应 Copeland 的反事实论证和“高度适应”的标准：表现更好的那个，也只是规则更多，碰到没人预料过的请求仍会露馅。哪种证据能让你改变判断，留给玩家自己想。

六位试玩者里，四位玩完了这一章。被问到“哪个问题最留在脑子里”时，四位都选了“从反馈中学来的判断，算不算自己的判断？”。其中一位写道，游戏在问“我们难以通过输出的结果真正理解对方的意图”。

## Design notes (optional appendix)

The statement above covers the main line. These notes give the fuller connection between the readings and what the player does. They are written for a reader who wants to check the details.

### 1. Learning from approval (Turing, §7)

- **Reading.** Turing proposes building a “child machine” and educating it. A punishment signal makes the events just before it unlikely to repeat, while a reward signal “increased the probability of repetition of the events which led up to it.” He describes learning as “a search for a form of behaviour which will satisfy the teacher (or some other criterion).” He also notes that a learning machine’s teacher “will often be very largely ignorant of quite what is going on inside.”
- **In the game.** Each practice caller rates ECHO’s reply by what comforted them. Approval raises the score of that kind of reply, and choosing a reply at all makes it a little more likely, so habit counts too. The next draft shows which tendency it now favors and where that came from: a named caller’s approval, or only the player’s own earlier choice.
- **What the game adds.** Turing’s teacher cannot see inside the pupil. In the game the teacher can, because the player is shown the draft’s basis. The person who cannot see inside is Nell. The same learned reply looks different from each side of the line.

### 2. The interrogator and the black box (Turing §§1–2; Copeland, “Can a Machine Think?”)

- **Reading.** In the imitation game, an interrogator judges only from typed answers. Copeland’s black box objection says outward behaviour is not a sufficient basis for judging that something thinks. His Superparry stores every short conversation in advance and could still pass. He suggests strengthening the test with a look at how the program works, and with open-ended tasks the programmer could not prepare for.
- **In the game.** Nell can only judge ECHO by what it says and does. The player can open the draft and see its basis. If the player answers Nell’s final question with “I’m ECHO-01, the station’s response system,” she asks whether “I’m here” means something else now. This mirrors Copeland’s example of a friend who turns out to be made of chips stamped “Made in Taiwan”: the same easy conversation no longer feels like enough, once you learn what produced it.
- **ELIZA and Mara.** Copeland shows how ELIZA and Parry answer by matching patterns and choosing from lists of ready-made sentences, and how Weizenbaum’s executive took ELIZA for a person because it “never occurred to him to test this assumption by asking some suitably searching questions.” The player meets the same problem before Nell does. Mara answers their handover note and practice replies as if she were listening. The reveal tells them she was a recorded guide, and the training program picked one of her prepared lines to match what they chose. Nell, later, does ask a searching question. Whether her question is enough is left to the player.

### 3. Two voices in the room (Copeland, “The Curious Case of the Chinese Room”)

- **Reading.** Copeland retells Searle’s argument with Joe Soap, who hand-works the program, and Miss Wong Soo Ling, the Chinese-speaking voice the program produces. Searle concludes from Joe’s lack of understanding that the system lacks it. Copeland calls this inference invalid: the premise may be true while saying nothing about the wider system. He is careful that this does not prove the system does understand.
- **In the game.** There are two voices as well: the player, who reads every word and knows why the draft appeared, and ECHO, whose replies reach Nell. Nell’s last question asks which voice she has been talking to. Unlike Joe, the player understands the language. That difference matters, and the game does not hide it. The player’s understanding is not evidence that ECHO understands, just as Joe’s lack of it is not evidence that the system lacks it.

### 4. A different request (Copeland on counterfactuals and adaptability)

- **Reading.** Against Searle’s claim that a wall could be running Wordstar, Copeland argues that a device implements a program only if counterfactuals are true of it: what it *would have done* had the input been different. In “Can a Machine Think?” he suggests making the Turing Test open-ended, with tasks the programmer could not prepare for, and ties thinking to being “massively adaptable”: able to “revise beliefs in the light of experience” and “make reasonable decisions on the basis of imperfect information,” unlike the digger wasp that repeats its fixed routine forty times.
- **In the game.** In the optional last call, two imagined stations both tell Nell “I’ll wait” and keep the line open. That call cannot tell them apart. The player then chooses what Nell asks next. If she asks them to wait until she speaks, Station A checks in after a minute and Station B holds the line. If she asks them to call her aunt after ten minutes, B waits ten minutes and says it cannot place outside calls. If she asks them to tell her when the search team mentions the Kestrel on the radio, “even if I’m not talking,” B stays silent: those words matched its rule for quiet. The player can then open both stations and read their rules.
- **What stays open.** Station B’s good answers came from rules too, and the search-team request shows a fixed routine where Nell needed judgment. That does not settle the question. Copeland himself thinks a program could one day be adaptable enough to count as thinking. The scene asks what further request, or what look inside, would show it.

### 5. Deciding what to call it (Copeland, “Decision time”)

- **Reading.** Copeland argues that whether an artefact thinks is partly a decision about extending a concept to a new kind of case, made by considering what we use the concept for.
- **In the game.** If ECHO stays on the line and tells Nell what it is, the epilogue ends with her asking, “ECHO? …If I call tomorrow, can I ask for you?” She has not settled whether ECHO understands her. She has decided how she will treat it for now.

### 6. Limits

- ECHO is fictional and player-controlled. Its suggestions come from a small scoring rule, and every reply is chosen by a person. The game is a thought experiment about attributing understanding. It is not evidence about what real machines can do.
- The game separates understanding from consciousness, as Copeland does in §3.1. Nell’s question is about who is listening, not about what it feels like to be ECHO.
- The game does not award a correct answer. Players who conclude that ECHO only follows rules, and players who conclude it understood Nell, are both asked what evidence would change their minds.

### 7. What players took from it

Six people filled in a short playtest form; four finished the chapter. Asked which question stayed with them, all four chose “Is a judgment learned from feedback one’s own?” and two also chose “Does the same response mean the same understanding?” Asked what the game was asking, one wrote that we can hardly understand someone’s intentions from their outputs, and that ECHO was learning their way of speaking. Another read it as how to answer an anxious caller when the outcome is unknown, which is the story’s emotional frame more than its philosophical one. Earlier testers also said they did not see why the old case mattered and were unsure who ECHO and Mara were. The opening now ties the old case to Nell, and the reveal explains ECHO and Mara in two steps.

## Readings

- Alan Turing (1950), “Computing Machinery and Intelligence,” §§1–2 and §7.
- Jack Copeland, “Some Dazzling Exhibits,” “Can a Machine Think?” and “The Curious Case of the Chinese Room,” in *Artificial Intelligence: A Philosophical Introduction*.

