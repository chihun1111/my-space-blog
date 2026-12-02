# 학교 CTF 사이트가 마지막 제출 점수와 완주 기록을 따로 저장하는 이유

학교 CTF 대회용 사이트에서 마지막 점수와 첫 완료를 따로 저장한 이유가 있어요.

작성일: 2026-11-26

학교 CTF 사이트에는 여덟 문제를 다 맞히고도 점수판에 ‘2개’가 뜰 수 있어요. 예를 들어 다 풀었던 사람이 나중에 정답을 두 개만 골라 다시 내면 그래요. 그 사람이 대회를 끝냈다는 기록은 여전히 남아 있고요.

문제를 하나 풀 때마다 정답 문자열인 ‘플래그’를 얻는데, 진행 중에도 답이 맞는지 확인할 수 있게 하고 싶었어요. 그래서 참가자가 그때 낸 답만 채점해요. 세 문제를 먼저 내고 나머지 다섯 문제를 따로 내면 점수는 차례로 3개, 5개예요. 여덟 개가 한 번에 맞았을 때 완료를 기록하고, 같은 플래그를 여러 칸에 넣어도 한 번만 점수를 줘요. [제출 처리 코드](https://github.com/chihun1111/CTF_KDU/blob/c042607b76563c51f99758901d120d92f2f6b8af/apps/backend/src/submissions/final-submit.service.ts)

여덟 개를 맞혔는데 완료 기록만 빠지면 곤란하잖아요. 제출 요약, 문제별 결과, 감사 기록은 한꺼번에 저장하고 만점일 때는 완료 기록과 인증 토큰도 같이 묶었어요. 인증 화면을 두 탭에서 열어도 토큰은 먼저 쓴 한 번만 통해요. 유효 시간은 5분이고, 여덟 문제를 다시 맞히면 새로 발급해요. [인증 토큰 처리 코드](https://github.com/chihun1111/CTF_KDU/blob/c042607b76563c51f99758901d120d92f2f6b8af/apps/backend/src/submissions/clear-certificate-drizzle.store.ts)

## 관리자 화면에 뜨는 숫자

같은 문제를 풀어도 참가자마다 플래그가 달라요. 참가자 화면은 Next.js로, API는 NestJS로 만들었어요. 문제 서비스가 플래그를 요청하면 API는 서비스 토큰으로 문제를, 로그인 세션으로 참가자를 확인해요. 여덟 문제는 Docker Compose에서 각각 컨테이너 하나씩을 쓰고 Nginx가 요청을 나눠요. 문제 컨테이너들은 네트워크를 공유하고, 필요한 데이터는 백엔드를 통해 받아요. PostgreSQL과 Redis는 내부 네트워크에 뒀어요. [플래그 조회 코드](https://github.com/chihun1111/CTF_KDU/blob/c042607b76563c51f99758901d120d92f2f6b8af/apps/backend/src/internal/internal-flag.service.ts) · [Compose 설정 보기](https://github.com/chihun1111/CTF_KDU/blob/c042607b76563c51f99758901d120d92f2f6b8af/infra/docker/docker-compose.yml)

관리자 화면에는 ‘접속자 수’도 있어요. 로그인한 세션은 PostgreSQL에 남지만, 방금까지 활동한 세션을 셀 때는 Redis 기록을 봐요. 그 값을 못 읽으면 DB 기록을 쓰는데, 둘은 ‘최근’으로 잡는 시간도 달라요. 그래서 숫자를 보낼 때 어디에서 몇 분 동안 센 건지도 함께 보냈어요. [접속 현황 집계 코드](https://github.com/chihun1111/CTF_KDU/blob/c042607b76563c51f99758901d120d92f2f6b8af/apps/backend/src/presence/online-count.service.ts)

첫 배포 뒤에는 복원한 사이트에 참가자로 로그인해서 플래그를 내는 데까지 운영 문서에 적었어요. 백업을 복원해도 암호화 키가 없으면 데이터를 못 읽고, 기본 Nginx는 HTTP를 받지만 세션 쿠키를 쓰려면 외부 HTTPS 연결과 프록시 설정도 맞아야 하거든요. 리허설은 별도 DB에서 해요. 검사하는 동안 계정이 생기고 힌트 공개 상태나 관리자 권한이 바뀔 수 있어서예요. [운영 문서 보기](https://github.com/chihun1111/CTF_KDU/blob/c042607b76563c51f99758901d120d92f2f6b8af/docs/operations.md)

여기까지가 2026년 11월 16일 커밋 `c042607` 때의 모습이에요. 여러 인스턴스가 메모리 상태를 공유하는 방식과 문제별 네트워크 분리, 비밀번호 재설정, 키 이전 도구는 아직 남아 있었어요. 실제 대회 규모로 접속했을 때 어디까지 버티는지도 따로 확인할 일이었고요.