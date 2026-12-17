# Last Light — Public Philosophy Project

Weifeng Jiang, PHIL-UA 5 Minds & Machines

[Play the game](https://jarederman.github.io/last-light/player.html)

## Project statement

I designed *Last Light* so players could take on the role of an AI learning from human feedback. I wanted them to consider why we might credit a person with understanding while describing a similar response from a machine as imitation.

When ChatGPT gives me exactly the answer I hoped for, I sometimes feel understood. I start to doubt that impression when I think about how human feedback shaped its training. Yet much of what I know about talking to people also comes from noticing how they respond to me.

At a harbor radio station, players review a recording of three clicks from a fishing boat. Their instructor, Mara, comments on the note they leave for the next shift. Players may follow her advice before realizing she prerecorded a response to each possible note.

I designed ECHO, the automated operator, to show how human preferences can shape a conversational AI’s replies. Drawing on Turing’s discussion of rewards in “Computing Machinery and Intelligence,” I made each practice reply count once toward ECHO’s next draft, or three times if it matches Mara’s example or a caller’s preference. The last caller likes being told to line up at the west dock even though the inspection is still underway.

In early playtests, one friend noticed ECHO picking up their way of speaking, while another felt the callers’ reactions helped them give better answers. I was glad both sides of the process came through. To make that comparison easier, I now let players answer the first call about a late ferry again. At handover, they discover they’ve been playing ECHO and can compare their answers with the one ECHO selects on its own.

When Nell hears three clicks again, she calls about her missing father, the boat’s skipper. The dock caller’s approval can lead ECHO to suggest “I think he’s safe.” Like the interrogator in the Turing test, Nell has only the exchange to go on. She hears the answer without seeing how the player chose it, just as I judge ChatGPT by what it says.

Her father had promised to tap three times to say “I’m here.” When the station automatically makes the same sound during a line test, Nell asks the player to use it the way her father did. I think leaving the circuit on for her can convey that message even though the circuit does exactly what it did before.

In Searle’s Chinese Room, someone can follow rules to answer questions in Chinese without knowing the language. Searle argues that running a program alone is insufficient for understanding. Copeland questions whether the person’s ignorance establishes that the whole system lacks understanding. I reversed the situation. The player understands why those taps matter to Nell. How much understanding we attribute to ECHO may depend on whether we count the player as part of it.

ChatGPT has no player choosing each reply. Still, when I explain an AI’s answer by referring to its training, have I also explained why it couldn’t understand me? I hope players consider whether they would accept the same reasoning about themselves.

## 中文说明

我设计《Last Light》，是希望玩家能站在 AI 的位置上，亲身体验从人类反馈中学习的过程。我想让玩家思考，为什么面对相似的回答，我们可能认为一个人真正听懂了对方，却觉得机器只是在模仿。

日常使用 ChatGPT 时，如果它恰好给出了我期待的回答，我有时会觉得它理解了我。可一想到人类的反馈如何影响了它的训练，我又开始怀疑这种感觉。与此同时，我自己也是通过观察别人对我的话有什么反应，慢慢学会了怎样与人交流。

游戏中，玩家在港口电台复查一段来自渔船的录音，里面有三声短响。负责带班的 Mara 会对玩家留给下一班的记录提出建议。等到玩家发现 Mara 为每种写法都预先录好了答复时，他们或许已经听取了她的意见。

我设计电台的自动接线员 ECHO，是想让玩家直观地看到，人类的偏好如何影响对话式 AI 的回答。我借用了图灵在《Computing Machinery and Intelligence》中关于奖励的讨论。练习时，玩家选过的每类回答都会影响 ECHO 的下一份草稿。每次选择记一分，符合 Mara 的示范或来电者的偏好就记三分。即使西码头的检查还没结束，最后一位来电者依然喜欢让他先去排队的明确答复。

在早期试玩中，一位朋友注意到 ECHO 在学自己说话，另一位朋友觉得来电者的反馈帮助自己学会了如何更好地回答问题。让我高兴的是，他们分别注意到了这一学习过程的两个方面。为了方便玩家比较，我现在让他们重新回答第一通询问渡轮晚点的电话。交接时，玩家发现自己一直扮演的就是 ECHO，也有机会把自己两次的回答和 ECHO 独立选出的回答放在一起比较。

Nell 再次听到了三声短响，于是打来电话，询问失联的父亲是否安全。她的父亲就是那艘渔船的船长。先前码头来电者的赞许，可能让 ECHO 建议玩家说“我觉得他没事”。和图灵测试中的提问者一样，Nell 只能凭双方的交流作出判断。她听得到答复，却看不到玩家怎样选出这句话，就像我通过 ChatGPT 的回答判断它是否理解我一样。

父亲曾答应 Nell，敲三下就表示“我在”。当 Nell 测试线路时，电台自动发出了同样的声音。她请玩家也像父亲那样，用这三声回应她。我认为，玩家特意为她留着自动应答，也可以传达“我在”的意思，尽管电路两次执行的操作完全相同。

在塞尔的中文房间里，一个人可以按照规则回答中文问题，却完全不懂中文。塞尔认为，仅仅运行程序不足以产生理解。Copeland 质疑的是，从这个人不懂中文，能否推出整个系统也不懂。我把这个情境倒了过来。玩家明白这三声为什么对 Nell 如此重要。我们愿意把多少理解归给 ECHO，可能取决于我们是否把玩家也算作系统的一部分。

现实中的 ChatGPT 没有一个玩家在背后逐句挑选回答。不过，当我用训练过程解释 AI 为什么能给出某个回答时，我是否也解释了它为什么不可能理解我？我希望玩家想一想，如果把同样的推理用在自己身上，他们是否还会接受这个结论。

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

### How Nell can test the stations

After the watch, choose **A second look → Imagine another call**. Two stations say “I’ll wait.” Nell comes back after thirty seconds. Both are still quiet. At that point the player can inspect their rules. A will check in after a minute. B will wait until Nell speaks. I made the rules available this early because of the black box objection Copeland discusses in “Can a Machine Think?” A judgment based only on the conversation so far leaves out a difference in design that might already matter to us.

Players can also leave the rules closed and vary Nell’s request. If she asks both stations to wait until she speaks, A interrupts after a minute and B waits. If she asks for search updates, both fail to pass on the news. I wanted players to consider whether reading the rule would change their judgment of B even before they heard it miss the point of Nell’s request.

Players can then change B’s rule. An instruction to pass on every mention of the Kestrel works until Nell asks to be woken only if the team finds her father. The same bulletin about moving the search east now calls for silence. I would give B more credit if it could recognize that change for itself. In the game the player supplies the new condition. That is why I keep coming back to who belongs inside the system.

### The player’s role in ECHO

Copeland’s objection in “The Curious Case of the Chinese Room” leaves open whether the system understands. My reversal asks where to draw the boundary around the system. If ECHO means just the draft generator, the player can explain a reply in ways the counter never could. If we include the person choosing and revising the words, we are judging a different system. The player reads Nell’s words and makes decisions about their meaning. That difference from Searle’s rule follower is deliberate. The game gives us a case to think through, with a human making the choices throughout. It gives us no independent evidence of machine consciousness.

### Playtest survey

Before the ferry replay and the new exchange of taps, six people responded to the playtest survey, four of whom finished the chapter. All four finishers picked the question of whether a judgment learned from feedback is one’s own. Two also picked the question of whether the same response implies the same understanding. The two observations in the statement come from open-ended responses, paraphrased from Chinese.

## Course texts

- Alan Turing, “Computing Machinery and Intelligence” (1950), §§1–2 and 7.
- Jack Copeland, “Some Dazzling Exhibits,” “Can a Machine Think?” and “The Curious Case of the Chinese Room,” in *Artificial Intelligence: A Philosophical Introduction*.
