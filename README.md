# cardnews-studio · 카드뉴스 v7

> 🔗 **쇼케이스 사이트**: https://cardnews-studio.archives.ai.kr/ · 저장소는 **public** 입니다.

기획 → 카드 디자인 → PNG 렌더링 → 인스타그램/스레드 게시까지 한 화면에서 처리하는
**카드뉴스 통합 자동화 스튜디오**입니다. Node/Express 서버(기본 포트 `3009`)와
단일 HTML UI, Claude API 기반 에이전트 5종으로 구성됩니다.

- **버전**: 7.0.0 (`package.json`)
- **스택**: Node.js 18+ · Express 4 · Puppeteer 22 · Anthropic SDK
- **성격**: 사람이 쓰는 앱 (에이전트용 스킬인 `insta-carousel-skill`과 역할이 다릅니다 — 아래 "관련 프로젝트" 참고)

---

## 출처 (세션)

- **Claude 웹세션**: 「카드뉴스 자동 생성 시스템 구축」 (`/chat/ea658c5b-045d-4dc5-8f17-37a3287243f8`, 2026-02-22~23, 32개 메시지)
- **추출 원본**: 세션 아티팩트 `cardnews-v7.zip` (26개 항목, 83KB)
- **레포화**: 2026-12-06, 원본 ZIP 그대로 + README/.gitignore/.env.example 추가
- 원 세션의 진행 흐름: v1~v6 반복 → Plan Mode(`/api/plan`) 도입 → 브랜드 전략 문서화 → v7 통합

---

## 주요 기능

| 영역 | 내용 |
|---|---|
| **Plan Mode** | 주제·톤·오디언스·카드 수를 입력하면 `/api/plan`이 기획안(카드별 헤드라인·본문·비주얼 지시)을 먼저 제안 → 승인 후 생성 |
| **카드 생성** | `lib/cardTemplate.js`(94KB)의 템플릿 엔진으로 카드 HTML 생성, `lib/constants.js`의 톤·오디언스·컬러 테마·카드 타입·디자인 스타일 사전 사용 |
| **렌더링** | Puppeteer로 1080×1350 PNG 렌더 (`lib/renderer.js`), 카드 단건 재생성(`/api/regenerate-card`), 카드 타입 변경(`/api/change-type`) |
| **에이전트** | ① 기획·카피(`lib/agents.js`) ② 미드저니 프롬프트(`agents/midjourney.js`) ③ 게시(`agents/posting.js` — Instagram Graph API·Threads) |
| **브랜드 프로필** | `brand-profiles/` + `/api/brands` CRUD — 브랜드별 톤·색·금지어를 저장해 재사용 |
| **이력 관리** | `lib/historyStore.js` + `/api/history` 검색(주제·입력모드·기간) — 만든 카드뉴스 세트를 다시 열람·다운로드 |
| **업로드 입력** | PDF·DOCX·TXT를 `/api/upload`로 받아 `lib/fileParser.js`가 요약 → 원문 기반 카드뉴스 |
| **Figma 연동** | `lib/figmaSync.js` — 렌더된 카드를 Figma 파일에 배치할 수 있는 HTML/좌표 산출 |
| **내보내기** | `/api/download/:jobId` — 카드 PNG + 캡션을 ZIP으로 묶어 내려받기 |
| **전략 문서** | `brand-strategy.md`(브랜드 보이스·금지 표현), `editorial-strategy.md`(기획 원칙), `TYPOGRAPHY_SPEC.md`(타이포 규격) |

기본 UI는 `public/index.html` 한 파일입니다(탭: 생성 / Plan / 이력 / 브랜드 / 옵션).

---

## 구성

