# What comes after “hang in there”? Building Malssi for HOP

I planned Malssi and worked on its model for the HOP Biohealth AI Challenge, from preparing the training conversations to deciding which model tasks could run in parallel.

Published: 2026-11-26

You open a chat with a friend who’s having a hard time. You type “hang in there” and get stuck on what to say next. That’s the moment I kept coming back to during HOP. In Malssi, a friend or family member can write down what’s going on and get a paragraph they can copy into a message.

![Participants seated around tables beneath the HOP Biohealth AI Challenge championship banner](../assets/hop-2026/championship.jpg)

I started by putting real counseling conversations in order so the model could learn how the counselor replied to each turn. I could read a whole transcript and still have no idea how much of it a friend had seen for themselves. That’s why I wrote fictional accounts from a friend’s or relative’s point of view. Some details were things they’d witnessed. Others were things they’d only heard about afterward.

One little word shows why that mattered. Say a friend writes, “They spend a lot of time alone.” A draft that says they spend *more* time alone sounds perfectly plausible. More than when? The friend never said anything had changed. I spent a lot of time reading drafts against the original account to catch differences like that.

At one point the model couldn’t put a message together, and the screen asked the writer to explain a bit more. They’d already told us what happened. I changed it so Malssi would try again with what they’d written. We’d ask another question only when the answer would change what we suggested.

That November, Malssi received the **COSS Council Chair’s Award** at the HOP championship at the Kimdaejung Convention Center in Gwangju.

![Teams holding their awards onstage at the 2026 CO-SHOW ceremony](../assets/hop-2026/ceremony.jpg)

![The COSS Council Chair’s Award sign, medals, and the event mascot on a table](../assets/hop-2026/medals.jpg)

[Project GitHub](https://github.com/seonizz/HOP_Biohealth_AI-Challenge)