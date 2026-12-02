# Programs on my home server and projects for competitions

I use WOL and Immich every day. Alongside them are Discord bots I had to fix and competition projects I’ve been working on.

Record date: 2026-12-02

I use two things on my home server every day: the WOL portal for my PC and Immich, the photo app on my NAS. These days, when I build a program with AI, I put it on my home server and try it myself. The portal controls the power on my home PC. For the machine with both Windows and Ubuntu installed, I added a [button to select Ubuntu for just the next boot](https://chihun1111.github.io/my-space-blog/posts/wol-power-portal-en/).

On the same [home server](https://chihun1111.github.io/my-space-blog/posts/homelab-things-i-built-en/), TrueNAS holds my photos, and for a while a separate VM ran Minecraft. I reach the development VM using [SSH over Tailscale](https://chihun1111.github.io/my-space-blog/posts/tailscale-ssh-homelab-en/).

Getting a program onto the server doesn’t always get it working. Once, [all six of my Discord bots were online but none answered in chat](https://chihun1111.github.io/my-space-blog/posts/hermes-development-vm-en/). Slash commands worked; ordinary messages had no handler. After fixing that, I still had to make several changes to get Codex’s answer back to the channel where I’d asked. After fixing the Codex CLI call, a synthetic calculation request returned `4`.

I’m also building a site for my school’s CTF competition. The first version scored each submission on its own and kept the first completion separately. On November 30, I changed the local version to accumulate solved challenges on each account. I also split the [CTF site](./ctf-platform-auth-submission-operations-en.md)’s admin pages into participant accounts, submissions, completions and other sections. After deploying that version locally, I checked a test account’s progress and the health of all eight challenge services.

For HOP, I joined Team Ssiat to make **Malssi**. A friend or relative who can’t find the words to reach out can describe the situation and get a message to send and something to try. I was responsible for the overall plan and the models. Counseling transcripts didn’t tell us much about what that friend had seen or heard secondhand, so I made separate fictional cases from their perspective. I also arranged the model requests, including which could run in parallel.

When something goes wrong in these projects, I try to explain it before following the code to check my reasoning. At nineteen I went looking for somewhere to learn programming and [first studied C at 42 Gyeongsan’s Piscine](./42-gyeongsan-piscine-first-c-en.md). I still follow pointers through code the way I learned to there. It was also where I became interested in algorithms.