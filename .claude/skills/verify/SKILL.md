---
name: verify
description: "cardnews-studio 변경이 실제로 동작하는지 E2E로 확인한다. 의존성 설치 → 서버 실행 → /api/health·화면·보안 가드 확인 → 보안 회귀 시험과 게이트 스크립트 → 수치 목표 비교. 테스트만으로 통과라고 말하지 않는다."
---

# verify — 실제로 돌려서 확인한다

변경을 끝냈다고 말하기 전에 이 스킬을 쓴다. 절차와 수치는 같은 폴더의 `verify.recipe.json` 에 있다.

## 규칙

1. 레시피의 `build` → `launch` → `checks` 순서대로 **실제로 실행**한다. 단위 테스트만으로 대신하지 않는다.
2. 한 번에 돌리려면: `python3 <툴킷>/skills/agentic-repo-standard/scripts/repo_standard.py run --project . --out <결과 폴더>`
   (Node 22 이상이 PATH 에 있어야 한다 — CI 와 같은 버전.)
3. **건너뜀(skip)은 통과가 아니다.** 서버가 안 떴거나 확인을 못 했으면 FAIL 로 보고한다.
4. `budgets` 의 숫자 목표를 넘으면 FAIL 이다. `run` 이 직접 재는 것은 `ready_ms` 하나이고, `ci_p90_minutes` 같은 나머지 목표는 «못 쟀다(통과로 세지 않음)» 로 남는다 — CI 결과(`gh run list`)로 따로 확인한다.
5. 실패하면 고치고 `checks` 를 다시 돌린다. 결과는 `verify-report.json` 에 남는다.

## 이 저장소의 확인 항목 (`verify.recipe.json`)

| 이름 | 무엇을 확인 |
|---|---|
| `health-ok` | `GET /api/health` → `"status":"ok"` |
| `home-200` | `GET /` → 200 (단일 페이지 UI) |
| `options-200` | `GET /api/options` → 200 (기본 UI 가 읽는 선택지 API) |
| `origin-guard-403` | 다른 출처(`Origin: https://evil.example`)의 `GET /api/health` → 403 |
| `security-tests` | `npm test` → `# pass 11` (보안 회귀 시험 11개) |
| `gate-selftest` | `python3 scripts/gate_selftest.py` → 실패 0 (결함을 넣으면 멈추는지) |
| `doc-sync` | `python3 scripts/verify_doc_sync.py --gate` → 판정: 통과 |

## 수치 목표

`budgets` 는 레시피를 고칠 때만 바꾼다. 바꾸면 이유를 한 줄 적는다.

- `ready_ms` — `node server.js` 실행 → `/api/health` 준비까지. 시작 로그가 같은 초에 찍힐 만큼 빠르다(1초 안팎).
- `ci_p90_minutes` — GitHub Actions `ci` 워크플로. 2026-12-19 실행 3건은 13~36초였다 — 이 값은 `run` 이 재지 않는 목표다.
