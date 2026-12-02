# Building Malssi with Team Ssiat for the HOP Biohealth AI Challenge

I planned Malssi and worked on its models for HOP. These are some of the things I ran into while selecting counseling data, checking details the model had added, and working out which requests could run together.

Published: 2026-11-26

I entered the HOP Biohealth AI Challenge with Team Ssiat and a project called **Malssi**. I was responsible for the overall project plan and the models. Much of my work went into preparing the training data and arranging the model requests so some could run alongside each other.

The competition started with identifying signs related to depression, addiction and anxiety in counseling conversations. With Malssi, I wanted to help the family member or friend alongside someone having a hard time. I kept thinking about opening a message, writing “hang in there,” and not knowing what to put next. I wanted people who had described their situation to leave with a sentence they could imagine saying themselves.

![Participants seated around tables beneath the HOP Biohealth AI Challenge championship banner](../assets/hop-2026/championship.jpg)

## Choosing shorter examples left me with the beginnings of conversations

For the preliminaries, I organized real counseling transcripts by speaker and turn. An example gave the model the conversation so far and the counselor’s next reply to learn from. Selecting shorter examples left the data leaning toward the beginning of the sessions. When I went back over the selection, I checked how much of the later conversation remained. Length alone had missed that part.

The transcripts also left some questions open. What had a friend actually seen? What had they heard secondhand? How much help could they offer? I wrote separate fictional cases in which a friend or relative described the situation. Within each account, I distinguished observations from guesses and included details the writer corrected later.

One case could produce several questions and result cards. Splitting those examples after generating them could put the same story in both training and validation. I split the cases first, then made the questions and cards for each set.

## One added word changed what the model was saying

I read the model’s drafts alongside the original accounts. “They spend a lot of time alone” could become “They’re spending more and more time alone.” The second version introduced a change over time that the writer hadn’t described. I also checked for drafts that reversed who had contacted whom, or turned something the writer was considering into a promise already made.

To help the review model catch those changes, I made pairs of drafts. One followed the source, and the other changed a single fact. A judgment that the draft was wrong wouldn’t tell me where the problem was. The model had to identify the location, what the draft said and what the original account said.

The 31B review model had 240 correct drafts and 240 with errors in its training data. Equal numbers didn’t mean equal weight in training, though. When I looked at the code, it averaged the loss over the tokens in each answer. An approval was short, while a rejection also had to describe the error. Added up across the examples, the weight on the decision token was about 3.8 times as high for approvals as for rejections. The next training run gave both decisions the same weight regardless of answer length. The data and training order changed too, so the run didn’t isolate the effect of the new weights.

The internal evaluation used 360 drafts with deliberate errors, drawn from 20 fictional cases. I ran the same drafts through both versions of the 31B model. The earlier version correctly identified the error location, the altered detail and the original detail in **4 of 360 drafts**. The revised version did so in **285**. Those were results from our internal evaluation of the altered drafts. The candidate still fell short of the overall evaluation criteria, so I kept using the existing model in the app.

## Revising the questions and the order of the model requests

While preparing for the finals, I revised six questions using design notes informed by a counselor. Asking what help the other person wanted already assumed they wanted help. I changed the question to this.

> Have they said there’s anything they’d like you to do about this, or anything they’d like you to avoid?

I added “so far” to questions about what the writer had done and “from now on” to questions about what they could do. If the opening account already explained their relationship, the app could skip that question. It could also skip questions whose answers wouldn’t affect the next piece of guidance. Anything we hadn’t asked stayed unknown.

I worked on the order of the model requests too. Drafting the next question could begin while the model was still organizing the situation the writer had described. Review started after the drafts were ready. The test records for four fictional cases showed question generation beginning before the situation summary finished. That showed the app requests overlapping. I didn’t measure how much it changed the response time.

Looking back, I think I could have handled the parallel model requests better. That’s one part I’m still not satisfied with.

At one point the model failed to write a usable message, but the screen asked the writer to explain their situation in more detail. Their answers were already there, yet the message made it look as though their explanation was missing something. I changed that path to try drafting again with the answers we had, asking another question only when its answer could change the guidance. If the writer edited an answer while waiting, the result based on the old answer wouldn’t get saved.

On the results screen I put the message in one paragraph, ready to read and copy. Things to try sat beside expressions to avoid, and I kept a card for the person doing the helping to look after themselves too. I wanted the person who had explained their situation to be able to choose an opening line that felt right to them here.

That November, Malssi received the **COSS Council Chair’s Award** at the HOP championship at the Kimdaejung Convention Center in Gwangju.

![Teams holding their awards onstage at the 2026 CO-SHOW ceremony](../assets/hop-2026/ceremony.jpg)

![The COSS Council Chair’s Award sign, medals, and the event mascot on a table](../assets/hop-2026/medals.jpg)

[Project GitHub](https://github.com/seonizz/HOP_Biohealth_AI-Challenge)