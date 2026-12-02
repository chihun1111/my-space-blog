# How Malssi helps a friend find the words to say

I planned Malssi and worked on its AI model for HOP. From the training data to the final cards, one detail kept coming up. What had the friend actually seen or heard?

Published: 2026-11-26

You open a chat with a friend who’s having a hard time. You type “hang in there” and get stuck on what to say next. That was the moment I kept thinking about while I worked on Malssi.

My part of the HOP challenge started with signs of depression, addiction, or anxiety in counseling conversations. The person I wanted Malssi to help was the friend or relative alongside them. They can write down what they’ve heard and what they’ve already tried. Malssi gives them a card with words they might use and things they could do.

![Participants seated around tables beneath the HOP Biohealth AI Challenge championship banner](../assets/hop-2026/championship.jpg)

For the preliminaries, I put real counseling transcripts in order, turn by turn, so the model could learn what the counselor said next. Even with a whole conversation in front of me, I couldn’t tell how much a friend had witnessed. So I wrote fictional cases from a friend’s or relative’s point of view, keeping track of what they’d seen, what they’d heard secondhand, and what they’d guessed and later corrected.

Picking the shorter records left me with plenty of material from the start of a session and little from the end. I went back and checked the later turns. With the fictional cases, the order mattered in a different way. I split them into training and validation sets first, then wrote the questions and cards. That kept the same story from turning up in both sets. [How we split the data](https://github.com/seonizz/HOP_Biohealth_AI-Challenge/blob/d134a006ba6098afa63ef1477f193375eca36b6f/docs/model_training_review_2026-11-01/01_%ED%95%99%EC%8A%B5_%EB%8D%B0%EC%9D%B4%ED%84%B0_%EA%B5%AC%EC%84%B1.md)

Some of the work could overlap. In a test with four fictional cases, the next question was already being written while the model was still summarizing the situation. Review had to wait. There had to be a finished draft to read. [Model execution settings](https://github.com/seonizz/HOP_Biohealth_AI-Challenge/blob/d134a006ba6098afa63ef1477f193375eca36b6f/app/docs/PARALLEL_TURN_LOCAL_VERIFICATION.md#L23-L33)

For the finals, I went back through six questions using a design that drew on a counselor’s advice. Asking what kind of help the other person wanted already assumed they wanted help. Here’s how I worded it instead. [The questions before and after](https://github.com/seonizz/HOP_Biohealth_AI-Challenge/blob/d134a006ba6098afa63ef1477f193375eca36b6f/app/docs/QUESTIONNAIRE_V3_1.md#L13-L18)

> Has the other person said there’s anything they’d like you to do, or anything they’d like you to avoid?

I used “so far” for things the writer had tried and “from now on” for what they could still do. If they’d said at the outset that they were writing about a friend, there was no reason to ask who it was. When we skipped a question, its answer stayed unknown.

Take the sentence “They spend a lot of time alone.” A draft might say they spend *more and more* time alone. Suddenly there’s a change over time the writer never mentioned. I also found drafts that switched who had contacted whom, or turned something a friend was considering into a promise. [Examples checked against the source](https://github.com/seonizz/HOP_Biohealth_AI-Challenge/blob/d134a006ba6098afa63ef1477f193375eca36b6f/app/docs/SOURCE_FIDELITY_FIX.md#L21-L33)

To see how often the model caught that kind of slip, I made pairs of drafts that differed on a single fact. I had 360 flawed drafts drawn from 20 fictional cases. Before further training, the 31B model spotted the wrong field and gave both the draft and source values correctly in just 4 cases. Afterward it did that in 285. It still fell short of our overall criteria on this internal test, so we kept the existing model in the app. [Internal evaluation results](https://github.com/seonizz/HOP_Biohealth_AI-Challenge/blob/d134a006ba6098afa63ef1477f193375eca36b6f/ai/docs/review_approval_bias_repair.md#L106-L123)

At the end, there’s a paragraph you can copy, suggestions for what to try, and a few phrases you might want to avoid. I kept a card for the person doing the helping, too. At one point the screen asked the writer for more detail when it was the model that hadn’t managed to produce a draft. I changed it to try again with the answers it already had. Another question was worth asking only if the answer would change the guidance. [The result cards](https://github.com/seonizz/HOP_Biohealth_AI-Challenge/blob/d134a006ba6098afa63ef1477f193375eca36b6f/app/docs/UI_CONTENT_POLICY.md#L58-L60)

In November, Malssi received the **COSS Council Chair’s Award** at the HOP Biohealth AI Challenge championship at the Kimdaejung Convention Center in Gwangju.

![Teams holding their awards onstage at the 2026 CO-SHOW ceremony](../assets/hop-2026/ceremony.jpg)

![The COSS Council Chair’s Award sign, medals, and the event mascot on a table](../assets/hop-2026/medals.jpg)

[Malssi project repository](https://github.com/seonizz/HOP_Biohealth_AI-Challenge)