# 에이전트 공통 규칙

- 이 저장소는 사람이 브라우저로 쓰는 카드뉴스 통합 스튜디오다(Node/Express, 기본 포트 3009, 기본 바인딩 127.0.0.1).
- 시험: `npm test` · 게이트: `python3 scripts/gate_selftest.py`, `python3 scripts/verify_doc_sync.py --gate`
- 버전 · 시험 수 · `lib/cardTemplate.js` KB 같은 숫자를 바꾸면 `scripts/doc_sync_facts.json` 과 `README.md` 를 함께 고친다.
- 비밀은 `.env` 에만 둔다. `node_modules/` · `outputs/` · `uploads/` · `.env` 는 커밋하지 않는다.
- 에이전트용 캐러셀 스킬(`changgi/insta-carousel-skill`)과 역할이 다르다 — 이 저장소는 사람이 쓰는 앱이다.

<!-- agentic-repo-standard:start -->
## 원칙 문서와 verify (먼저 읽을 것)

판단이 갈리면 아래 문서가 기준이다. 새 기능 · 버그 수정 전에 읽는다.

- `docs/PRODUCT.md` — 무엇을 왜 만드는가, 하지 않는 것, 성공 지표
- `DESIGN.md` — 색 · 글꼴 · 간격 · 컴포넌트 · 접근성 규칙 (`design-md` 스킬)
- `docs/SECURITY.md` — 자산 · 행위자 · 신뢰 경계 · 위협(STRIDE) · 비밀 관리
- `.claude/skills/verify/SKILL.md` — 끝내기 전에 `verify.recipe.json` 대로 **실제로 실행**해 확인한다. 건너뜀은 통과가 아니다.
<!-- agentic-repo-standard:end -->
