# 주간 유지보수 (WEEKLY_MAINTENANCE.md)

> 매주 한 번, 사람이 아니라 **에이전트가 돌려도 되는** 점검 목록. 결과는 숫자로 적는다(예: "94 → 94 KB").
> 규칙: 읽고 재는 것만 자동으로 한다. **커밋 · 푸시 · 배포 · 삭제는 사람의 승인 뒤에** 한다.
> 최종 갱신: 2026-12-25

## 체크리스트

- [ ] **죽은 코드(dead code)** — 아무도 부르지 않는 함수 · 파일 · 내보내기 목록과 줄 수 (`lib/*.js` · `agents/*.js` 의 export 와 `server.js` 호출을 대조)
- [ ] **안 쓰는 의존성** — `package.json` 의 패키지 중 코드에서 `require` 되지 않는 것 (`cors` 는 2026-12-18 CORS `*` 제거 뒤 남아 있는지 확인)
- [ ] **불안정 테스트(flaky)** — `npm test` 를 3번 돌려 결과가 바뀌는 시험을 표시하고 원인 한 줄 (`tests/security.test.js` 11개)
- [ ] **CI 시간** — `.github/workflows/ci.yml` 실행 시간과 가장 느린 단계 3개, 지난주 대비 증감 (`gh run list -R changgi/cardnews-studio --workflow ci`)
- [ ] **번들 · 저장소 용량** — 저장소 크기(`git count-objects -vH`)와 큰 파일 TOP 5 (`lib/cardTemplate.js` 94KB · `public/index.html` · `docs/index.html`)
- [ ] **문서 최신화** — README · `docs/PRODUCT.md` · `DESIGN.md` · `docs/SECURITY.md` 의 숫자와 명령이 코드와 맞나 (기준: `scripts/doc_sync_facts.json` — 버전 7.0.0 · `lib/cardTemplate.js` 94KB · 시험 11개)
- [ ] **의존성 · 보안** — `npm audit --omit=dev` 취약점 수, `npm outdated` 에서 메이저 1개 이상 뒤진 패키지, 비밀 키 섞임(`git grep -nE "sk-ant-|gh[pousr]_|xox"`)
- [ ] **남겨 둔 표시** — 코드의 `TODO` · `FIXME` · 임시 주석 개수와 늘어난 것 (`git grep -cE "TODO|FIXME" -- lib agents server.js public scripts`)
- [ ] **크래시 · 오류 로그** — 지난주 서버 로그에서 반복된 `[EXPRESS] ❌` · `[UNCAUGHT]` · `[UNHANDLED]` 상위 3개

## 게이트 (매주 같은 명령)

```bash
npm test                                   # 보안 회귀 시험 11개
python3 scripts/gate_selftest.py           # 결함을 넣어 게이트가 멈추는지(4케이스)
python3 scripts/verify_doc_sync.py --gate  # 문서–코드 수치 동기화
python3 <툴킷>/skills/agentic-repo-standard/scripts/repo_standard.py run --project .   # verify 레시피 실제 실행
```

## 보고 형식

| 항목 | 지난주 | 이번 주 | 조치(했나 / 사람이 정할 것) |
|---|---|---|---|
| 예: 시험 통과 | 11 | 11 | 그대로 |
| 예: 저장소 KB | 0 | 0 | 그대로 |
