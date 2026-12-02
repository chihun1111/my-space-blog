# Building Malssi for the HOP Biohealth AI Challenge

Counseling transcripts could tell us what someone had said. They couldn’t tell us what a worried friend had actually seen. That gap changed how I put the training data together.

Published: 2026-11-26

Sometimes I open a chat to reach out to a friend who’s having a hard time, type “Hang in there,” and have no idea what to write next. I kept coming back to that moment while preparing for HOP.

The competition started with a question about recognizing signs of depression, addiction, and anxiety in counseling conversations. I wanted **Malssi** to help people trying to support a friend or family member. On Team Ssiat, I was responsible for the overall project plan and the AI model. Whether I was preparing the data or deciding which model tasks could run in parallel, I kept wondering: after someone has explained their situation, will they get even one sentence that sounds like something they would say?

![Participants seated around tables beneath the HOP Biohealth AI Challenge championship banner](../assets/hop-2026/championship.jpg)

## Rebuilding the training data for the preliminary round

I started by arranging real counseling transcripts by speaker and turn. Each training example gave the model the conversation so far and used the counselor’s next response as the answer to learn from.

But a transcript couldn’t tell me what a friend had witnessed, what they’d heard secondhand, or how much help they could offer. I wrote fictional cases from the perspective of a friend or family member, keeping observations separate from guesses and from details they later corrected.

I changed how I selected the material, too. Choosing short examples favored the beginnings of conversations, so I checked how much of the later dialogue survived. For the fictional cases, I split the cases into training and validation sets *before* generating questions and cards. Otherwise the model might encounter a familiar story during evaluation, just worded differently. [How we split the data](https://github.com/seonizz/HOP_Biohealth_AI-Challenge/blob/d134a006ba6098afa63ef1477f193375eca36b6f/docs/model_training_review_2026-11-01/01_%ED%95%99%EC%8A%B5_%EB%8D%B0%EC%9D%B4%ED%84%B0_%EA%B5%AC%EC%84%B1.md)

## Six questions we reworded for the next round

I went through the questions with design notes informed by a counselor’s advice. One asked what kind of help the other person wanted. That assumes they want help in the first place. Here’s how we rephrased it:

> Has the other person said there’s anything they’d like you to do about this, or anything they’d rather you didn’t do?

We added “so far” to questions about things the user had done and “from now on” to questions about what they could do. If someone had already explained their relationship, we skipped that question. If an answer wouldn’t change the guidance, we skipped that one too. Anything we hadn’t asked about stayed unknown. [The questions before and after](https://github.com/seonizz/HOP_Biohealth_AI-Challenge/blob/d134a006ba6098afa63ef1477f193375eca36b6f/app/docs/QUESTIONNAIRE_V3_1.md#L13-L18)

## “A lot of time alone” and “more and more time alone”

“They spend a lot of time alone” sounds close to “They’re spending more and more time alone.” But the second sentence adds a change over time that the user never mentioned. I also saw drafts swap who had contacted whom or turn something the user was thinking about doing into a promise they’d already made. [Examples checked against the source](https://github.com/seonizz/HOP_Biohealth_AI-Challenge/blob/d134a006ba6098afa63ef1477f193375eca36b6f/app/docs/SOURCE_FIDELITY_FIX.md#L21-L33)

To catch those mistakes, I made pairs of drafts that differed in one fact. The model had to identify the incorrect detail, say what the draft claimed, and recover what the source actually said. We compared two versions of the 31B model on 360 drafts containing errors, all variations on 20 fictional cases. The earlier version got all three details right in 4 drafts. The revised version did so in 285. It still fell short of the overall criteria, so we kept the existing model in the app. [Internal evaluation results](https://github.com/seonizz/HOP_Biohealth_AI-Challenge/blob/d134a006ba6098afa63ef1477f193375eca36b6f/ai/docs/review_approval_bias_repair.md#L106-L123)

## A sentence someone could send

I put the suggested words in one paragraph that could be copied as is. We placed things to try alongside phrases to avoid, and kept a card for the person offering support. Looking out for someone can wear you down, too. [The result cards](https://github.com/seonizz/HOP_Biohealth_AI-Challenge/blob/d134a006ba6098afa63ef1477f193375eca36b6f/app/docs/UI_CONTENT_POLICY.md#L58-L60)

Once, the model failed to produce a usable draft and the screen asked the user to explain more. They’d already done their part. I changed it so the model would try writing again with the answers it had. We’d ask another question only if the answer could change the guidance.

Looking back, this is where I spent the most time: making sure someone who had taken the trouble to explain a difficult situation could leave with words of their own, without having to tell the whole story twice.

## The ceremony in Gwangju

In November, Team Ssiat received the COSS Council Chair’s Award (COSS 협의회장상) for Malssi at the HOP Biohealth AI Challenge championship, held at the Kimdaejung Convention Center in Gwangju.

![Teams holding their awards onstage at the 2026 CO-SHOW ceremony](../assets/hop-2026/ceremony.jpg)

![The COSS Council Chair’s Award sign, medals, and the event mascot on a table](../assets/hop-2026/medals.jpg)

[Team Ssiat’s Malssi project](https://github.com/seonizz/HOP_Biohealth_AI-Challenge)
