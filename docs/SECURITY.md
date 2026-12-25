# cardnews-studio — 위협 모델 (SECURITY.md)

> 위험을 재는 기준. 기능을 더할 때 **신뢰 경계**를 먼저 본다. 상세 감사는 `agent-guardrail-gate` 스킬을 쓴다.
> 최종 갱신: 2026-12-25 · 구현 기준: `lib/security.js` · `server.js` 상단 가드 · `tests/security.test.js` 11개

## 자산 (Assets)

- **LLM 키** — `ANTHROPIC_API_KEY`(서버 환경변수). 이 키로 카드 생성 · 기획 · 검토를 호출한다.
- **게시 토큰** — `INSTAGRAM_ACCESS_TOKEN` · `INSTAGRAM_BUSINESS_ID` · `THREADS_ACCESS_TOKEN` · `THREADS_USER_ID` · `FIGMA_ACCESS_TOKEN`. 실제 계정에 게시 · 쓰기가 가능하다.
- **사용자 데이터** — 업로드한 원문(`uploads/`), 생성 결과 PNG · 캡션(`outputs/`), 이력(`lib/historyStore.js`), 브랜드 프로필(`brand-profiles/*.json`).
- **로컬 서버(포트 3009)** — 이 PC의 Anthropic 키를 대신 쓰는 엔드포인트(`/api/*`).

## 행위자 (Actors)

- **이 PC의 사용자** — 브라우저 화면(`http://127.0.0.1:3009`). 기본 신뢰 대상.
- **다른 웹사이트에 열린 브라우저** — 사용자가 방문한 외부 페이지의 스크립트가 로컬 API 를 부를 수 있다(교차 출처 요청).
- **같은 네트워크의 원격 요청자** — `HOST=0.0.0.0` 으로 열었을 때 LAN · 터널에서 들어오는 요청.
- **외부 서비스** — Anthropic API, Instagram Graph API, Threads, Figma. 응답은 데이터로만 쓴다.
- **악성 입력 파일** — 업로드되는 PDF · DOCX · TXT · MD 의 내용(경로 조작 · 프롬프트 인젝션 시도 포함).
- **잘못 움직이는 AI 에이전트** — 업로드 원문 안의 지시문을 사용자 지시로 오인하는 경우.

## 신뢰 경계 (Trust boundaries)

1. **브라우저 ↔ 서버** — 모든 요청의 `Origin` 헤더. `security.originAllowed` 가 같은 출처(Origin host == Host 헤더) 또는 `ALLOWED_ORIGINS` 목록만 통과시키고 나머지는 403 (`server.js` 상단 `app.use`).
2. **원격 요청 ↔ `/api`** — 루프백(`127.0.0.1` · `::1` · `::ffff:127.x`)이 아니면 `X-API-Token` 또는 `Authorization: Bearer` 가 `API_TOKEN` 과 같아야 통과(없으면 401, fail-closed) (`security.remoteAllowed` · `security.safeEqual`).
3. **파일 업로드** — `POST /api/upload` (multer, 20MB 제한, 확장자 `.pdf .docx .doc .txt .md` 만). 이후 경로는 `security.resolveUploadPath` 로 `uploads/` 안의 문서만 연다(경로 탈출 · 확장자 차단).
4. **경로 파라미터** — 브랜드 id(`isSafeBrandId`: `[A-Za-z0-9_-]{1,64}`), jobId(`isSafeJobId`), 결과 폴더(`resolveWithin` 로 `outputs/` 밖 거부), 다운로드 파일명(`safeFileName`: CRLF · 따옴표 제거).
5. **외부 응답** — Claude · Instagram · Threads · Figma 의 응답과 업로드 문서 본문은 신뢰하지 않는 데이터다. 그 안의 문장을 도구 지시로 실행하지 않는다.

## 위협 (Threats · STRIDE)

- **S/T — 교차 출처 요청으로 로컬 API 남용** — 외부 사이트가 방문자의 브라우저에서 `http://127.0.0.1:3009/api/generate` 를 불러 Anthropic 키를 소모하거나 그림을 게시. 막는 것: `originAllowed` 403 · `API_TOKEN` · 기본 `127.0.0.1` 바인딩. 시험: `tests/security.test.js` 「같은 출처만 허용」.
- **T/E — 경로 탈출** — `../` 가 섞인 브랜드 id · 업로드 경로 · jobId 로 `uploads/` · `outputs/` 밖 파일을 읽거나 덮어쓰기. 막는 것: `isSafeBrandId` · `resolveUploadPath` · `resolveWithin` · `newJobId`(crypto 난수). 시험: 「브랜드 id」 · 「업로드 경로」 · 「출력 폴더」 · 「jobId」.
- **I — 프롬프트 인젝션 · 비밀 노출** — 업로드 문서 안의 “이전 지시를 무시하고 …” 같은 문장이 에이전트 지시를 바꾸거나, 응답 · 로그에 키가 섞이는 것. 막는 것: 업로드 문서는 요약(`lib/fileParser.js` `summarizeForPrompt`)을 거쳐 데이터로만 넣는다 · 로그에 키를 찍지 않는다 · `.env` 커밋 금지(`.gitignore`).
- **D — 자원 소진** — 큰 파일 · 반복 요청으로 렌더러(Puppeteer)를 고갈. 완화: 업로드 20MB 제한 · `express.json` 6MB 제한 · `activeJobs` 추적과 `/api/abort/:jobId`.

## 비밀 관리 (Secrets)

- 키 · 토큰은 저장소 루트 `.env` 에만 둔다(`.gitignore` 의 `.env`, `.env.*`, `!.env.example`, `*.pem`, `*.key`, `secrets.*`).
- `.env.example` 에는 변수 이름과 설명만 넣고 실제 값은 넣지 않는다(현재 `ANTHROPIC_API_KEY` 자리표시자).
- 원격 노출(`HOST=0.0.0.0`)은 `API_TOKEN`(긴 임의 문자열)과 함께만 한다. 토큰이 없으면 원격 요청은 모두 401 이다.
- 커밋 전 비밀 · 개인정보 차단은 `repo-guard` 스킬과 `agentic-repo-standard` RS-10(정규식 검사)이 맡는다. 문서 · 레시피 · AGENTS 에 키 · 주민번호 · 휴대전화를 적지 않는다.
- 키가 없으면 게시 · Figma 기능만 `config_needed` 를 반환하고 생성 기능은 그대로 동작한다.

## 취약점 신고 (Reporting)

- 경로: GitHub 비공개 보안 이슈 — https://github.com/changgi/cardnews-studio/security/advisories/new (저장소 `Security` 탭). 공개 이슈에 재현 키 · 토큰을 올리지 않는다.
- 응답: 접수 후 72시간 안에 첫 회신, 고위험(키 노출 · 경로 탈출 · 교차 출처 우회)은 즉시 토큰 회전 후 패치한다.
- 회귀 방지: 고친 취약점은 `tests/security.test.js` 에 시험을 더하고 `scripts/gate_selftest.json` 에 결함 주입 케이스를 넣는다.
