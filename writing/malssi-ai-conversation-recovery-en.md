# Building Malssi with Team Ssiat for the HOP Biohealth AI Challenge

I planned Malssi and worked on its AI models for Team Ssiat’s HOP entry. From the training examples to the message someone might send a friend, I had to keep track of what the writer had seen and what they’d heard secondhand.

Published: 2026-11-26

You open a chat with a friend who’s having a hard time, type “hang in there,” and get stuck. I kept coming back to that moment while working on **Malssi** for the HOP Biohealth AI Challenge. Our competition brief concerned signs of depression, addiction and anxiety in counseling conversations. I wanted to make something for the friend or relative wondering how to start that conversation. They could describe what had happened and get a few words to send and something they could try. On Team Ssiat, I was responsible for the overall project plan and the AI model.

![Participants seated around tables beneath the HOP Biohealth AI Challenge championship banner](../assets/hop-2026/championship.jpg)

In the preliminaries I put real counseling transcripts in speaking order. Each example gave the model the conversation up to a particular point and the counselor’s next reply to learn from. Picking the shortest examples first left me with a lot of beginnings. When I redid the selection, I checked how much of the later conversation made it in, too.

Even a complete transcript couldn’t tell me which parts a friend had witnessed. I wrote a separate set of fictional accounts from the perspective of a friend or relative. Some details they’d seen for themselves, some they’d heard secondhand, and some were guesses they corrected later. Each account could supply several questions and cards. I split the accounts between training and validation first so a story the model had practiced on wouldn’t turn up again in its evaluation.

## Had they actually asked for help?

For the finals I revisited six questions using design notes informed by a counselor. One asked what kind of help the other person wanted. All we knew at that point was that the writer was worried about them. Here’s the question I used.

> Have they said there’s anything they’d like you to do about this, or anything they’d like you to avoid?

I used “so far” for what the writer had already done and “from now on” for what they could offer. Someone who had opened with “my friend” could skip the question about their relationship. Anything we skipped stayed unknown.

I also worked out which model requests could overlap. In a test with four fictional cases, the app started drafting the next question while the model was still organizing what the writer had reported. Review waited until all the drafts were ready. The test showed the requests overlapping. I didn’t measure a speedup in that run.

## A lot of time alone, or more time alone?

If someone writes “They spend a lot of time alone” and the model changes it to “They’re spending more and more time alone,” the draft has introduced a claim about the past. Other drafts swapped who had contacted whom, or turned something the writer was considering into a promise they’d already made. I took 20 fictional cases and made pairs of drafts, keeping one faithful to the account and changing one fact in the other. That gave me 360 drafts with a deliberate error. I gave the same drafts to two versions of a 31B model. To count as correct, it had to identify where the error was, what the draft said and what the source actually said. The earlier version got all three right on **4 of 360 drafts**. The revised version did so on **285 of 360**. That was one measure in an internal test of deliberately altered drafts. The candidate fell short of the overall evaluation criteria, so I kept the existing model in the app.

On the results screen, the writer gets a paragraph they can copy into their own message. I put things to try beside words to avoid so the writer could read them together. I also kept a card for the person doing the helping, with a way to look after themselves. At one point a bad draft triggered a request for more detail from someone who had already explained the situation. I changed that path so the model tried again with the answers it had. The app asked another question only if the answer could change the guidance. If the writer edited an answer while waiting, I made sure the draft based on the old answer wouldn’t get saved.

That November, Team Ssiat received the **COSS Council Chair’s Award** for Malssi at the HOP championship at the Kimdaejung Convention Center in Gwangju.

![Teams holding their awards onstage at the 2026 CO-SHOW ceremony](../assets/hop-2026/ceremony.jpg)

![The COSS Council Chair’s Award sign, medals, and the event mascot on a table](../assets/hop-2026/medals.jpg)

[Project GitHub](https://github.com/seonizz/HOP_Biohealth_AI-Challenge)