```
cardnews-studio/
├── server.js              # Express 서버 (포트 3009, API 20여 개)
├── public/index.html      # 단일 페이지 UI (114KB)
├── lib/
│   ├── cardTemplate.js    # 카드 HTML 템플릿 엔진
│   ├── constants.js       # 톤·오디언스·컬러·카드타입·스타일 사전
│   ├── agents.js          # Claude 호출(스트리밍·재시도·JSON 파싱)
│   ├── renderer.js        # Puppeteer PNG 렌더 + HTML 폴백
│   ├── historyStore.js    # 이력 저장·검색
│   ├── fileParser.js      # PDF/DOCX/TXT → 프롬프트 요약
│   └── figmaSync.js       # Figma 배치용 산출
├── agents/
│   ├── midjourney.js      # 미드저니 프롬프트 생성
│   └── posting.js         # 인스타그램·스레드 게시
├── brand-profiles/        # 브랜드별 프로필(JSON)
├── examples/              # 입력 예시 3종
├── brand-strategy.md · editorial-strategy.md · TYPOGRAPHY_SPEC.md
└── .env.example
```

---

## 실행

```bash
npm install          # puppeteer가 Chromium을 내려받습니다(최초 1회, 수백 MB)
cp .env.example .env # ANTHROPIC_API_KEY 입력
npm start            # http://localhost:3009
```

개발 모드: `npm run dev` (node --watch)

### 환경변수

| 변수 | 필수 | 용도 |
|---|---|---|
| `ANTHROPIC_API_KEY` | ✅ | 기획·카피·검증 에이전트 |
| `PORT` | – | 기본 3009 |
| `INSTAGRAM_ACCESS_TOKEN`, `INSTAGRAM_BUSINESS_ID` | 게시 시 | Instagram Graph API 게시 |
| `THREADS_ACCESS_TOKEN`, `THREADS_USER_ID` | 게시 시 | Threads 게시 |
| `FIGMA_ACCESS_TOKEN` | Figma 연동 시 | Figma 파일 쓰기 |
| `PUBLIC_BASE_URL`, `AWS_BUCKET`/`AWS_REGION`, `CLOUDINARY_NAME`/`CLOUDINARY_PRESET` | 게시 시 | 외부에서 접근 가능한 이미지 URL 확보용 |

키가 없으면 게시·Figma 기능만 `config_needed` 상태를 반환하고 생성 기능은 그대로 동작합니다.

---

## 활용

1. **주제 한 줄로 카드뉴스 세트**: Plan Mode에서 카드 수·톤을 정하고 기획안을 검토한 뒤 생성 → PNG 10장 + 캡션.
2. **원문 기반**: 보도자료 PDF·공문 DOCX를 올리면 3~5문장 요약으로 카드 본문을 만듭니다.
3. **시리즈 운영**: 브랜드 프로필을 만들어 두면 같은 보이스로 매주 발행할 때 톤이 흔들리지 않습니다.
4. **공공기관 안내물**: `examples/`의 3개 예시가 교육·정책 안내 형식입니다.

## 게이트 (자기시험 · 문서 수치)

```bash
python3 scripts/gate_selftest.py            # 게이트 자기시험 — 결함을 넣어 실제로 멈추는지(4케이스)
python3 scripts/verify_doc_sync.py --gate   # 문서–코드 수치 동기화 — 지난 값이 현재 주장으로 남으면 실패
```

`scripts/gate_selftest.json` 이 `npm test`(보안 회귀 시험 11개 + 렌더 회귀 시험 5개, `tests/cardRender.test.js`)를 결함 주입 대상으로 삼는다.
문서 수치는 `scripts/doc_sync_facts.json`(버전 7.0.0 · `lib/cardTemplate.js` 94KB · 시험 11개)을 저장소 실물과 대조한다.

## 관련 프로젝트

- `changgi/insta-carousel-skill` — Claude 에이전트가 쓰는 캐러셀 생성 **스킬**. 이 앱은 사람이 직접 쓰는 **웹 도구**이고, 스킬은 에이전트가 호출하는 절차서입니다. 카드 템플릿·톤 사전을 공유하므로 한쪽을 고치면 다른 쪽도 맞춰야 합니다.

## 주의

- `outputs/`, `uploads/`는 실행 중 생기는 산출물·임시 파일입니다(비커밋).
- `agents/posting.js`는 실제 계정에 게시합니다. 테스트 시 토큰을 비워 두면 게시 경로가 비활성화됩니다.

— Soli Deo Gloria —
