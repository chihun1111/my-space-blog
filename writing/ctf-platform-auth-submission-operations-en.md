# Why our school CTF site tracks the latest score and completion separately

I’ve deployed the player pages and admin dashboard for my school’s CTF site, and the project is still in progress. I explain how scoring and the online count work, plus the checks I documented for a restored site.

Published: 2026-11-26

I’m still working on a site for my school’s capture-the-flag competition. I’ve built and deployed the player pages and the admin dashboard. For the scoreboard, I had to consider a player getting all eight challenges right, then submitting just two correct answers. In that case, the site shows two for the latest submission and keeps a record of the first full solve.

Each challenge gives the player a string called a flag. I wanted people to be able to check a few answers while they were still working. The site scores each submission on its own and records the first time all eight flags are correct in the same submission. Here’s how that would look for one player submitting the answers below in order.

| Submissions from one player, in order | Scoreboard | Completion record |
| --- | --- | --- |
| Correct flags for challenges 1–3 | 3 | None yet |
| Correct flags for challenges 4–8 | 5 | None yet |
| All eight correct flags together | 8 | First finish recorded |
| Just two correct flags after finishing | 2 | First finish retained |

On the admin dashboard I can see the latest submission and that first finish separately. A player gets credit only once if they paste the same flag into several boxes. [Submission handling](https://github.com/chihun1111/CTF_KDU/blob/c042607b76563c51f99758901d120d92f2f6b8af/apps/backend/src/submissions/final-submit.service.ts)

With separate writes, a failure could leave a submission saved without its completion record. I put the submission summary, individual results and audit record in one transaction. A perfect score adds the finish and its certificate token to that transaction.

The token lasts five minutes and can be used once. If the certificate is opened in two tabs, only the request that first marks the token as used in the database goes through. Getting all eight right again issues a new one. [Certificate token handling](https://github.com/chihun1111/CTF_KDU/blob/c042607b76563c51f99758901d120d92f2f6b8af/apps/backend/src/submissions/clear-certificate-drizzle.store.ts)

## One challenge, different flags for each player

I built the player pages with Next.js and the API with NestJS. When a challenge service asks for a flag, its token identifies the challenge and the login session identifies the player. The API returns the flag for that combination.

Docker Compose runs the eight challenges in separate containers on a shared network, with Nginx routing requests. The challenge containers ask the backend for the data they need. PostgreSQL and Redis stay on the internal network. [Flag lookup](https://github.com/chihun1111/CTF_KDU/blob/c042607b76563c51f99758901d120d92f2f6b8af/apps/backend/src/internal/internal-flag.service.ts) · [Compose configuration](https://github.com/chihun1111/CTF_KDU/blob/c042607b76563c51f99758901d120d92f2f6b8af/infra/docker/docker-compose.yml)

## The online count on the dashboard

Login sessions live in PostgreSQL. Expired sessions and those that have logged out are filtered out when identifying the player making a request. For the admin dashboard’s online count, I count recently active sessions in Redis, falling back to the database records if that count isn’t available.

I had to be careful about what that number suggested. It counts sessions, and it won’t necessarily match the number of people looking at the site right now. Redis and the database also cover different time windows. I included the source and the window in the response so the count could be read with that context. [Presence calculation](https://github.com/chihun1111/CTF_KDU/blob/c042607b76563c51f99758901d120d92f2f6b8af/apps/backend/src/presence/online-count.service.ts)

## What I wrote down after deployment

After the first deployment, I documented the restore procedure, including logging in as a player and submitting a flag after restoring the database. Encrypted data needs the encryption key as well as the database backup. The default Nginx configuration accepts HTTP, while session cookies have Secure enabled, so the external HTTPS connection and proxy settings need to be in place too.

The checks can create users, change permissions and reveal hints. I documented running them against a separate rehearsal database. [Operations guide](https://github.com/chihun1111/CTF_KDU/blob/c042607b76563c51f99758901d120d92f2f6b8af/docs/operations.md)

That was the site on November 16, 2026, at commit `c042607`. Before running more instances I still had to decide where they’d share the state held in memory. Isolating challenges further, password resets, migrating encryption keys, and testing with the expected turnout were on the list too.