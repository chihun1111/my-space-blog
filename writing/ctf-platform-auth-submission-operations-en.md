# Why my school’s CTF site tracks scores and completion separately

A player who solved all eight challenges can submit just two answers later. Their latest score drops to two, but they still finished the competition.

Published: 2026-11-26

What should the scoreboard show if a player gets all eight challenges right, then submits just two correct answers? On the site I built for my school’s capture-the-flag competition, the score changes to two. The player is still marked as having completed the competition. That one number on the scoreboard meant keeping track of two different events.

## The latest score and the completion record

In a CTF, you solve a challenge to find a string called a *flag*, then submit it as your answer. I wanted people to be able to check their progress, so the site accepts partial submissions. It scores the latest submission and marks the competition complete when someone gets all eight right in one go.

| Submission | Correct answers shown | Finish status |
| --- | ---: | --- |
| Only the correct flags for challenges 1–3 | 3 | Not yet |
| Then only the correct flags for challenges 4–8 | 5 | Not yet |
| All eight correct flags together | 8 | Finished |
| Two correct flags after finishing | 2 | Still finished |

Three correct answers on one attempt and the other five on the next don’t count as completing the competition. Once a player has finished, though, a later submission shouldn’t undo it. The admin page shows the latest score and the completion record separately.

The submission summary, results for each challenge, and audit record are saved in one database transaction. A perfect submission also saves the completion record and its certificate token in that transaction. A write failure shouldn’t leave half a result behind. Entering the same flag in several slots only counts once. [Submission handling](https://github.com/chihun1111/CTF_KDU/blob/c042607b76563c51f99758901d120d92f2f6b8af/apps/backend/src/submissions/final-submit.service.ts)

A certificate token is valid for five minutes and can be used once. Even if the player opens the page in two tabs, only the request that first marks the token as used in the database succeeds. Submitting all eight correct flags again gives them a fresh token. [Certificate token handling](https://github.com/chihun1111/CTF_KDU/blob/c042607b76563c51f99758901d120d92f2f6b8af/apps/backend/src/submissions/clear-certificate-drizzle.store.ts)

## Same challenge, different flags

When a challenge service requests a flag, the backend checks both its service token and the player’s login session. The token identifies the challenge, and the session identifies the player. Together they determine which flag comes back. [Flag lookup](https://github.com/chihun1111/CTF_KDU/blob/c042607b76563c51f99758901d120d92f2f6b8af/apps/backend/src/internal/internal-flag.service.ts)

I built the frontend in Next.js and the API in NestJS. Docker Compose runs each of the eight challenges in its own container, with Nginx routing incoming requests. PostgreSQL and Redis sit on the internal network. The challenge containers share a network, but they don’t get the production database password. They ask the backend for the data they need. [Compose configuration](https://github.com/chihun1111/CTF_KDU/blob/c042607b76563c51f99758901d120d92f2f6b8af/infra/docker/docker-compose.yml)

## What the admin page means by “online”

Login checks use sessions stored in PostgreSQL, where expired and logged-out sessions are excluded. The number shown on the dashboard answers a different question. It counts sessions with recent activity in Redis, falling back to database records when the Redis count is unavailable.

The two sources use different time windows for “recent.” A bare number looks like a count of people watching the screen right now. I included the source and the length of the window in the response so it was clear what had been counted. [Presence calculation](https://github.com/chihun1111/CTF_KDU/blob/c042607b76563c51f99758901d120d92f2f6b8af/apps/backend/src/presence/online-count.service.ts)

## After deployment

Writing the restart instructions brought up a question about recovery: what else would I need besides the database backup? Encrypted data still needs its key, and the existing data needs to be migrated when that key changes. On the network side, the default Nginx setup accepts HTTP while the session cookie has the `Secure` flag. The external HTTPS endpoint and the client IP forwarded by the proxy both matter.

The operations guide calls for a separate rehearsal database. The checks create test accounts and can change admin permissions or reveal hints. After a restore, the guide calls for checking both login and flag submission. [Operations guide](https://github.com/chihun1111/CTF_KDU/blob/c042607b76563c51f99758901d120d92f2f6b8af/docs/operations.md)

This was the state of the site on November 16, at commit `c042607`, after the first deployment. Before running multiple backend or challenge instances, I’d need to decide where to share the state currently held in memory. Finer network isolation between challenges, password resets, a key migration tool, and load testing for the expected turnout were still on the list.
