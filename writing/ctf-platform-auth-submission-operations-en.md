# How my school’s CTF site scores eight challenges

A player can finish all eight challenges, submit just two correct flags later, and see a score of two. The finish still stands.

Published: 2026-11-26

Solving a challenge in my school’s capture-the-flag competition gives you a string called a flag. On the submission site I built, you can turn in just a few. If you submit the first three correct flags, then come back with only the other five, the scoreboard goes from three to five. It counts what you handed in that time.

Get all eight right together and the site records a finish. Now you can submit just two correct answers, see your score drop to two, and still have that finish on record. The admin page shows both.

Behind the scenes, each submission goes into the database in a single transaction. The summary, the results for each challenge and the audit record go in together. A perfect score adds the finish record and a certificate token. Pasting one flag into several slots only earns credit once. [Submission handling](https://github.com/chihun1111/CTF_KDU/blob/c042607b76563c51f99758901d120d92f2f6b8af/apps/backend/src/submissions/final-submit.service.ts)

The certificate token lasts five minutes and works once. If two tabs try to use it at the same time, the first request to record its use in the database gets through. A player can get a fresh token by submitting all eight correct flags again. [Certificate token handling](https://github.com/chihun1111/CTF_KDU/blob/c042607b76563c51f99758901d120d92f2f6b8af/apps/backend/src/submissions/clear-certificate-drizzle.store.ts)

## The same challenge gives different players different flags

When a challenge service asks for a flag, the backend needs two pieces of information. The service token tells it which challenge is asking. The login session tells it who’s playing. It uses the pair to look up the flag. [Flag lookup](https://github.com/chihun1111/CTF_KDU/blob/c042607b76563c51f99758901d120d92f2f6b8af/apps/backend/src/internal/internal-flag.service.ts)

Players submit answers through a Next.js interface backed by a NestJS API. Nginx routes the requests, and Docker Compose runs the eight challenges in separate containers. Those containers share a network and ask the backend for what they need. They don’t hold the production database password. PostgreSQL and Redis stay on the internal network. [Compose configuration](https://github.com/chihun1111/CTF_KDU/blob/c042607b76563c51f99758901d120d92f2f6b8af/infra/docker/docker-compose.yml)

On the admin page, the online count is a count of recently active sessions. PostgreSQL tells the site whether a login is valid. For recent activity, the first place it looks is Redis. If that count is unavailable, it uses database records, which cover a different time window. I included the source and the number of minutes in the response so the count could be read either way. [Presence calculation](https://github.com/chihun1111/CTF_KDU/blob/c042607b76563c51f99758901d120d92f2f6b8af/apps/backend/src/presence/online-count.service.ts)

The restore instructions go all the way through signing in and submitting a flag. Getting that far takes more than a database backup. The encrypted data still needs its key, and changing keys means migrating that data. The session cookie has the `Secure` flag while the default Nginx setup uses HTTP, so the guide also covers the external HTTPS connection and the IP forwarded by the proxy. Rehearsals get their own database because the checks can create test accounts, change permissions and reveal hints. [Operations guide](https://github.com/chihun1111/CTF_KDU/blob/c042607b76563c51f99758901d120d92f2f6b8af/docs/operations.md)

This is where things stood after the first deployment, at commit `c042607` on November 16, 2026. Running multiple instances would mean deciding how they share the state held in memory. Network isolation between challenges, password resets, a key migration tool and a load test for the expected turnout were still to come.
