# Adding per-account progress to my school CTF site

I changed the local version from scoring batches of flags to keeping each account’s solved challenges. These are the scoring and admin changes I checked on November 30.

Published: 2026-11-26

I’m building a site for my school’s CTF competition. Each player gets their own flags, and their submissions appear in the admin dashboard. I kept working on the scoring after putting the player and admin pages on a server. On November 30, I changed the local version to accept one flag at a time and keep a running record of the challenges each account had solved. The project is still in progress.

## From one submission to a player’s progress

It didn’t start with cumulative progress. At commit `c042607`, dated November 16, the site accepted several flags together and counted only the correct answers in that submission. Someone who had solved all eight could submit just two again and get a latest score of two. I kept the first completion separately so that earlier finish wouldn’t disappear.

The November 30 version has a field for one flag. A correct answer stays on the account, and solving another challenge adds to that progress. Wrong answers and repeated correct flags don’t take anything away. The difference looks like this:

| Answers submitted in order | November 16: score for that submission | November 30: accumulated solves |
| --- | --- | --- |
| Flags for challenges 1–3 | 3 when sent together | 3 after sending them individually |
| Then flags for challenges 4–8 | 5 when sent together; no completion yet | 8 after sending them individually; first completion |
| Two previously solved flags again | Latest score becomes 2 when sent together | Remains 8 after both repeated submissions |

That count doesn’t live only in the browser. The backend reads the account’s correct answers from the database and counts distinct challenges. It locks the account row before reading and saving progress, so simultaneous submissions from different tabs can see the preceding solve.

The [older submission handler](https://github.com/chihun1111/CTF_KDU/blob/c042607b76563c51f99758901d120d92f2f6b8af/apps/backend/src/submissions/final-submit.service.ts) still shows the version that accepted several flags together. The November 30 changes described here come from the later local working copy.

## After the last correct flag

The submission summary and audit entry are saved in one transaction. A matching flag adds a per-challenge correct-answer record to it as well. When a player solves the eighth challenge for the first time, the completion record and certificate token are saved with them. Otherwise, a failure partway through could leave a submission without its completion record.

The certificate token lasts five minutes and can be used once. With two tabs open, only the request that marks it used in the database first succeeds. The older version issued another token if the player resubmitted all eight correct answers. In the November 30 version, repeated flags don’t issue one: the first correct answer to the last unsolved challenge opens the certificate. The one-use handling is also visible in the [earlier certificate code](https://github.com/chihun1111/CTF_KDU/blob/c042607b76563c51f99758901d120d92f2f6b8af/apps/backend/src/submissions/clear-certificate-drizzle.store.ts).

I also split the admin interface into an overview, participant accounts, submissions, completions, hint release, system status and audit logs. Looking up a participant brings up their solved challenges, first-solve times and recent session activity. I created a test account with two solved challenges to check how progress appeared on the account page.

The local deployment log records a successful admin login and checks of the operations, account and submission pages. All eight challenge health endpoints passed, and the shared script for reporting activity was being served. These were checks in the development environment. They don’t establish how the site behaves with participants in a real competition.

## Challenge services and operations

The player interface uses Next.js and the API uses NestJS. When a challenge service requests a flag, the API identifies the challenge through its service token and the player through their login session. Players solving the same challenge still receive different flags. [Flag lookup code](https://github.com/chihun1111/CTF_KDU/blob/c042607b76563c51f99758901d120d92f2f6b8af/apps/backend/src/internal/internal-flag.service.ts)

Each of the eight challenges has a Docker Compose container, with Nginx routing requests. The challenge containers share a network and request the data they need from the backend. PostgreSQL and Redis are on the internal network. [Compose configuration](https://github.com/chihun1111/CTF_KDU/blob/c042607b76563c51f99758901d120d92f2f6b8af/infra/docker/docker-compose.yml)

The admin dashboard’s online count isn’t an exact count of people looking at the page. It counts recently active sessions in Redis and falls back to PostgreSQL records if Redis can’t be read. The two paths use different time windows, so I included the source and the number of minutes alongside the count. [Presence calculation as of November 16](https://github.com/chihun1111/CTF_KDU/blob/c042607b76563c51f99758901d120d92f2f6b8af/apps/backend/src/presence/online-count.service.ts)

Login sessions live in PostgreSQL, and requests exclude expired or logged-out sessions. In the restore procedure I wrote after the first deployment, I included logging in and submitting a flag after restoring the database. Encrypted data needs the encryption key as well as the database backup. The default Nginx configuration accepts HTTP while session cookies use Secure, so the external HTTPS connection and proxy settings need to agree too.

The [Operations guide](https://github.com/chihun1111/CTF_KDU/blob/c042607b76563c51f99758901d120d92f2f6b8af/docs/operations.md) calls for a separate rehearsal database because the checks can create accounts or change hint visibility and admin permissions. That version of the guide also lists shared state across instances, separate challenge networks, password resets and key migration tools as follow-up work. The local checks don’t establish how the site will hold up under competition traffic; that still needs more work.