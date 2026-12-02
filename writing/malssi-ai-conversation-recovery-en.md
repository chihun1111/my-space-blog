# How Malssi helps a friend find the words to say

Malssi is for family members and friends of someone going through a hard time. I was responsible for planning the service, preparing its training data, and organizing how the model tasks ran.

Published: 2026-11-26

Malssi starts with a family member or friend describing what happened. They can write down what they heard and what they’ve already tried. The service uses those details to suggest something they could say and a few things they could do. My project at the HOP Biohealth AI Challenge grew out of work on signs of depression, addiction, or anxiety in counseling conversations. I wanted Malssi to be useful to the family and friends of the person going through it.

![Participants seated around tables beneath the HOP Biohealth AI Challenge championship banner](../assets/hop-2026/championship.jpg)

For the preliminary round, I arranged real counseling transcripts by speaker and turn so the model could read the conversation up to a given point and learn the counselor’s next response. The transcripts alone couldn’t tell me which details a friend had seen firsthand. I wrote fictional cases from a family member’s or friend’s perspective, distinguishing what they had observed from what they had guessed, heard secondhand, or corrected later.

Choosing shorter records left too much material from early in a session. When I revised the selection, I checked how much of the later conversation was still there. I split the fictional cases into training and validation sets before making questions or cards from them, so material from the same case stayed together. [How we split the data](https://github.com/seonizz/HOP_Biohealth_AI-Challenge/blob/d134a006ba6098afa63ef1477f193375eca36b6f/docs/model_training_review_2026-11-01/01_%ED%95%99%EC%8A%B5_%EB%8D%B0%EC%9D%B4%ED%84%B0_%EA%B5%AC%EC%84%B1.md)

I also worked out which requests could run in parallel. In a test with four fictional cases, the model started writing the next question while it was still summarizing the situation. Reviews waited until the drafts were complete. [Model execution settings](https://github.com/seonizz/HOP_Biohealth_AI-Challenge/blob/d134a006ba6098afa63ef1477f193375eca36b6f/app/docs/PARALLEL_TURN_LOCAL_VERIFICATION.md#L23-L33)

For the finals, I revised the wording of six questions using a design informed by a counselor’s advice. One asked about the other person’s wishes. I changed the wording so it left open whether they had asked for help at all. [The questions before and after](https://github.com/seonizz/HOP_Biohealth_AI-Challenge/blob/d134a006ba6098afa63ef1477f193375eca36b6f/app/docs/QUESTIONNAIRE_V3_1.md#L13-L18)

> Has the other person said there’s anything they’d like you to do, or anything they’d like you to avoid?

I added “so far” when asking what the writer had already done and “from now on” when asking what they could do. If they’d already explained who was involved, Malssi skipped the relationship question. Anything the writer hadn’t been asked stayed unknown.

I looked for the same care with facts in the model’s drafts. “They spend a lot of time alone” can turn into “They’re spending more and more time alone.” That second sentence adds a change over time the writer never mentioned. I also checked for drafts that swapped who had contacted whom or turned something the writer was considering into a promise. [Examples checked against the source](https://github.com/seonizz/HOP_Biohealth_AI-Challenge/blob/d134a006ba6098afa63ef1477f193375eca36b6f/app/docs/SOURCE_FIDELITY_FIX.md#L21-L33)

To test this, I made pairs of drafts that differed on one fact. In an internal evaluation with 360 flawed drafts derived from 20 fictional cases, the 31B model identified the wrong field and both the draft and source values in 4 cases before further training and 285 afterward. The revised model still fell short of the overall evaluation criteria, so the app kept its existing model. [Internal evaluation results](https://github.com/seonizz/HOP_Biohealth_AI-Challenge/blob/d134a006ba6098afa63ef1477f193375eca36b6f/ai/docs/review_approval_bias_repair.md#L106-L123)

On the results screen, the suggested message fits in one paragraph and can be copied. Actions to try sit alongside expressions to avoid, and there’s a card for the person offering support, too. When drafting failed, I changed the workflow to try again with the answers it already had. It would ask for another detail only if the answer could change the guidance. [The result cards](https://github.com/seonizz/HOP_Biohealth_AI-Challenge/blob/d134a006ba6098afa63ef1477f193375eca36b6f/app/docs/UI_CONTENT_POLICY.md#L58-L60)

In November, Malssi received the **COSS Council Chair’s Award** at the HOP Biohealth AI Challenge championship at the Kimdaejung Convention Center in Gwangju.

![Teams holding their awards onstage at the 2026 CO-SHOW ceremony](../assets/hop-2026/ceremony.jpg)

![The COSS Council Chair’s Award sign, medals, and the event mascot on a table](../assets/hop-2026/medals.jpg)

[Malssi project repository](https://github.com/seonizz/HOP_Biohealth_AI-Challenge)