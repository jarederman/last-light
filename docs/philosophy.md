# Last Light — Public Philosophy Project

Weifeng Jiang · PHIL-UA 5 Minds & Machines

[Play the game](https://jarederman.github.io/last-light/player.html)

## Project statement

I wanted players to notice when they felt heard. In *Last Light*, Mara trains them to take calls at a harbor radio station. She comments on their choices. They can ask how long she’s worked there. Only at the end of training do players learn that every reply was recorded in advance.

Players also train ECHO, the station’s automated operator. I borrowed Turing’s idea that rewarding a response makes it more likely to recur. One caller wants to know whether the west dock is clear. Telling them to line up earns triple credit because they want a definite answer, even though the inspection is still underway.

At handover, players discover they’ve been ECHO all along. Nell calls about her missing father. If players have pleased everyone in training, ECHO suggests telling her, “I think he’s safe.” Players can trace that suggestion back to the impatient caller at the dock. Nell hears only what they choose to say.

What interests me about the Turing test is having to judge who’s on the other end from the conversation alone. Players were in that position with Mara. Now Nell is. If ECHO promises to wait until she speaks again, Nell puts the radio down. When she returns, the line is still open. I think that gives her some reason to believe ECHO understood why she needed quiet.

What gives me pause is that I left the decision to a human player. Searle’s Chinese Room challenges the idea that following a program suffices for understanding. A person can follow rules to answer questions without understanding Chinese. Copeland questions whether that person’s ignorance establishes that the whole system lacks understanding. I reversed the question. The player may understand Nell perfectly well. How much does that tell us about the system she spoke to?

## 中文说明

我想让玩家留意，是什么让自己觉得对方真的在听？在《Last Light》里，玛拉教玩家接听港口电台的来电。她会点评玩家的选择，玩家甚至可以问她在这里工作了多久。直到练习结束，玩家才知道，她的每一句回答都是事先录好的。

这时，玩家也已经参与了电台自动接线员 ECHO 的训练。我借用了图灵的一个想法，给某种反应以奖励，会让它更容易再次出现。有位来电者想知道西码头能不能靠岸。检查还没结束，可只要告诉对方可以先去排队，这种回答就能记上三倍的点数，因为对方想要的就是一句准话。

接着玩家才发现，自己一直扮演着 ECHO。这时内尔为了失联的父亲打来电话。如果玩家在练习中每次都让对方满意，ECHO 就会建议他们告诉内尔：“我觉得他应该没事。”玩家能追溯到西码头那个急着送货的陌生人是怎么影响这句建议的。内尔只能听见玩家最后选了哪句话。

图灵测试里，我最感兴趣的是，只能凭对话判断另一头是谁，会是什么处境。面对玛拉时，玩家就在这个位置上。现在轮到内尔了。如果 ECHO 答应等她先开口，内尔就会放下电台。等她再拿起来，线路还通着。我觉得，这给了她一些理由相信，ECHO 明白她为什么想安静一会儿。

让我犹豫的是，当时我把决定权交给了一个真人玩家。塞尔用中文房间质疑，运行程序是否就足以产生理解。一个人不懂中文，也能照规则回答中文问题。科普兰质疑的是，凭这个人不懂，能否断定整个系统也不懂？我想把问题倒过来问。玩家或许完全明白内尔的意思。仅凭这一点，我们能说和内尔通话的系统也理解她吗？

## Design notes for the instructor

### How the draft gets there

In §7 of “Computing Machinery and Intelligence,” Turing imagines educating a child machine. Reward can make the behavior that led to it more likely to recur. He also explains why reward and punishment alone would be a very limited way of teaching. I used a small counting rule so that players can trace a suggestion back to a choice they remember making.

Here is one way to get the draft in the statement.

| Practice call | What the player chooses | What ECHO records |
| --- | --- | --- |
| The late ferry | Give no arrival time because the log has none. This matches Mara’s example. | Caution +3 |
| The dark marker | Stay on the line with the family. They wanted company. | Warmth +3 |
| The supply run | Tell the caller to line up for the west dock. The caller wanted a definite instruction. | Confidence +3 |

The last choice breaks this tie. The check on the dock is still pending, and none of the three callers has information about Nell’s father. Players can check the source of the draft, reject it, or send it and reconsider when Nell asks what they know. A different training history can favor caution or company. Sending the recording to the search team is a separate decision.

### What each person can hear

Nell’s father had promised to tap three times if he could hear his family but couldn’t speak. On the test bench, a spare receiver makes the same sound with its microphone unplugged. The player can establish that an automatic reply was possible. The test leaves open what actually happened on the boat. Nell brings that promise up when she asks who meant “I’m here” this time. She heard those words as soon as the player answered the call.

Mara is the player’s first experience of judging a conversational partner. Asking how long she’s worked at the station gets a reply about long nights. I modeled that exchange on the kind of pattern matching Copeland describes in his discussion of ELIZA. Even a player who skips that question gets a prepared response to their handover note. Later, Nell can learn that ECHO is automated and still say, “I asked you to stay, and you did.” The conversations borrow the interrogator’s limited perspective from Turing. There is no contest to identify a human participant.

### What would change Nell’s mind?

After the watch, choose **A second look → Imagine another call**. Two stations say “I’ll wait.” Nell comes back after thirty seconds. Both are still quiet. At that point the player can inspect their rules. A will check in after a minute. B will wait until Nell speaks. I made the rules available this early because of the black box objection Copeland discusses in “Can a Machine Think?” A judgment based only on the conversation so far leaves out a difference in design that might already matter to us.

A longer silence lets Nell hear the difference for herself. Then she can ask to be told about search news even if she’s quiet. B matches “even if I’m not talking” to its rule for silence and misses the point of her request. I’d give B some credit for waiting on the earlier call. I’d reconsider how much after this one. A single failure still leaves open what a system with different rules could do.

### Whose understanding?

Searle argues that executing a formal program alone is insufficient for understanding. In “The Curious Case of the Chinese Room,” Copeland challenges the inference from the rule follower to the whole system. The person might understand no Chinese even if the system does. That objection by itself leaves the system’s understanding open.

My reversal is a question about where to draw the boundary. If ECHO means just the draft generator, the player can explain a reply in ways the counter never could. If we include the person choosing and revising the words, we are judging a different system. The player reads Nell’s words and makes decisions about their meaning. That difference from Searle’s rule follower is deliberate. The game gives us a case to think through, with a human making the choices throughout. It gives us no independent evidence of machine consciousness.

### What I learned from playtesting

Six people responded to the playtest survey, four of whom finished the chapter. All four finishers picked the question of whether a judgment learned from feedback is one’s own. Two also picked the question of whether the same response implies the same understanding. One player focused on what to say to a frightened caller. That reading matters to me because it gives Nell a reason to ask who is listening. She can ask even if the player never reassures her about her father.

## Course texts

- Alan Turing, “Computing Machinery and Intelligence” (1950), §§1–2 and 7.
- Jack Copeland, “Some Dazzling Exhibits,” “Can a Machine Think?” and “The Curious Case of the Chinese Room,” in *Artificial Intelligence: A Philosophical Introduction*.
