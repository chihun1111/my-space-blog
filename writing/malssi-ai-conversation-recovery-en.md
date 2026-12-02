# Building Malssi with Team Ssiat for the HOP competition

We finished the HOP championship in Gwangju with Malssi, a project for people who want to help someone close to them. I worked on its design and models, down to how a question could ask about help without assuming the person wanted it.

Record date: 2026-11-20

We’ve just finished the HOP Biohealth AI Challenge championship in Gwangju. I entered with Team Ssiat, and our project was **Malssi**. I was responsible for the overall plan and the models. I spent much of the competition building the training data and working out which model requests could run together.

The competition began with identifying signs related to depression, addiction and anxiety in counseling conversations. I wanted Malssi to help the friend or family member beside someone who was struggling. I kept thinking about opening a message, writing “hang in there,” and getting stuck on what to say next. After describing their situation, I wanted that person to have a sentence they could imagine saying themselves.

![Participants seated around tables beneath the HOP Biohealth AI Challenge championship banner](../assets/hop-2026/championship.jpg)

## Working on the data and the models

For the preliminaries, I arranged real counseling transcripts by speaker and turn. Each example gave the model the conversation so far and the counselor’s next reply to learn from. On October 16 I counted where those replies fell in a session. Of the 17,236 examples that fit within 4,096 tokens, just one had its target reply in the final quarter. The further a conversation went, the more earlier turns had to fit alongside the reply. I made another candidate set that allowed longer exchanges and selected from different parts of each session without trimming the earlier turns. Of its 2,365 examples, 496 had a reply from the final quarter.

Some of the information Malssi needed wasn’t in those transcripts. A conversation with a counselor wouldn’t necessarily say what a friend had seen, what they had heard secondhand, or how much help they could offer. I made separate fictional cases from the perspective of friends and family members, keeping observations distinct from guesses and including details the writer later corrected.

Each case could produce several questions and result cards. If I generated them all before dividing the data, the same story could end up in both training and validation. I split the cases first and generated the questions and cards within each set.

In the version I tested on November 1, the app could request the next question while the situation summary was still being written, then wait for both drafts before starting the review. I ran four fictional cases through a 12B model on my Mac. In all four, the app sent the question request before the summary was finished. That showed the requests overlapped. The test didn’t measure whether the model computed both answers simultaneously or how much less time a person would spend waiting. I still think I could have done more with the parallel requests. That part feels unfinished to me.

Reading model drafts beside the original accounts brought small changes in meaning into view. “They spend a lot of time alone” could turn into “They’re spending more and more time alone,” adding a change over time that the writer hadn’t described. I also checked for drafts that reversed who had contacted whom or turned something the writer was considering into a promise already made.

To teach the review model to catch those changes, I paired a draft that followed the source with one that changed a single fact. Calling it wrong wouldn’t tell me what needed fixing, so the model had to identify the error location, what the draft said and what the original account said.

Equal numbers of examples didn’t give the decisions equal weight in training. The 31B review model had 240 correct drafts and 240 with errors, but the code averaged the loss over the tokens in each answer. An approval was short; a rejection needed more words to describe the error. Across the examples, the training weight on the approval decision token added up to about 3.8 times the weight on the rejection decision token.

In the next run, I gave approval and rejection decisions the same weight regardless of answer length. I changed the data and training order too, so that run couldn’t isolate the effect of the weights. In an internal comparison completed on November 15, both versions of the 31B model saw the same 360 flawed drafts drawn from 20 fictional cases. The new model flagged 353 of them. A harder test was naming the error location, what the draft said and what the source actually said. On that measure the earlier model got **4** drafts right and the new one got **285**. The candidate still fell short of the overall criteria, so I didn’t replace the app’s model on the strength of this run.

## The questions we took to the championship

On November 19 I revised six questions using design notes informed by a counselor. One asked what help the other person wanted. Before the writer could answer, the question had already assumed that help was welcome. Here’s how I reworded it.

> Have they said there’s anything they’d like you to do about this, or anything they’d like you to avoid?

I used “so far” for things the writer had done and “from now on” for what they could do. If the opening account explained the relationship, the app could skip asking about it again. Questions whose answers wouldn’t affect the guidance could be skipped too. Information we hadn’t asked for stayed unknown.

At one point the model failed to produce a usable message, and the screen asked the writer to explain more. Their answers were already there, but the message made it look as if something was missing from their explanation. I changed that path to draft again using the answers we had, asking for more only when a new answer could change the guidance. If the writer edited an answer while waiting, the result based on the old answer wouldn’t be saved.

On the final screen, the suggested message sits in one paragraph, ready to read and copy. Things to try sit beside expressions to avoid, and I kept a card for the person doing the helping to look after themselves too. Having explained their situation, they could choose an opening line that felt right to them.

At the awards ceremony at the Kimdaejung Convention Center on November 20, our team received the **COSS Council Chair’s Award** for Malssi.

![Teams holding their awards onstage at the 2026 CO-SHOW ceremony](../assets/hop-2026/ceremony.jpg)

![The COSS Council Chair’s Award sign, medals, and the event mascot on a table](../assets/hop-2026/medals.jpg)

[Project GitHub](https://github.com/seonizz/HOP_Biohealth_AI-Challenge)