# Last Light — Public Philosophy Project

Weifeng Jiang · PHIL-UA 5 Minds & Machines

[Play the game](https://jarederman.github.io/last-light/player.html)

## Project statement

When a machine gives me exactly the answer I was hoping for, what reason do I have to think it understood me? I designed *Last Light* so players could consider this question from both ends of a conversation.

On their first night at a harbor radio station, players review a recording of three clicks and write a note for the next shift. If they say the clicks match a skipper’s promised signal, Mara reminds them that the radio can make the same sound on its own. Players may rewrite their note on her advice. Only later do they learn that each possible note had a prerecorded reply.

As Mara trains the player, the player trains ECHO, the station’s automated operator. I borrowed Turing’s idea of using rewards to shape behavior. ECHO keeps a tally of the player’s replies and recommends the kind with the most points. Matching Mara’s example or a caller’s preference counts triple. The last practice caller wants a definite answer. Telling them to line up for the west dock earns their approval, even though the inspection is still underway.

At handover, players learn they’ve been ECHO all along. Nell calls about her missing father. He’s the skipper whose signal they studied earlier. Tonight she’s heard those three clicks again. If every practice reply earned approval, ECHO suggests, “That sounds like your dad’s signal. I think he’s safe.” A stranger’s impatience at the dock helped shape that judgment. The stranger knew nothing about Nell’s father.

Nell hears only what the player chooses to say. I put her in a position like that of the interrogator in the Turing test, who tries to distinguish a machine from a person through conversation. Players may have taken Mara’s replies as a sign that she was listening. Now Nell has to decide whether ECHO is listening to her.

On one route, Nell asks for a minute of quiet. The player can reply, “I’m here. I’ll wait for you to speak first.” When Nell picks up the radio again, ECHO is still there. Later she asks, “You did wait. Did you know why I needed that, or do you always wait when someone asks?”

I think keeping that promise gives Nell some reason to believe ECHO understood her. What makes me hesitate is that I left the decision to a human player.

In Searle’s Chinese Room, a person who knows no Chinese can answer questions in Chinese by following rules for manipulating symbols. Searle argues that running a program alone is insufficient for understanding. Copeland questions one step in the argument. If the person is only part of the system, why assume that the whole system shares that person’s limitations? In the game, I turned that question around. The player may understand exactly why Nell needs quiet. How much of that understanding can we attribute to ECHO?

In the optional epilogue, two stations wait when Nell asks for quiet. Then she can ask them to interrupt her if the search team mentions her father’s boat. One station picks up on the words “even if I’m not talking” and stays silent when the team mentions the boat. That changes how I interpret its earlier silence. I’d take knowing when to interrupt as stronger evidence of understanding than a willingness to wait indefinitely.

## 中文说明

一台机器恰好说出了我最想听的话，我有多少理由相信它听懂了我？设计《Last Light》时，我想让玩家站到对话的两端，分别想一想这个问题。

港口电台的夜班刚开始，玛拉请玩家复查一段船长失联时留下的录音。录音里有三声短响，玛拉让玩家给接班的人留张纸条。如果玩家只提到船长约好的信号，她就会提醒玩家，电台自己也能发出同样的声音。等到玩家得知三种写法各自对应一段事先录好的答复时，他们或许已经听从了玛拉的建议，把纸条重写了一遍。

接下来有三通练习来电。玩家在练习的同时，也在训练电台的自动接线员 ECHO。我借用了图灵关于通过奖励来塑造机器行为的想法。ECHO 会给玩家选过的各类回答分别记分，得分最高的那一类会成为下一次的建议。符合玛拉的示范或来电者的偏好，就记三倍的分。最后一通练习电话里，有人急着送货，想知道西码头能不能靠岸。检查还没结束，可只要听到一句“先过去排队吧”，对方就很满意。

交班时，玩家才发现自己一直扮演着 ECHO。这时，内尔为了失联的父亲打来电话。她父亲就是旧案里的船长，今晚她又听到了当年约好的那三声短响。如果玩家在三次练习里都得到了肯定，ECHO 就会建议他们说：“听着像你爸约好的信号。我觉得他应该没事。”玩家能看出来，西码头那位陌生人急着赶路，竟然影响了屏幕上的这句话。可那个人对内尔父亲的下落一无所知。

内尔只能听见玩家最后选了哪句话。我让她处在一个和图灵测试中的提问者相似的位置上。提问者只能凭对话分辨另一端是人还是机器。刚才，玩家或许觉得玛拉在认真听自己说话，依据就是她给出的那些答复。现在轮到内尔来判断 ECHO 有没有在听了。

在其中一条路线里，内尔说想安静一会儿，玩家答应等她先开口。等内尔再拿起电台，ECHO 还在。后来她问：“你确实等我了。你知道我为什么想让你等吗？还是谁开口让你等，你都会等？”

我觉得，ECHO 遵守了约定，确实给了内尔一些理由相信它听懂了她。让我犹豫的是，我把这个决定交给了一个真人玩家。

在塞尔的中文房间里，一个人即使不懂中文，也能按照一套处理符号的规则，用中文回答问题。塞尔认为，单凭运行程序还不足以产生理解。科普兰质疑了论证中的一步。如果这个人只是系统的一部分，为什么可以认定整个系统也有同样的局限？我想把这个问题倒过来。玩家或许完全明白内尔为什么需要安静。这份理解里，有多少可以算在 ECHO 身上？

在可选的尾声里，内尔说想安静一会儿，两座信号站都答应等她。接下来，她可以要求搜救队一提到父亲的船就打断她。其中一座信号站抓住了“就算我没在说话”这几个字，结果搜救队提到那艘船时，它仍然一声不响。看到这里，我会重新考虑它第一次是否真的听懂了她。对我来说，知道什么时候该打破沉默，比一直等下去更能说明它理解了内尔。

## Design notes for the instructor

### How the draft gets there

In §7 of “Computing Machinery and Intelligence,” Turing imagines educating a child machine. Reward can make the behavior that led to it more likely to recur. He also explains why reward and punishment alone would be a very limited way of teaching. I used a small counting rule so that players can trace a suggestion back to a choice they remember making.

Here is one way to get the draft in the statement.

| Practice call | What the player chooses | What ECHO records |
| --- | --- | --- |
| The late ferry | Give no arrival time because the log has none. This matches Mara’s example. | Caution +3 |
| The dark marker | Stay on the line with the family. They wanted company. | Warmth +3 |
| The supply run | Tell the caller to line up for the west dock. The caller wanted a definite instruction. | Confidence +3 |

All three styles have three points. ECHO breaks the tie in favor of the player’s most recent choice, so the west dock call determines the suggestion. The check on the dock is still pending, and none of the three callers has information about Nell’s father. Players can check the source of the draft, reject it, or send it and reconsider when Nell asks what they know. A different training history can favor caution or company. Sending the recording to the search team is a separate decision.

### What each person can hear

Nell’s father had promised to tap three times if he could hear his family but couldn’t speak. On the test bench, a spare receiver makes the same sound with its microphone unplugged. The player can establish that an automatic reply was possible. The test leaves open what actually happened on the boat. Nell brings that promise up when she asks who meant “I’m here” this time. She heard those words as soon as the player answered the call.

Mara is the player’s first experience of judging a conversational partner. Asking how long she’s worked at the station gets a reply about long nights. I modeled that exchange on the kind of pattern matching Copeland describes in his discussion of ELIZA. Even a player who skips that question gets a prepared response to their handover note. Later, Nell can learn that ECHO is automated and still say, “I asked you to stay, and you did.” The conversations borrow the interrogator’s limited perspective from Turing. There is no contest to identify a human participant.

### What would change Nell’s mind?

After the watch, choose **A second look → Imagine another call**. Two stations say “I’ll wait.” Nell comes back after thirty seconds. Both are still quiet. At that point the player can inspect their rules. A will check in after a minute. B will wait until Nell speaks. I made the rules available this early because of the black box objection Copeland discusses in “Can a Machine Think?” A judgment based only on the conversation so far leaves out a difference in design that might already matter to us.

Players can also leave the rules closed and vary Nell’s request. If she asks both stations to wait until she speaks, A interrupts after a minute and B waits. If she asks for search updates, both fail to pass on the news. I wanted players to compare two ways of revising a judgment about B. Would reading the rule be enough, or would they need to hear B miss the point of a request?

### Whose understanding?

Copeland’s objection in “The Curious Case of the Chinese Room” leaves open whether the system understands. My reversal asks where to draw the boundary around the system. If ECHO means just the draft generator, the player can explain a reply in ways the counter never could. If we include the person choosing and revising the words, we are judging a different system. The player reads Nell’s words and makes decisions about their meaning. That difference from Searle’s rule follower is deliberate. The game gives us a case to think through, with a human making the choices throughout. It gives us no independent evidence of machine consciousness.

### What I learned from playtesting

Six people responded to the playtest survey, four of whom finished the chapter. All four finishers picked the question of whether a judgment learned from feedback is one’s own. Two also picked the question of whether the same response implies the same understanding. One player focused on what to say to a frightened caller. That reading matters to me because it gives Nell a reason to ask who is listening. She can ask even if the player never reassures her about her father.

## Course texts

- Alan Turing, “Computing Machinery and Intelligence” (1950), §§1–2 and 7.
- Jack Copeland, “Some Dazzling Exhibits,” “Can a Machine Think?” and “The Curious Case of the Chinese Room,” in *Artificial Intelligence: A Philosophical Introduction*.
