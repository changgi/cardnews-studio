# cardnews-studio — 디자인 규칙 (DESIGN.md)

> 화면의 색 · 글꼴 · 간격 · 컴포넌트를 이 문서의 토큰만으로 정한다. 카드(출력물) 규격은 `TYPOGRAPHY_SPEC.md` · `brand-strategy.md` 가 원본이다.
> 최종 갱신: 2026-12-25

## 색 (Color)

### 앱 UI (`public/index.html` · `docs/studio.html` 의 `:root`)

| 토큰 | 값 | 용도 |
|---|---|---|
| `--bg` | `#09090c` | 페이지 배경 |
| `--s1` · `--s2` · `--s3` · `--s4` | `#101014` · `#141419` · `#1a1a22` · `#1f1f28` | 표면 단계(사이드바 · 패널 · 입력) |
| `--bd` · `--bd2` · `--bd3` | `#222230` · `#2d2d3e` · `#38384e` | 테두리 1·2·3단계 |
| `--acc` | `#a8ff3e` | 주 강조(라임) — 활성 탭 · 버전 배지 |
| `--acc2` · `--acc3` · `--acc4` · `--acc5` · `--acc6` | `#3effb0` · `#ff9f3e` · `#ff6b6b` · `#5b9cf6` · `#e879f9` | 보조 강조(상태 · 태그) |
| `--txt` · `--t2` · `--t3` · `--t4` | `#eeeeee` · `#aaaaaa` · `#666677` · `#3a3a4e` | 본문 · 보조 · 흐림 · 비활성 |
| `--red` · `--ylw` · `--grn` | `#ff4f4f` · `#ffc840` · `#4caf50` | 오류 · 경고 · 성공 |

### 쇼케이스 사이트 (`docs/index.html`)

`--bg: #08090c` · `--fg: #eef1f6` · `--muted: #9aa3b2` · `--accent: #8b7bff` · `--accent2: #55d6c2`. 하단 `#cat12-depth` 블록이 `--accent: #ff6b9d` · `--accent2: #ffcf6b` 로 덮는다.

### 카드 출력물 (렌더 결과물)

- 기본 팔레트(`brand-strategy.md`): 배경 `#0D0D0D` · 크림 `#F5F0E8` · 골드 `#E8C547` · 레드 `#C8372D` · 그레이 `#6B6B6B` · 오프화이트 `#F9F7F4`.
- 테마 20종(`lib/constants.js` `COLOR_THEMES`): 라이트 10종(minimal · green · blue · warm · purple · navy · emerald · rose · sand · slate), 다크 5종(charcoal · midnight · forest · obsidian · aurora), 그라디언트 5종(gradient_blue · gradient_sunset · gradient_purple · gradient_mint · gradient_rose). 카드 색은 새로 만들지 말고 이 표의 테마를 고른다.

## 글꼴 (Font)

| 영역 | 글꼴 | 쓰임 |
|---|---|---|
| 앱 UI 본문 | `'Noto Sans KR', sans-serif` | 라벨 · 입력 · 본문 |
| 앱 UI 숫자 · 태그 | `'Space Mono', monospace` | 버전 · 카운트 · 메타 |
| 카드 헤드라인 | Noto Sans KR 900 / Noto Serif KR 900(폭발형 커버) | `TYPOGRAPHY_SPEC.md` |
| 카드 본문 | Noto Sans KR 300~400 | 28px · 최대 3줄 |
| 카드 라벨 | Space Mono 400~700 | 영문 소제목 · 번호 · 출처 |

카드 글자 크기는 `TYPOGRAPHY_SPEC.md` 의 CSS 변수(`--fs-cover-title: 60px` · `--fs-content-title: 45px` · `--fs-content-body: 28px` · `--fs-explosion: 96px` 이상)를 그대로 쓴다. 캔버스는 1080×1350px(`lib/renderer.js` `htmlToPng` 기본값, `deviceScaleFactor: 2`).

## 간격 (Spacing)

- 카드 캔버스: 마진 56px(`--margin`) · 큰 카드 72px(`--margin-lg`) · 컬럼 거터 24px · 텍스트 폭 최대 900px (`brand-strategy.md`).
- 앱 UI 여백은 4px 배수로 맞춘다(8 · 12 · 16 · 20px 등). 새 간격 값을 임의의 홀수 px 로 만들지 않는다.
- 모서리 반경 토큰: `--r: 12px` · `--r2: 9px` · `--r3: 6px` (앱 UI), 쇼케이스 `--r: 20px` · `--r-sm: 12px`.
- 그림자: 앱 `--shadow: 0 8px 32px rgba(0,0,0,.5)`, 쇼케이스 `--shadow: 0 26px 70px -34px rgba(0,0,0,.95)`.

## 컴포넌트 (Component)

- **버튼** — 강조 동작은 `--acc` 배경 + `#09090c` 글자, 보조 동작은 `--s2` 배경 + `--bd2` 테두리. 상태: 기본 / 마우스 올림(`--s3`) / 초점(`:focus-visible` 2px `--acc2`) / 비활성(`--t4`).
- **입력창** — 배경 `--bg`, 테두리 `--bd`(초점 시 `--acc`), 반경 6~7px, 글자색 `--txt`. 오류 문구는 `--red`.
- **카드 · 패널** — 표면 `--s1`, 테두리 `--bd`, 반경 `--r`(12px). 렌더 결과 PNG 는 `/outputs/<jobId>` 에서 1080×1350 으로 보여 준다.
- **탭 · 배지** — 활성 탭은 `--acc` 글자 + 아래 강조선, 버전 배지는 `--acc` 글자 + `rgba(168,255,62,.1)` 배경.
- **카드 타입 9종** — cover · content · stat · tip · quote · checklist · comparison · timeline · closing (`lib/constants.js` `CARD_TYPES`). 타입별 레이아웃은 `lib/cardTemplate.js` 가 원본이다.

## 접근성 (Accessibility)

- 본문 대비: `--txt #eeeeee` on `--bg #09090c` = 17.14:1, `--t2 #aaaaaa` = 8.56:1 로 4.5:1 이상. `--t3 #666677` 은 3.53:1 이므로 메타 정보에만 쓰고 본문에 쓰지 않는다.
- 키보드 초점 표시: `:focus-visible` 에 2px 실선(`--acc2`) + offset 3px. 쇼케이스의 건너뛰기 링크(`.skip`)는 `min-height: 44px`.
- 포커스 가능한 요소는 최소 높이 44px을 지킨다(쇼케이스 `.brand` · `.skip` 과 같은 값).
- 이미지에는 대체 텍스트(`alt`)를 넣고, 카드 텍스트는 색만으로 의미를 구분하지 않는다(아이콘 · 라벨 병기).
