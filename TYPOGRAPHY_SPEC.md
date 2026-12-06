# 카드뉴스 폰트 사이즈 표준 스펙
# 출처: 방구석 다람쥐 + MICE 카드뉴스 + mdmstudio 레퍼런스 통합

## 📐 기준: 인스타그램 세로 1080×1350px

---

## 타이틀 페이지 (커버)

| 요소 | 크기 | 굵기 | 비고 |
|------|------|------|------|
| 영문 소제목 (상단) | 28px | 보통(400) | Space Mono, letter-spacing: 3px, 대문자 |
| 메인 타이틀 | 60px | 두껍게(900) | Noto Sans KR or Serif, word-break: keep-all |
| 부제목 | 45px | 보통(400) | 좌측 정렬 |
| 출처 | 25px | 두껍게(700) | @ 접두사 |
| 콘텐츠 설명 | 25px | 얇게(300) | 최대 2줄 |
| 버튼 | 25px | 두껍게(700) | 라운드 박스 |

**CSS 표준:**
```css
.cover-subtitle   { font-size: 28px;  font-weight: 400; font-family: 'Space Mono', monospace; letter-spacing: 3px; text-transform: uppercase; }
.cover-title      { font-size: 60px;  font-weight: 900; font-family: 'Noto Sans KR', sans-serif; line-height: 1.2; word-break: keep-all; }
.cover-subtitle2  { font-size: 45px;  font-weight: 400; }
.cover-source     { font-size: 25px;  font-weight: 700; }
.cover-desc       { font-size: 25px;  font-weight: 300; }
.cover-btn        { font-size: 25px;  font-weight: 700; padding: 12px 28px; border-radius: 100px; }
```

**레이아웃 원칙:**
- 좌측 정렬 (가독성 ↑)
- 폰트: 프리텐다드 or 에스코어드림 계열 (깔끔한 느낌)
- 타이틀은 줄바꿈 유지

---

## 본문 페이지 (내용 카드)

| 요소 | 크기 | 굵기 | 비고 |
|------|------|------|------|
| 출처 태그 | 15px | 얇게(300) | 우상단, 옅게 |
| 사진 | 화면의 40~50% | — | **텍스트보다 크게!** |
| 본문 타이틀 | 45px | 두껍게(700) | 핵심 한 줄 |
| 본문 내용 | 28px | 얇게(300~400) | **3줄 이하 엄수** |

**CSS 표준:**
```css
.content-source   { font-size: 15px;  font-weight: 300; color: rgba(0,0,0,0.4); }
.content-photo    { width: 100%; height: 45%; object-fit: cover; border-radius: 12px; }
.content-title    { font-size: 45px;  font-weight: 700; line-height: 1.3; }
.content-body     { font-size: 28px;  font-weight: 300; line-height: 1.6; }
/* 본문 최대 3줄: 넘으면 잘라내기 */
.content-body     { display: -webkit-box; -webkit-line-clamp: 3; -webkit-box-orient: vertical; overflow: hidden; }
```

**레이아웃 원칙:**
- 사진 > 텍스트 (사진을 더 크게)
- 한 눈에 알아보기 쉽게
- 내용은 3줄 이상 절대 금지

---

## 글자 폭발 커버 (기법 4 — 타이포 중심)

| 요소 | 크기 | 굵기 | 비고 |
|------|------|------|------|
| 시리즈 라인 | 14px | 400 | Space Mono, 가로선과 함께 |
| 이슈 번호 | 14px | 400 | 우상단, 옅게 |
| 메인 헤드라인 | 96px+ | 900 | Noto Serif KR, letter-spacing: -4px |
| 하단 출처 | 14px | 400 | @계정명, Space Mono |

**특징:**
- 배경 순백 또는 순흑
- 사진 없음 — 타이포 자체가 비주얼
- 2~3줄이 1080px 폭 꽉 채우기
- 가로 구분선(1px)으로 헤더/푸터 구분

---

## MICE/이벤트 카드 특화 스펙
*(이미지 5~7 레퍼런스)*

| 요소 | 스펙 | 비고 |
|------|------|------|
| 영문 소제목 | 고정폭 폰트 + 대문자 | 테이프/형광 배경 칩으로 강조 |
| 메인 타이틀 | 줄바꿈 유지 필수 | "산따라 맛따라 / 임산인의 / 송년 어워즈" |
| 보조 문장 | 2줄 이하 | 25px 얇게 |
| 버튼 | "참가 신청하기 »" | 라운드 스타일 |
| 일러스트 | 미드저니 벡터 스타일 | 우하단 배치 |

**미드저니 프롬프트 구조 (이미지 7 참조):**
```
"평면 벡터 일러스트: [오브젝트], [배경 설명],
교차 스포트라이트, 좌측 넓은 어백, 미니멀, 깔끔한 라인,
팔레트: #색1 / #색2 / #색3,
텍스트·로고 없음 --ar 3:4"
```

---

## 통합 CSS 변수 (CSS Custom Properties)

```css
:root {
  /* 폰트 사이즈 */
  --fs-cover-title:    60px;
  --fs-cover-sub:      45px;
  --fs-cover-label:    28px;
  --fs-source:         25px;
  --fs-desc:           25px;
  --fs-btn:            25px;
  --fs-content-title:  45px;
  --fs-content-body:   28px;
  --fs-content-source: 15px;
  --fs-explosion:      96px;
  --fs-tag:            14px;

  /* 폰트 굵기 */
  --fw-heavy:  900;
  --fw-bold:   700;
  --fw-normal: 400;
  --fw-light:  300;

  /* 캔버스 */
  --canvas-w: 1080px;
  --canvas-h: 1350px;
  --margin:   56px;
  --margin-lg: 72px;
}
```

---

## 빠른 참조 (외우기 쉬운 버전)

```
커버:   부제목 45 보통 / 타이틀 60 두껍 / 출처 25 두껍 / 설명 25 얇
본문:   타이틀 45 두껍 / 내용 28 얇 / 출처 15 얇 / 3줄 이하
폭발:   헤드라인 96+ 최강두껍 / 배경 순백or순흑 / 사진없음
```
