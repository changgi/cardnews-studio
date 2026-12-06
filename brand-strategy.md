# 브랜딩 전략 (Brand Strategy)

## 🎯 브랜드 포지셔닝

### 핵심 정의
> "지식을 가슴으로 전달하는 에디토리얼 미디어"

- **타겟**: 성장을 원하는 30~40대 직장인/창업자
- **포지션**: 정보 콘텐츠 × 잡지 감성의 교차점
- **경쟁 포인트**: un_filtered.kr처럼 인물/스토리 중심 + 임팩트 타이포

---

## 🎨 비주얼 아이덴티티

### 컬러 팔레트
```
Primary    #0D0D0D  — 배경 (깊은 블랙)
Secondary  #F5F0E8  — 크림 화이트 (메인 텍스트)
Accent     #E8C547  — 골드 옐로우 (강조/넘버링)
Accent2    #C8372D  — 레드 (긴급/임팩트)
Neutral    #6B6B6B  — 그레이 (서브 텍스트)
Light      #F9F7F4  — 오프화이트 (라이트 배경)
```

### 타이포그래피 (방구석다람쥐 + MICE 레퍼런스 기반 표준)
```
Display  : Noto Serif KR 900  — 커버 대형 헤드라인 (폭발형)
Headline : Noto Sans KR 900   — 카드 헤드라인
Body     : Noto Sans KR 400   — 본문
Label    : Space Mono 700     — 넘버링/태그/날짜/영문 소제목
Caption  : Noto Sans KR 300   — 캡션/서브

크기 스케일 (1080×1350px 기준):
커버 페이지:
- 영문 소제목:    28px / 400 / Space Mono / letter-spacing: 3px
- 메인 타이틀:    60px / 900 / 좌측정렬 / 줄바꿈 유지
- 부제목:         45px / 400
- 출처/소스:      25px / 700
- 콘텐츠 설명:    25px / 300 (최대 2줄)
- 버튼:           25px / 700

본문 페이지:
- 본문 타이틀:    45px / 700
- 본문 내용:      28px / 300 (최대 3줄 — 절대 엄수)
- 출처 태그:      15px / 300 / 우상단 옅게

글자폭발 커버 (타이포형):
- 헤드라인:       96px+ / 900 / letter-spacing: -4px / Noto Serif KR
- 시리즈 라인:    14px / 400 / Space Mono
- 이슈 번호:      14px / 400 / 우상단

→ 상세 스펙: TYPOGRAPHY_SPEC.md 참조
```

### 레이아웃 규칙
```
캔버스    : 1080 × 1350px
마진      : 56~72px (카드 타입별 상이)
컬럼 그리드: 12컬럼 / 거터 24px
텍스트 폭 : 최대 900px (가독성)
이미지 비율: 표지 50% / 내용 30~40%
```

---

## 📸 포토그래피 방향 (미드저니 스타일)

### 핵심 키워드
```
editorial portrait photography
magazine cover style
cinematic lighting
shallow depth of field
high contrast
film grain texture
```

### 인물 사진 스타일
```
--style: raw
--ar: 4:5
--v: 6.1

프롬프트 구조:
[인물/주제], [무드], editorial portrait, 
magazine quality, [조명], shot on Hasselblad,
85mm lens, cinematic --ar 4:5 --v 6.1 --style raw
```

### 배경/오브젝트 스타일
```
minimal flat lay, editorial objects,
high-end magazine aesthetic,
negative space, [컬러톤]
--ar 1:1 --v 6.1
```

---

## 📏 브랜드 보이스 (Brand Voice)

### 톤 & 매너
| 항목 | 설명 |
|------|------|
| 어조 | 직접적·간결·임팩트 있게 |
| 문장 | 짧고 강하게 (헤드라인 15자 이내) |
| 관점 | 1인칭 스토리텔링 기반 |
| 금지 | 과도한 전문용어, 긴 설명, 수동태 |

### 헤드라인 공식
```
[충격적 사실/반전] + [핵심 주제]
예: "가슴 뛰는 약점고투" (벤 호로위츠)
예: "결국 아무도 신경 쓰지 않습니다"
예: "당신은 틀렸다" + [이유]
```

### 서브헤드라인 공식
```
[인물/출처] · [역할/직함]
예: "창업자 · A16Z 공동대표"
예: "기록관리 전문가 · 15년 실무 경험"
```

---

## 🏷️ 시리즈 프레임워크

### 정기 시리즈
| 시리즈명 | 내용 | 빈도 |
|---------|------|------|
| THE PERSON | 인물 심층 분석 | 주 2회 |
| THE METHOD | 방법론/프레임워크 | 주 2회 |
| THE DATA | 통계/인사이트 | 주 1회 |
| THE LESSON | 실패와 배움 | 주 1회 |

### 넘버링 시스템
```
BIBLE No.1 / No.2 / No.3 ...
또는
Vol.01 / Issue.02
```

---

## ✅ 체크리스트

카드뉴스 생성 전 확인:
- [ ] 브랜드 컬러 준수
- [ ] 헤드라인 15자 이내
- [ ] 시리즈 프레임 선택
- [ ] 인물 사진 or 오브젝트 사진 방향 결정
- [ ] 포스팅 시간대 (인스타 기준 오전 8~10시, 저녁 7~9시)
