# Scoring and completion records on my school CTF site

A player can solve all eight challenges and later submit just two correct answers. The site I’m building keeps that latest score separate from the earlier finish.

Published: 2026-11-26

While building my school’s CTF site, I ran into a case where one score wasn’t enough. A player could get all eight challenges right and then submit just two correct answers. Two would be the score for that attempt, but their earlier finish should still count. I made separate records for the latest submission and the first full solve.

The player pages and admin dashboard are deployed, and I’m still working on the project. This post describes the implementation at commit `c042607`, dated November 16, 2026.

Solving a CTF challenge gives the player a string called a flag. I wanted players to be able to check some answers before collecting all eight. The site scores each submission on its own, recording a completion the first time all eight flags are correct in one submission. For a hypothetical player making these submissions in order, the two records would look like this:

| Submissions from one player, in order | Scoreboard | Completion record |
| --- | --- | --- |
| Correct flags for challenges 1–3 | 3 | None yet |
| Correct flags for challenges 4–8 | 5 | None yet |
| All eight correct flags together | 8 | First finish recorded |
| Just two correct flags after finishing | 2 | First finish retained |

The admin dashboard shows the latest submission and first completion separately too. Repeating the same flag in several fields still counts as one solved challenge. Both rules are in the [submission handler](https://github.com/chihun1111/CTF_KDU/blob/c042607b76563c51f99758901d120d92f2f6b8af/apps/backend/src/submissions/final-submit.service.ts).

## Saving the submission and certificate together

Although the site displays the records separately, it needs to save them together. Otherwise, a failure between writes could leave a submission without its completion record. I put the submission summary, per-challenge results and audit entry in one transaction. A full score adds the completion record and certificate token to that same transaction.

The token lasts five minutes and can be used once. If someone opens the certificate in two tabs, only the request that marks it used in the database first succeeds. Solving all eight challenges again issues a new token. [Certificate token handling](https://github.com/chihun1111/CTF_KDU/blob/c042607b76563c51f99758901d120d92f2f6b8af/apps/backend/src/submissions/clear-certificate-drizzle.store.ts)

Flags are specific to each player. The interface uses Next.js and talks to a NestJS API. When a challenge service requests a flag, the API identifies the challenge through its service token and the player through their login session, then retrieves the flag for that pair. That path is in the [flag lookup code](https://github.com/chihun1111/CTF_KDU/blob/c042607b76563c51f99758901d120d92f2f6b8af/apps/backend/src/internal/internal-flag.service.ts).

Each of the eight challenges has a Docker Compose container, with Nginx routing requests. The challenge containers share a network and ask the backend for the data they need; PostgreSQL and Redis stay on the internal network. [Compose configuration](https://github.com/chihun1111/CTF_KDU/blob/c042607b76563c51f99758901d120d92f2f6b8af/infra/docker/docker-compose.yml)

## The online count and restoring the site

The admin dashboard’s online count isn’t an exact count of people looking at a screen. It counts recently active sessions in Redis, falling back to PostgreSQL records if Redis can’t be read. The two paths also use different time windows for “recent.” I included the source and the number of minutes with the count so the value has some context. [Presence calculation](https://github.com/chihun1111/CTF_KDU/blob/c042607b76563c51f99758901d120d92f2f6b8af/apps/backend/src/presence/online-count.service.ts)

Login sessions themselves live in PostgreSQL. For each request, the site checks the session after excluding expired or logged-out ones. After the first deployment, I wrote a restore procedure that includes logging in as a player and submitting flags to check that this path still works. Reading encrypted data requires the encryption key as well as the database backup. The default Nginx configuration accepts HTTP while session cookies use Secure, so the external HTTPS connection and proxy settings need to agree.

I put those checks in the [Operations guide](https://github.com/chihun1111/CTF_KDU/blob/c042607b76563c51f99758901d120d92f2f6b8af/docs/operations.md), specifying a separate rehearsal database. The checks can create accounts or change hint visibility and admin permissions.

At this commit, several pieces still needed work: sharing in-memory state across instances, isolating challenge networks, resetting passwords and migrating keys. I also still need to check how the site holds up under the traffic of an actual competition.