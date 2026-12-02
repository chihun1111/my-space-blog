# Why our school CTF site tracks the latest score and completion separately

I built and deployed the site for our school CTF. Here’s how I scored eight challenges, counted active sessions on the admin dashboard, and documented the login and submission checks to run after a restore.

Published: 2026-11-26

For my school’s capture-the-flag competition, I built the player pages and the admin dashboard and deployed the site. The scoreboard gave me a small design problem. Someone who’d solved all eight challenges could come back and submit just two correct answers. They had two right this time, but they’d already finished the competition. I wanted both of those things to be visible.

Each challenge gives the player a string called a flag. I wanted people to be able to check a few answers while they were still working. The site scores each submission on its own and records the first time all eight flags are correct in the same submission.

| Submissions from one player, in order | Scoreboard | Completion record |
| --- | --- | --- |
| Correct flags for challenges 1–3 | 3 | None yet |
| Correct flags for challenges 4–8 | 5 | None yet |
| All eight correct flags together | 8 | First finish recorded |
| Just two correct flags after finishing | 2 | First finish retained |

On the admin dashboard I can see the latest submission and that first finish separately. A player gets credit only once if they paste the same flag into several boxes. [Submission handling](https://github.com/chihun1111/CTF_KDU/blob/c042607b76563c51f99758901d120d92f2f6b8af/apps/backend/src/submissions/final-submit.service.ts)

On the admin side, those numbers have to tell a consistent story. I save the submission summary, individual results and audit record in one transaction. A perfect score adds the finish and its certificate token to the same write. Open the certificate in two tabs and only the first use goes through. The token lasts five minutes. Getting all eight right again issues a new one. [Certificate token handling](https://github.com/chihun1111/CTF_KDU/blob/c042607b76563c51f99758901d120d92f2f6b8af/apps/backend/src/submissions/clear-certificate-drizzle.store.ts)

## One challenge, different flags for each player

Even on the same challenge, different players get different flags. I built the submission page with Next.js and the API with NestJS. When a challenge service asks for a flag, its token identifies the challenge and the login session identifies the player. Docker Compose runs the eight challenges in separate containers on a shared network, with Nginx routing requests. They ask the backend for the data they need. PostgreSQL and Redis stay on the internal network. [Flag lookup](https://github.com/chihun1111/CTF_KDU/blob/c042607b76563c51f99758901d120d92f2f6b8af/apps/backend/src/internal/internal-flag.service.ts) · [Compose configuration](https://github.com/chihun1111/CTF_KDU/blob/c042607b76563c51f99758901d120d92f2f6b8af/infra/docker/docker-compose.yml)

## The online count on the dashboard

Then there’s the online count. PostgreSQL knows who has a valid session. For recent activity I look in Redis, with database records as a fallback. Those two sources cover different stretches of time. I included the source and the number of minutes in the response, so whoever reads the count can tell what it means. [Presence calculation](https://github.com/chihun1111/CTF_KDU/blob/c042607b76563c51f99758901d120d92f2f6b8af/apps/backend/src/presence/online-count.service.ts)

## What I wrote down after deployment

After the first deployment I wrote the restore instructions all the way through logging in as a player and submitting a flag. Restoring the database still leaves you needing the encryption key. The default Nginx configuration accepts HTTP, and a working session with a secure cookie depends on the external HTTPS connection and proxy settings. Rehearsals get their own database because the checks can create users, change permissions and reveal hints. [Operations guide](https://github.com/chihun1111/CTF_KDU/blob/c042607b76563c51f99758901d120d92f2f6b8af/docs/operations.md)

That was the site on November 16, 2026, at commit `c042607`. Before running more instances I still had to decide where they’d share the state held in memory. Isolating challenges further, password resets, migrating encryption keys, and testing with the expected turnout were on the list too.