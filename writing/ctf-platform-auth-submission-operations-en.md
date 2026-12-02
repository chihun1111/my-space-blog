# Adding per-account progress to my school CTF site

I changed the local CTF site so a player can submit a single flag and keep each solve on their account. In the November 16 version, sending a second batch could change the latest score.

Record date: 2026-11-30

I’m building a site for my school’s CTF competition. Each player gets their own flags, and each submission leaves a record in the admin dashboard. I’ve put the player and admin pages on a server. The change I finished locally on November 30 is about what happens to a score after the next submission.

## From one submission to a player’s progress

In the November 16 version, commit `c042607`, a player could submit several flags at once. Each submission had its own score. If someone sent all eight correct flags and then sent just two again, their latest score would drop to two. The first completion was stored separately, so they’d keep credit for finishing.

The form I’m testing locally now accepts one flag at a time. A correct answer stays on the account, and solving another challenge adds to that progress. Wrong or repeated flags leave the count alone. Here’s what each version does with the same sequence of answers.

| Answers submitted in order | November 16: score for that submission | November 30: accumulated solves |
| --- | --- | --- |
| Flags for challenges 1–3 | 3 when sent together | 3 after sending them individually |
| Then flags for challenges 4–8 | 5 when sent together; no completion yet | 8 after sending them individually; first completion |
| Two previously solved flags again | Latest score becomes 2 when sent together | Remains 8 after both repeated submissions |

That count doesn’t live only in the browser. The backend reads the account’s correct answers from the database and counts distinct challenges. It locks the account row before reading and saving progress, so simultaneous submissions from different tabs can see the preceding solve.

The [submission handler on GitHub](https://github.com/chihun1111/CTF_KDU/blob/c042607b76563c51f99758901d120d92f2f6b8af/apps/backend/src/submissions/final-submit.service.ts) shows the batch version from November 16. The single-flag version is the change I’ve been working on locally.

## After the last correct flag

The submission summary and audit entry are saved in one transaction. A matching flag adds a per-challenge correct-answer record to it as well. When a player solves the eighth challenge for the first time, the completion record and certificate token are saved with them. Otherwise, a failure partway through could leave a submission without its completion record.

The certificate token lasts five minutes and can be used once. With two tabs open, only the request that marks it used in the database first succeeds. The older version issued another token if the player resubmitted all eight correct answers. In the local version, repeating a solved flag won’t issue a token. Solving the last outstanding challenge opens the certificate. The one-use handling is also visible in the [earlier certificate code](https://github.com/chihun1111/CTF_KDU/blob/c042607b76563c51f99758901d120d92f2f6b8af/apps/backend/src/submissions/clear-certificate-drizzle.store.ts).

I also split the admin interface into an overview, participant accounts, submissions, completions, hint release, system status and audit logs. Looking up a participant brings up their solved challenges, first-solve times and recent session activity. I created a test account with two solved challenges to check how progress appeared on the account page.

After the local deployment I checked the admin login and the operations, account and submission pages. All eight challenge services answered their health checks, and the server was serving the shared script that reports activity. I used a test account for this check. The competition project is still in development.

## Challenge services and operations

The player interface uses Next.js and the API uses NestJS. When a challenge service requests a flag, the API identifies the challenge through its service token and the player through their login session. Players solving the same challenge still receive different flags. [Flag lookup code](https://github.com/chihun1111/CTF_KDU/blob/c042607b76563c51f99758901d120d92f2f6b8af/apps/backend/src/internal/internal-flag.service.ts)

Each of the eight challenges has a Docker Compose container, with Nginx routing requests. The challenge containers share a network and request the data they need from the backend. PostgreSQL and Redis are on the internal network. [Compose configuration](https://github.com/chihun1111/CTF_KDU/blob/c042607b76563c51f99758901d120d92f2f6b8af/infra/docker/docker-compose.yml)

The admin dashboard’s online count isn’t an exact count of people looking at the page. It counts recently active sessions in Redis and falls back to PostgreSQL records if Redis can’t be read. The two paths use different time windows, so I included the source and the number of minutes alongside the count. [Presence calculation as of November 16](https://github.com/chihun1111/CTF_KDU/blob/c042607b76563c51f99758901d120d92f2f6b8af/apps/backend/src/presence/online-count.service.ts)

Login sessions live in PostgreSQL, and requests exclude expired or logged-out sessions. In the restore procedure I wrote after the first deployment, I included logging in and submitting a flag after restoring the database. Encrypted data needs the encryption key as well as the database backup. The default Nginx configuration accepts HTTP while session cookies use Secure, so the external HTTPS connection and proxy settings need to agree too.

The [Operations guide](https://github.com/chihun1111/CTF_KDU/blob/c042607b76563c51f99758901d120d92f2f6b8af/docs/operations.md) calls for a separate rehearsal database because the checks can create accounts or change hint visibility and admin permissions. That version of the guide also lists shared state across instances, separate challenge networks, password resets and key migration tools as follow-up work. I still need to check how it holds up under competition traffic.