# 예시 콘텐츠 03 — 디자인 팁 4가지 (mdmstudio_design 레퍼런스)

## 메타데이터
```
series: THE METHOD
source: mdmstudio_design 레퍼런스 분석
topic: 카드뉴스 퀄리티를 올리는 디자인 기법 4가지
style: editorial + 타이포 중심
```

## 🎨 레퍼런스 분석 — 4가지 핵심 기법

### 기법 1: 배경에 이미지 넣기 (CHURA-IT / Stitch-it 스타일)
실사 사진을 배경으로 깔고 하단 40%에 어두운 그라디언트를 깔아 텍스트 가독성 확보.
카드뉴스에서 가장 임팩트 있는 레이아웃.

HTML 구현:
```css
.cover-photo-layout {
  position: relative;
  width: 1080px; height: 1350px;
  overflow: hidden;
}
.bg-image {
  position: absolute; inset: 0;
  background-image: url(photo.jpg);
  background-size: cover;
  background-position: center 20%;
}
.gradient-overlay {
  position: absolute; inset: 0;
  background: linear-gradient(
    to bottom,
    transparent 30%,
    rgba(0,0,0,0.5) 55%,
    rgba(0,0,0,0.92) 80%,
    rgba(0,0,0,0.97) 100%
  );
}
.text-area {
  position: absolute;
  bottom: 80px; left: 56px; right: 56px;
}
```

### 기법 2: 텍스트 밑 그라디언트 가독성
사진 위에 텍스트가 오면 반드시 그라디언트 또는 반투명 박스 처리.
없으면 텍스트가 배경에 묻혀 못 읽음.

패턴 A (그라디언트): linear-gradient(to bottom, transparent, rgba(0,0,0,0.9))
패턴 B (텍스트박스): background: rgba(0,0,0,0.6); backdrop-filter: blur(4px)
패턴 C (하단 블록): 하단 40% 완전 검정 배경 분리

### 기법 3: 연재 방식 시리즈 태그 (BX THINKING 스타일)
형광 칩 좌상단 고정. 시리즈 이름 + 이슈 번호 조합.

HTML 구현:
```css
.series-chip {
  position: absolute;
  top: 48px; left: 56px;
  background: #C8E63A;   /* 형광 그린 */
  color: #000;
  font-size: 13px; font-weight: 900;
  letter-spacing: 2px; text-transform: uppercase;
  padding: 8px 18px;
  border-radius: 0;   /* 직각이 더 강렬 */
}
```

### 기법 4: 글자 크기 폭발 (마케팅 인사이트 스타일)
헤드라인을 화면을 가득 채울 만큼 크게. 2~3줄이 1080px 폭 전체를 꽉 채움.
배경은 순백 or 순흑 (사진 없음 — 텍스트 자체가 비주얼).

HTML 구현:
```css
.explosion-type {
  font-family: 'Noto Serif KR', serif;
  font-weight: 900;
  font-size: 96px;
  line-height: 1.08;
  letter-spacing: -4px;
  color: #0D0D0D;
  word-break: keep-all;
}
/* 우상단 이슈 번호 */
.issue-number {
  position: absolute;
  top: 56px; right: 56px;
  font-size: 14px; font-family: 'Space Mono', monospace;
  color: #aaa;
}
/* 하단 출처 */
.source-credit {
  position: absolute;
  bottom: 80px; left: 56px;
  font-size: 14px; letter-spacing: 2px; color: #999;
}
```

## 피그마 와이어프레임 분석 (이미지 1~5)
- 이미지1: 라이트배경 | 서브헤드 + 큰헤드라인 + 캡션 (중앙 정렬)
- 이미지2: 라이트배경 | 헤드라인 + 서브 (여백 강조, 상단 정렬)
- 이미지3: 상단 화이트 + 하단 다크 분할 | 흰 텍스트 하단 배치 → 기법 1+2
- 이미지4: 다크 상단 + 화이트 하단 역전 | Split 레이아웃
- 이미지5: 화이트 배경 | 중앙 정렬 시리즈태그 + 헤드라인 + 캡션 → 기법 3+4

## 학습 포인트 (Claude가 기억할 것)
- 인물/스토리 주제 → 기법 1+2 (사진 배경 + 그라디언트)
- 인사이트/팁/데이터 주제 → 기법 4 (글자 폭발)
- 시리즈 콘텐츠 → 기법 3 (형광 시리즈 태그)
- 모든 사진 위 텍스트 → 반드시 기법 2 적용 (그라디언트/박스)
