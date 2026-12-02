# AI로 만들어 보고, 집에 있는 서버에서 돌려 봐요

집에서 쓰는 프로그램과 대회에서 만든 말씨, 학교 CTF 사이트 이야기를 모았어요.

작성일: 2026-11-26

컴퓨터공학을 전공하고 있어요. 요즘은 AI로 프로그램을 만들고 집에 있는 서버에 올려 써 봐요. 밖에서 PC를 켤 때 쓰는 웹페이지도 만들었어요. Proxmox에는 NAS와 게임 서버를 올려 뒀고요. [전원 버튼 대신 쓰는 웹페이지](https://chihun1111.github.io/my-space-blog/posts/wol-power-portal/) · [홈서버 구성](https://chihun1111.github.io/my-space-blog/posts/homelab-things-i-built/)

서버를 쓰다 보면 작동하는지 직접 확인할 일이 생겨요. Discord 봇 여섯 개가 전부 온라인으로 표시되는데 채팅에는 하나도 답하지 않은 적이 있어요. 그때 확인한 내용과 개발용 VM에 SSH로 접속한 기록을 각각 남겼어요. [Discord 봇이 답하지 않았던 날](https://chihun1111.github.io/my-space-blog/posts/hermes-development-vm/) · [Tailscale로 개발용 VM에 접속한 기록](https://chihun1111.github.io/my-space-blog/posts/tailscale-ssh-homelab/)

HOP 대회에서 만든 **말씨**는 힘들어하는 사람의 가족이나 친구가 상황을 설명하면 건넬 말과 해볼 행동을 제안하는 서비스예요. 저는 전체 기획과 모델을 맡았어요. 실제 상담 대화를 화자와 발화 순서에 맞춰 정리했고, 가족과 친구의 시점에서 가상 사례도 만들었어요. 모델 작업을 어떤 순서로 실행하고 어느 단계에서 병렬로 처리할지도 구성했어요. [말씨의 학습 자료와 질문을 다듬은 과정](./malssi-ai-conversation-recovery.md)

학교 CTF 대회에서는 참가자가 여덟 문제의 답을 제출하는 사이트를 만들었어요. 점수판에는 마지막으로 제출한 답의 점수가 뜨고, 여덟 개를 한 번에 맞힌 기록은 따로 남아요. [CTF 대회 사이트의 채점과 운영](./ctf-platform-auth-submission-operations.md)

처음 C를 배운 곳은 42경산 라피신이에요. 거기서 알고리즘에 흥미가 생겼고 지금도 공부하고 있어요. [42경산에서 처음 배운 C](./42-gyeongsan-piscine-first-c.md) · [GitHub](https://github.com/chihun1111)
