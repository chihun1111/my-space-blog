# Chihun · 코딩이랑 홈서버 이야기

[블로그](https://chihun1111.github.io/my-space-blog/) · [English](https://chihun1111.github.io/my-space-blog/index-en.html) · [소개](https://chihun1111.github.io/my-space-blog/about/) · [GitHub](https://github.com/chihun1111)

개발하다가 배운 것, 홈서버를 만지면서 생긴 일을 적는 개인 블로그예요. HOP에서 만든 말씨의 학습 데이터와 질문 설계, CTF 사이트를 만들어 본 과정, Proxmox·TrueNAS를 써 본 기록을 모아 뒀어요. 글과 소개는 한국어와 영어로 읽을 수 있어요. 글 위의 KO·EN 링크를 누르면 같은 글의 다른 언어판이 열려요.

## 글의 말투

한국어 글은 평소 이야기하듯 해요체로 써요. 자기소개에는 지금 하는 공부나 관심사만 짧게 담고, 겪은 일과 그때 했던 생각은 별도 글에 담아요.

- 글마다 시작할 곳을 골라요. 봇이 온라인인데 아무 답이 없던 날은 그 장면부터, 설정을 찾으러 온 독자에게는 필요한 값부터 써요.
- 앞에서 누가 무엇을 했는지 알 수 있으면 주어와 목적어를 다시 쓰지 않아도 돼요. 표에 이미 적은 값도 본문에서 전부 되풀이하기보다, 왜 그 값이 중요한지 짚어요.
- 한 호흡에 이어지는 생각은 붙이고, 결과나 판단이 달라진 대목에서는 짧게 끊어요. 어순과 길이는 내용에 맞게 두고 말줄임표나 감탄을 일부러 넣지 않아요.
- 영어판도 같은 경험을 1인칭으로 써요. 표 제목과 그림 설명은 영어로 풀고, 명령어·로그·측정값은 원문을 따라요.
- 프로젝트 글은 실제 기능과 맡은 작업을 중심으로 써요. 개인의 생각이나 경험은 글쓴이가 직접 들려준 내용만 담고, 구현과 결과는 프로젝트 기록에서 확인한 범위로 적어요.

## 글과 소개를 수정하기

콘텐츠 원본은 `data/content.json`이에요.

소개와 프로젝트 글은 [소개 전체](writing/about.md), [처음 읽기](writing/development-server-journal.md), [42경산 라피신](writing/42-gyeongsan-piscine-first-c.md), [말씨 이야기](writing/malssi-ai-conversation-recovery.md), [CTF 사이트 이야기](writing/ctf-platform-auth-submission-operations.md)에서 읽을 수 있어요. `writing/`의 Markdown은 같은 원본으로 생성한 읽기용 사본이에요.

- `site`: 소개, GitHub, 요즘 하는 것, 만들어 본 것들, 그동안의 기록. `updatedAt`은 실제로 소개를 검토한 날짜예요.
- `site.translations.en`: 영어 소개와 활동·프로젝트·이력.
- `posts`: 글의 제목·기록일·설명·태그·본문. `draft: true`인 글은 생성·검색·피드에서 제외해요.
- 한국어판과 영어판은 같은 `translationKey`를 써요. 두 글의 `slug`는 각각 고유하고, 본문에서 다른 글을 가리킬 때는 같은 언어판으로 연결해요.
- `post.date`: 글의 중심 작업이나 행사가 있었던 기준일이에요. Git 이력과 실행 로그, 행사 기록으로 확인하며 이후의 변화는 날짜를 붙여 본문에 덧붙여요.
- `post.updatedAt`: 기존 글의 내용을 실질적으로 수정한 날짜예요. 글의 기준일 `date`와 구분해요.
- `post.exportMarkdown`: `true`이면 GitHub에서 바로 읽을 수 있는 `writing/` 사본도 생성해요. 수정은 원본의 `body`에 반영해요.
- `categories`: 분류 이름·소개와 세부 주제 목록이에요. `translations.en`에는 영어 이름과 소개를 넣어요.
- `post.category`: 글이 속한 활동 분류의 slug예요. 공개 글은 분류를 하나씩 지정해요.
- `post.group`: 해당 분류 안의 세부 주제 slug예요. 생략하면 분류 페이지의 별도 목록에 표시해요.

본문에서는 `# 제목`이 글 안의 주요 소제목(`h2`)이 돼요. 페이지 제목은 `title`에서 생성해요. 글 사이 링크는 `[링크 이름](#post/slug)`로 작성하면 실제 게시글 URL로 바뀌어요. 공개 코드 근거는 가능한 한 커밋에 고정한 링크를 사용해요.

홈·소개·글 모음에서는 한국어 `index.html`과 영어 `index-en.html`을 생성해요. 게시글의 `posts/*/index.html`, 두 언어의 피드(`rss.xml`, `rss-en.xml`), `sitemap.xml`, `robots.txt`, `data/generated-pages.json`도 생성 결과예요. 원본을 바꾸고 다시 생성해서 수정해요. 생성기는 기존 생성 목록에 있는 폐기된 페이지와 읽기용 사본을 제거하고, 그 외 파일은 그대로 둬요.

## 모음 페이지로 읽기

[글 모음](https://chihun1111.github.io/my-space-blog/categories/)에서 원하는 활동의 페이지로 이동할 수 있어요. 홈에도 같은 페이지를 여는 간단한 텍스트 링크를 두었어요.

| 분류 | 담는 내용 | 주소 |
| --- | --- | --- |
| 공부 기록 | 42경산 라피신에서 시작한 C와 알고리즘 공부 | [공부 기록](https://chihun1111.github.io/my-space-blog/categories/study/) |
| 대회 프로젝트 | HOP Biohealth AI Challenge의 말씨처럼 직접 참가한 대회 프로젝트 | [대회 프로젝트 글](https://chihun1111.github.io/my-space-blog/categories/competitions/) |
| 취미·홈서버 | 개인 서버, NAS 앱, 자동화, 개발 환경과 게임 서버 | [취미·홈서버 글](https://chihun1111.github.io/my-space-blog/categories/hobby/) |
| 학교 프로젝트 | 교내 CTF 사이트처럼 학교 활동을 위해 만든 프로젝트 | [학교 프로젝트 글](https://chihun1111.github.io/my-space-blog/categories/school/) |
| 블로그 안내 | 블로그에서 다루는 내용과 처음 읽을 글 안내 | [블로그 안내](https://chihun1111.github.io/my-space-blog/categories/notes/) |

취미·홈서버 글은 한눈에 보기, 서버 기본 설정, NAS 앱, 자동화·원격 접속, 개발 환경·게임 서버 소제목 아래에 모았어요. 각 제목 링크를 눌러 글을 열고, 글 위의 모음 링크나 아래의 돌아가기 링크로 목록을 다시 볼 수 있어요. 별도 분류 탭이나 카드, 주제 선택 버튼은 두지 않아요.

새 글에는 `category`와 필요한 `group`을 지정해요. 예를 들어 NAS 앱을 다룬 글은 `"category": "hobby"`, `"group": "nas-apps"`로 넣어요. 분류는 활동의 맥락을, 기존 `tags`는 기술 주제를 나타내요. 분류와 세부 주제를 추가할 때는 `categories`의 한국어·영어 항목을 함께 맞춰요.

분류 페이지는 JavaScript 없이도 읽고 이동할 수 있어요. 한·영 두 판이 있는 글은 선택한 언어로 한 번만 보여 줘요. 사이트 주소와 기존 글 주소는 그대로 사용해요.

## 생성·확인·미리보기

Node.js 22 이상이 필요해요. 외부 npm 패키지를 설치하지 않아도 돼요.

```sh
npm run build
npm run check
npm run preview
```

미리보기는 Python 3의 정적 서버를 사용하고 `http://localhost:4173`에서 열려요. `check`는 JavaScript 구문, 글의 날짜·slug·내부 링크, 분류·세부 주제 배정, 프로필의 글 링크, 원본과 생성 파일의 일치를 확인해요.

정적 HTML에 본문과 소개가 들어 있어서 JavaScript가 꺼져 있어도 읽을 수 있어요. 언어 전환은 각 페이지의 링크로도 가능해요. 검색·테마 전환·코드 복사에는 브라우저 JavaScript가 필요해요. GitHub Pages에서는 `data-static="true"`로 로컬 편집기 API 요청을 생략해요.

GitHub Pages의 저장소 경로는 `site.url`에 지정해요. 주소를 바꾸면 이 값을 수정하고 다시 생성해야 canonical, Open Graph, RSS, sitemap 주소가 함께 바뀌어요.

## 글을 작성하는 기준

프로젝트 전체와 제가 한 일을 구분하고, 만든 기능·실제로 확인한 결과·앞으로 확인할 것을 나눠 적어요. 홈서버 글의 설정과 상태는 각 글에 적은 확인 날짜를 기준으로 해요. 소개의 '요즘 하는 것'에는 작업한 내용을 정리하고, 서버 상태는 각 글의 확인 날짜와 함께 봐요.

공개 페이지에는 계정 비밀, 원본 개인 메일, 민감한 첨부나 제3자 연락처를 넣지 않아요. 팀 프로젝트는 대표 코드와 변경 이력으로 연결해요. 수상 순위·성능·기여율은 근거가 확인된 경우에만 적어요.

## 주요 구성

| 파일 | 역할 |
| --- | --- |
| `app.js` | 홈·소개·모음 라우팅, 검색·언어 전환 |
| `profile.js` | 최근 작업·프로젝트·이력의 공통 HTML 렌더링 |
| `categories.js` | 모음 페이지·글 목록·페이지를 오가는 텍스트 링크 |
| `article.js` | 정적 글·소개 페이지의 테마·메뉴·공유 동작 |
| `lib.js` | 안전한 Markdown 렌더링, 목차, 공통 유틸리티 |
| `scripts/build.mjs` | 본문·소개·분류별 페이지·검색 공유 정보·피드 생성 |
| `styles.css` | 모바일·다크 모드·읽기 화면 스타일 |

Pretendard 글꼴의 라이선스와 출처는 `assets/fonts/`에 있어요.
