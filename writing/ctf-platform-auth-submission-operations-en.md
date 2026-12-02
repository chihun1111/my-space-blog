# How my school’s CTF site scores eight challenges

The scoreboard shows the latest submission. The site also remembers whether a player has ever submitted all eight correct answers together.

Published: 2026-11-26

The site I built for my school’s capture-the-flag competition accepts partial submissions. Each challenge gives the player a string called a flag. The site scores the flags in the current submission. For example, if a player submits the first three correct flags and later submits only the other five, the scoreboard goes from three to five.

Getting all eight right in one submission creates a completion record. If the player later submits just two correct flags, their latest score becomes two and the first finish stays on record. The admin page shows both.

A single database transaction saves the submission summary, each challenge result and the audit record. A perfect score adds the completion record and a certificate token to the same transaction. A flag entered in several slots only earns credit once. [Submission handling](https://github.com/chihun1111/CTF_KDU/blob/c042607b76563c51f99758901d120d92f2f6b8af/apps/backend/src/submissions/final-submit.service.ts)

A certificate token is valid for five minutes and can be used once. If two tabs request a certificate with the same token, only the request that first marks it used in the database succeeds. Submitting all eight correct flags again produces a fresh token. [Certificate token handling](https://github.com/chihun1111/CTF_KDU/blob/c042607b76563c51f99758901d120d92f2f6b8af/apps/backend/src/submissions/clear-certificate-drizzle.store.ts)

## A flag belongs to one player and one challenge

Players solving the same challenge get different flags. When a challenge service requests a flag, the backend identifies the challenge from its service token and the player from their login session. It returns the flag for that pair. [Flag lookup](https://github.com/chihun1111/CTF_KDU/blob/c042607b76563c51f99758901d120d92f2f6b8af/apps/backend/src/internal/internal-flag.service.ts)

I used Next.js for the player interface and NestJS for the API. Docker Compose runs each of the eight challenges in its own container, with Nginx routing incoming requests. PostgreSQL and Redis are on the internal network. The challenge containers share a network and request the data they need from the backend without holding the production database password. [Compose configuration](https://github.com/chihun1111/CTF_KDU/blob/c042607b76563c51f99758901d120d92f2f6b8af/infra/docker/docker-compose.yml)

The online count on the admin page measures recent session activity. Login checks use valid sessions in PostgreSQL. The activity count comes from Redis, with a fallback to database records if the Redis count is unavailable. The two sources use different time windows, so the response includes the source and the number of minutes covered. [Presence calculation](https://github.com/chihun1111/CTF_KDU/blob/c042607b76563c51f99758901d120d92f2f6b8af/apps/backend/src/presence/online-count.service.ts)

The operations guide calls for checking login and submission after a restore. Reading encrypted data requires both the database backup and its key, and changing that key requires migrating the existing data. The default Nginx configuration uses HTTP while the session cookie has the `Secure` flag, so the guide covers the external HTTPS connection and the IP forwarded by the proxy. Rehearsals use a separate database because the checks can create test accounts, change permissions and reveal hints. [Operations guide](https://github.com/chihun1111/CTF_KDU/blob/c042607b76563c51f99758901d120d92f2f6b8af/docs/operations.md)

This was the implementation after the first deployment, at commit `c042607` on November 16, 2026. Open items at that point included sharing in-memory state across instances, isolating the challenge networks, password resets, a key migration tool and load testing for the expected number of players.
