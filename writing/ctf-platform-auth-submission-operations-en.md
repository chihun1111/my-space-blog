# Why our school CTF site tracks the latest score and completion separately

On the site I built for my school’s CTF, a player’s latest score tells only part of the story.

Published: 2026-11-26

A player can solve all eight challenges in my school’s capture-the-flag competition and still have a two on the scoreboard. Say they come back after finishing and submit just two correct answers. Two is their score for that attempt, and the site still remembers that they finished.

Each challenge gives you a string called a flag. I wanted players to be able to check a few answers while they were still working, so the site scores whatever they hand in that time. Submit three, then just the other five, and the scores are three and five. It takes eight correct flags in one submission to record a finish. Pasting the same flag into several boxes earns credit once. [Submission handling](https://github.com/chihun1111/CTF_KDU/blob/c042607b76563c51f99758901d120d92f2f6b8af/apps/backend/src/submissions/final-submit.service.ts)

On the admin side, those numbers have to tell a consistent story. I save the submission summary, individual results and audit record in one transaction. A perfect score adds the finish and its certificate token to the same write. Open the certificate in two tabs and only the first use goes through. The token lasts five minutes. Getting all eight right again issues a new one. [Certificate token handling](https://github.com/chihun1111/CTF_KDU/blob/c042607b76563c51f99758901d120d92f2f6b8af/apps/backend/src/submissions/clear-certificate-drizzle.store.ts)

## The other number on the dashboard

Even on the same challenge, different players get different flags. I built the submission page with Next.js and the API with NestJS. When a challenge service asks for a flag, its token identifies the challenge and the login session identifies the player. Docker Compose runs the eight challenges in separate containers on a shared network, with Nginx routing requests. They ask the backend for the data they need. PostgreSQL and Redis stay on the internal network. [Flag lookup](https://github.com/chihun1111/CTF_KDU/blob/c042607b76563c51f99758901d120d92f2f6b8af/apps/backend/src/internal/internal-flag.service.ts) · [Compose configuration](https://github.com/chihun1111/CTF_KDU/blob/c042607b76563c51f99758901d120d92f2f6b8af/infra/docker/docker-compose.yml)

Then there’s the online count. PostgreSQL knows who has a valid session. For recent activity I look in Redis, with database records as a fallback. Those two sources cover different stretches of time. I included the source and the number of minutes in the response, so whoever reads the count can tell what it means. [Presence calculation](https://github.com/chihun1111/CTF_KDU/blob/c042607b76563c51f99758901d120d92f2f6b8af/apps/backend/src/presence/online-count.service.ts)

After the first deployment I wrote the restore instructions all the way through logging in as a player and submitting a flag. Restoring the database still leaves you needing the encryption key. The default Nginx configuration accepts HTTP, and a working session with a secure cookie depends on the external HTTPS connection and proxy settings. Rehearsals get their own database because the checks can create users, change permissions and reveal hints. [Operations guide](https://github.com/chihun1111/CTF_KDU/blob/c042607b76563c51f99758901d120d92f2f6b8af/docs/operations.md)

That was the site on November 16, 2026, at commit `c042607`. Before running more instances I still had to decide where they’d share the state held in memory. Isolating challenges further, password resets, migrating encryption keys, and testing with the expected turnout were on the list too.