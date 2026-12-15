# Last Light — Public Philosophy Project

Weifeng Jiang · PHIL-UA 5 Minds & Machines

[Play the game](https://jarederman.github.io/last-light/player.html)

## Project statement

I designed *Last Light* around a question I often ask myself when talking to AI. When a reply makes me feel understood, what have I learned about the system that gave it?

I wanted players to judge for themselves whether someone was listening. At a harbor radio station, they review a recording of three clicks from a fishing boat and leave a note for the next shift. Mara, their instructor, can point out something they overlooked. By the time they discover that she recorded a response to each possible note in advance, they may already have taken her advice.

During three practice calls, players train ECHO, the station’s automated operator. I borrowed Turing’s idea of teaching a machine through rewards. A reply that matches Mara’s example or a caller’s preference counts three times as much toward ECHO’s next suggestion. One caller likes being told to line up at the west dock even though the inspection is still underway. I wanted players to feel the appeal of giving an answer they have little reason to trust.

In early playtests, one friend noticed ECHO picking up their way of speaking. Another felt the callers’ reactions helped them give better answers. I was glad they noticed both sides of the learning process. Before taking over the night shift, players now get a second chance to answer the first caller, who asked about a late ferry. The ferry log hasn’t changed.

At handover, players discover they’ve been playing ECHO and see which answer the scoring rule selects for the ferry call. If I credit myself with learning from the callers, what would justify describing ECHO’s learning differently?

Then Nell calls about her missing father, the skipper from the recording. I borrowed the interrogator’s limited perspective from the Turing test. A bonus at the dock can put “I think he’s safe” in ECHO’s draft. Nell hears only the reply the player sends. Now it’s her turn to wonder who’s listening.

Nell’s father promised to tap three times if he could hear her but couldn’t speak. Tonight she’s heard those clicks again. When Nell tests the line, the station automatically makes the same sound. She asks the player to use it to mean “I’m here.” The player can deliberately leave the circuit on. I think the second set of clicks can carry a message from the player even though the circuit does exactly what it did before. Does that give Nell reason to think the station understood her?

In Searle’s Chinese Room, a person can follow rules for answering questions in Chinese without understanding the language. Searle argues that running a program alone is insufficient for understanding. Copeland asks whether the person’s ignorance establishes that the whole room lacks understanding. My game turns the inference around. The player understands Nell’s request. How far does that understanding extend?

I’d hesitate to credit the circuit alone. But if I leave the player out of ECHO, I’ve left out the part that recognized why those sounds mattered to Nell. I want players to consider what they include when they say a system understands them.

## 中文说明

我设计《Last Light》时，想到一个自己和 AI 聊天时常有的疑问。当一句回答让我觉得自己被理解了，我究竟从中了解了多少关于这个系统的事？

我希望玩家先自己判断，对方有没有在听。夜班开始时，玩家在港口电台复查一段从渔船传来的录音，里面有三声短响。玩家给下一班留了张纸条，负责带班的玛拉可能会指出他们疏忽的地方。等到玩家发现，每一种写法都有一段预先录好的答复时，他们或许已经听从玛拉的建议改过纸条了。

接下来的三通练习电话里，玩家也在训练电台的自动接线员 ECHO。我借用了图灵通过奖励教机器学习的想法。符合玛拉的示范或来电者偏好的回答，在计算下一份建议时占三倍的分量。西码头的检查还没结束，来电者却很喜欢让他先去排队的答复。我希望玩家亲自感受到，说一句自己没多少把握的话，为什么会这么有吸引力。

在早期试玩中，一位朋友注意到 ECHO 在学自己说话。另一位觉得，来电者的反应让自己学会了怎样回答得更好。让我高兴的是，他们各自注意到了学习过程的一面。现在，接班前玩家有机会重新回答第一通询问渡轮晚点的电话。日志里的信息一点也没变。

交接时，玩家发现自己一直扮演着 ECHO，也能看到计分规则会为这通电话选出哪句回答。如果我认为自己从来电者的反馈中学到了东西，那我有什么理由用不同的方式描述 ECHO 的学习？

这时内尔打来电话。录音里那条船的船长是她的父亲，他失联了。我借用了图灵测试中提问者受限的视角。西码头那次加分，可能让 ECHO 在草稿里写下“我觉得他没事”。内尔只能听到玩家最后发出的答复。现在，轮到她猜测谁在听了。

父亲曾答应内尔，如果能听见她却说不了话，就敲三下。今晚她又听到了那三声。内尔测试线路时，电台自动发出了同样的声音。她请玩家也用三声表示“我在”。玩家可以特意让自动应答保持开启。我觉得即使电路做的事和第一次完全相同，第二次的三声依然可以传达玩家的心意。这能给内尔多少理由相信电台听懂了她？

在塞尔的中文房间里，一个人可以按照规则回答中文问题，却完全不懂中文。塞尔认为，单凭运行程序还不足以产生理解。科普兰质疑的是，从这个人不懂中文，能否推出整个系统也不懂。我在游戏里把这个推论倒了过来。玩家听懂了内尔的请求。这份理解可以延伸到哪里？

我很难把这份理解归给电路本身。可如果把玩家排除在 ECHO 之外，我恰好就排除了明白那三声对内尔意味着什么的那一部分。我希望玩家想想，当我们说一个系统理解了自己，我们把什么算进了这个系统？

## Design notes for the instructor

### How the draft gets there

In §7 of “Computing Machinery and Intelligence,” Turing imagines educating a child machine. Reward can make the behavior that led to it more likely to recur. He also explains why reward and punishment alone would be a very limited way of teaching. I used a small counting rule so that players can trace a suggestion back to a choice they remember making.

Here is one way for ECHO to suggest that Nell’s father is safe.

| Practice call | What the player chooses | What ECHO records |
| --- | --- | --- |
| The late ferry | Give no arrival time because the log has none. This matches Mara’s example. | Caution +3 |
| The dark marker | Stay on the line with the family. They wanted company. | Warmth +3 |
| The supply run | Tell the caller to line up for the west dock. The caller wanted a definite instruction. | Confidence +3 |

All three styles have three points. ECHO breaks the tie in favor of the player’s most recent choice, so the west dock call determines the suggestion. The check on the dock is still pending, and none of the three callers has information about Nell’s father. Players can check the source of the draft, reject it, or send it and reconsider when Nell asks what they know. A different training history can favor caution or company. Sending the recording to the search team is a separate decision.

The ferry replay leaves those scores untouched. Players can also run the same choices through the rule with every choice worth one point. In the example above, all three styles still tie. To see the suggestion change, predict that the ferry will arrive soon, offer to stay with the family at the dark marker, then say the dock inspection is still underway. Company wins with the bonus. Without it, the last choice breaks the tie in favor of caution. This comparison isolates the effect of the bonus on the draft. It cannot tell us why a player kept or changed an answer.

### What each person can hear

Nell’s father had promised to tap three times if he could hear his family but couldn’t speak. On the test bench, a spare receiver makes the same sound with its microphone unplugged. The player can establish that an automatic reply was possible. The test leaves open what actually happened on the boat. Later, players can tap out an answer to Nell themselves or leave the circuit on for her. If they leave it on, they can tell Nell they never touched the key. She points out that leaving it on was itself a choice. That exchange gives the second signal a purpose without settling who sent the original one.

Mara is the player’s first experience of judging a conversational partner. Asking how long she’s worked at the station gets a reply about long nights. I modeled that exchange on the kind of pattern matching Copeland describes in his discussion of ELIZA. Even a player who skips that question gets a prepared response to their handover note. Later, Nell can learn that ECHO is automated and still say, “I asked you to stay, and you did.” The conversations borrow the interrogator’s limited perspective from Turing. There is no contest to identify a human participant.

### What would change Nell’s mind?

After the watch, choose **A second look → Imagine another call**. Two stations say “I’ll wait.” Nell comes back after thirty seconds. Both are still quiet. At that point the player can inspect their rules. A will check in after a minute. B will wait until Nell speaks. I made the rules available this early because of the black box objection Copeland discusses in “Can a Machine Think?” A judgment based only on the conversation so far leaves out a difference in design that might already matter to us.

Players can also leave the rules closed and vary Nell’s request. If she asks both stations to wait until she speaks, A interrupts after a minute and B waits. If she asks for search updates, both fail to pass on the news. I wanted players to compare two ways of revising a judgment about B. Would reading the rule be enough, or would they need to hear B miss the point of a request?

Players can then change B’s rule. An instruction to pass on every mention of the Kestrel works until Nell asks to be woken only if the team finds her father. The same bulletin about moving the search east now calls for silence. I would give B more credit if it could recognize that change for itself. In the game the player supplies the new condition. That is why I keep coming back to who belongs inside the system.

### Whose understanding?

Copeland’s objection in “The Curious Case of the Chinese Room” leaves open whether the system understands. My reversal asks where to draw the boundary around the system. If ECHO means just the draft generator, the player can explain a reply in ways the counter never could. If we include the person choosing and revising the words, we are judging a different system. The player reads Nell’s words and makes decisions about their meaning. That difference from Searle’s rule follower is deliberate. The game gives us a case to think through, with a human making the choices throughout. It gives us no independent evidence of machine consciousness.

### Playtest survey

Before the ferry replay and the new exchange of taps, six people responded to the playtest survey, four of whom finished the chapter. All four finishers picked the question of whether a judgment learned from feedback is one’s own. Two also picked the question of whether the same response implies the same understanding. The two observations in the statement come from open-ended responses, paraphrased from Chinese.

## Course texts

- Alan Turing, “Computing Machinery and Intelligence” (1950), §§1–2 and 7.
- Jack Copeland, “Some Dazzling Exhibits,” “Can a Machine Think?” and “The Curious Case of the Chinese Room,” in *Artificial Intelligence: A Philosophical Introduction*.
