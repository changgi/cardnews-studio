// lib/constants.js v6 — 8가지 디자인 스타일 + 확장 테마
'use strict';

// ══ 톤 ═══════════════════════════════════════════════════════════════
const TONE_DESC = {
  informative:  { label:'정보형',  desc:'명확·신뢰·핵심만 담백하게', hook_style:'충격적 사실·통계',          voice:'~합니다체, 객관적' },
  casual:       { label:'캐주얼', desc:'친근·대화하는 느낌·공감·위트', hook_style:'"혹시 이런 경험?" 유형', voice:'~해요체, 친근 2인칭' },
  professional: { label:'전문가', desc:'전문·권위·데이터·분석으로 설득', hook_style:'핵심 문제 제기',        voice:'~합니다체, 출처 언급' },
  trendy:       { label:'트렌디', desc:'감각적·짧고 강렬·줄임말',       hook_style:'뒤처진다 유형',          voice:'짧은 문장, 감탄사' },
  inspiring:    { label:'영감형', desc:'동기부여·감성·스토리텔링',      hook_style:'"당신의 이야기" 유형',   voice:'2인칭 당신, 감성적' },
};

// ══ 타겟 ═════════════════════════════════════════════════════════════
const AUDIENCE_DESC = {
  general:            { label:'일반 대중',          desc:'누구나 이해, 쉬운 언어, 일상 공감', keywords:['생활','실용','쉽게'], domain_context:'' },
  youth:              { label:'2030 청년',           desc:'공감·감성·커리어·경제적 자유',      keywords:['청년','성장','재테크'], domain_context:'' },
  office:             { label:'직장인',              desc:'업무 효율·커리어 성장',             keywords:['업무','효율','커리어'], domain_context:'' },
  business:           { label:'사업자/창업가',       desc:'ROI·마케팅·비즈니스 성과',          keywords:['매출','고객','성장'], domain_context:'' },
  records_specialist: { label:'기록물관리 전문요원', desc:'기록관리학 전공, 국가기록원 기준',   keywords:['기록관리','이관','보존'], domain_context:'관련 법령: 공공기록물 관리에 관한 법률\n핵심 업무: 기록물 분류·평가·선별·이관·보존·활용\n표준: KS X ISO 15489, NAK 표준' },
  records_worker:     { label:'기록관 종사자',       desc:'기록관 운영 실무 담당자',           keywords:['기록관','보존','열람'], domain_context:'주요 업무: 수집·정리·기술·보존관리, RMS' },
  public_official:    { label:'공무원',              desc:'행정 업무·법령 준수',               keywords:['행정','법령','민원'], domain_context:'핵심 관심: 감사 대응, 법령 준수, 행정 효율화' },
  public_institution: { label:'공공기관',            desc:'기관 운영·규정·효율적 업무',        keywords:['공공기관','성과','규정'], domain_context:'핵심 관심: 기관 경영평가, 내부통제, 윤리경영' },
  education_office:   { label:'교육청',              desc:'교육청·교육행정기관 종사자',        keywords:['교육청','학교','학적'], domain_context:'특수 기록: 학교생활기록부, 학적부, 회의록' },
};

// ══ 컬러 테마 ══════════════════════════════════════════════════════════
const COLOR_THEMES = {
  // 라이트
  minimal:         { label:'미니멀 화이트',   bg:'#ffffff', text:'#111111', accent:'#111111', accentLight:'#f0f0f0', accent2:'#888888', dark:'#222222', type:'light' },
  green:           { label:'그린 에코',        bg:'#f6fcf0', text:'#1a2e0a', accent:'#2e7d32', accentLight:'#e8f5e2', accent2:'#66bb6a', dark:'#1b5e20', type:'light' },
  blue:            { label:'블루 트러스트',    bg:'#f0f5ff', text:'#0a1a3e', accent:'#1565c0', accentLight:'#dce9ff', accent2:'#4a90d9', dark:'#0d47a1', type:'light' },
  warm:            { label:'웜 오렌지',        bg:'#fff9f0', text:'#2e1a0a', accent:'#e65100', accentLight:'#fff3e0', accent2:'#ef8c2c', dark:'#bf360c', type:'light' },
  purple:          { label:'퍼플',             bg:'#faf0ff', text:'#1a0a2e', accent:'#6a1b9a', accentLight:'#f0e4ff', accent2:'#ab5cd6', dark:'#4a148c', type:'light' },
  navy:            { label:'네이비 포멀',      bg:'#f4f6fb', text:'#0d1b2a', accent:'#003b82', accentLight:'#dde9ff', accent2:'#4a78c4', dark:'#001e4d', type:'light' },
  emerald:         { label:'에메랄드',         bg:'#f0faf7', text:'#0a2e24', accent:'#00695c', accentLight:'#d4f0ea', accent2:'#4db6ac', dark:'#004d40', type:'light' },
  rose:            { label:'로즈 핑크',        bg:'#fff5f7', text:'#2e0a15', accent:'#c2185b', accentLight:'#fce4ec', accent2:'#ec407a', dark:'#880e4f', type:'light' },
  sand:            { label:'샌드 베이지',      bg:'#faf8f4', text:'#2c2416', accent:'#8b6914', accentLight:'#f0e8d0', accent2:'#b8965a', dark:'#5c4409', type:'light' },
  slate:           { label:'슬레이트 그레이',  bg:'#f5f6f8', text:'#1e2430', accent:'#475569', accentLight:'#e2e8f0', accent2:'#64748b', dark:'#1e293b', type:'light' },
  // 다크
  charcoal:        { label:'차콜 다크',        bg:'#181820', text:'#f0f0f0', accent:'#a8ff3e', accentLight:'#252530', accent2:'#8a8a9a', dark:'#0e0e15', type:'dark' },
  midnight:        { label:'미드나이트 블루',  bg:'#0a0f1e', text:'#e8eeff', accent:'#5b9cf6', accentLight:'#141c30', accent2:'#7ea8f8', dark:'#060a14', type:'dark' },
  forest:          { label:'다크 포레스트',    bg:'#0d1a0f', text:'#e0f2e0', accent:'#4caf50', accentLight:'#152018', accent2:'#81c784', dark:'#070f08', type:'dark' },
  obsidian:        { label:'옵시디언',         bg:'#0c0c0c', text:'#f5f5f5', accent:'#e879f9', accentLight:'#1a1a1a', accent2:'#c084fc', dark:'#050505', type:'dark' },
  aurora:          { label:'오로라 다크',      bg:'#060612', text:'#e8f4ff', accent:'#00ffd1', accentLight:'#0d0d24', accent2:'#7fdbff', dark:'#02020a', type:'dark' },
  // 그라디언트
  gradient_blue:   { label:'그라디언트 블루',  bg:'#f0f5ff', text:'#0a1a3e', accent:'#1565c0', accentLight:'#dce9ff', accent2:'#4a90d9', dark:'#0d47a1', gradStart:'#1565c0', gradEnd:'#00838f', type:'gradient' },
  gradient_sunset: { label:'그라디언트 선셋',  bg:'#fff5ee', text:'#2e1a0a', accent:'#e64a19', accentLight:'#fbe9e7', accent2:'#ff7043', dark:'#bf360c', gradStart:'#e64a19', gradEnd:'#ffc107', type:'gradient' },
  gradient_purple: { label:'그라디언트 퍼플',  bg:'#f5f0ff', text:'#1a0a2e', accent:'#6a1b9a', accentLight:'#ede7f6', accent2:'#ab5cd6', dark:'#4a148c', gradStart:'#6a1b9a', gradEnd:'#0288d1', type:'gradient' },
  gradient_mint:   { label:'그라디언트 민트',  bg:'#f0fff8', text:'#0a2e20', accent:'#00897b', accentLight:'#d4f5ec', accent2:'#26a69a', dark:'#004d40', gradStart:'#00897b', gradEnd:'#1976d2', type:'gradient' },
  gradient_rose:   { label:'그라디언트 로즈',  bg:'#fff5f8', text:'#2e0a1a', accent:'#e91e63', accentLight:'#fce4ec', accent2:'#f06292', dark:'#880e4f', gradStart:'#e91e63', gradEnd:'#9c27b0', type:'gradient' },
};

// ══ 카드 타입 ══════════════════════════════════════════════════════════
const CARD_TYPES = ['cover','content','stat','tip','quote','checklist','comparison','timeline','closing'];
const CARD_TYPE_LABELS = {
  cover:'표지', content:'내용', stat:'통계', tip:'팁',
  quote:'인용', checklist:'체크리스트', comparison:'비교', timeline:'타임라인', closing:'마무리',
};

// ══ 디자인 스타일 (v6 완전 신규) ════════════════════════════════════════
const DESIGN_STYLES = {
  classic: {
    label: '클래식',
    desc: '안정적이고 깔끔한 기본 스타일. 브랜드 색상이 잘 드러나는 레이아웃.',
    category: 'clean',
    preview: '🔲',
  },
  glassmorphism: {
    label: '글래스모피즘',
    desc: '반투명 유리 효과, 블러, 빛 굴절. 2024 최신 트렌드 디자인.',
    category: 'trendy',
    preview: '🪟',
  },
  brutalist: {
    label: '브루탈리즘',
    desc: '굵고 날카로운 테두리, 강렬한 타이포, 원색 대비. 파격적·강렬한 인상.',
    category: 'bold',
    preview: '◼',
  },
  editorial: {
    label: '에디토리얼',
    desc: '잡지/뉴욕타임스 스타일. 세리프 폰트, 세로 레이아웃, 활자 중심.',
    category: 'elegant',
    preview: '📰',
  },
  neon: {
    label: '네온 글로우',
    desc: '네온 발광 효과, 사이버펑크 감성. 다크 배경에 빛나는 텍스트.',
    category: 'dark',
    preview: '⚡',
  },
  popup: {
    label: '팝업/만화',
    desc: '말풍선, 팝업 도형, 귀여운 요소. 인스타그램 네이티브 감성.',
    category: 'fun',
    preview: '💬',
  },
  threed: {
    label: '3D 스택',
    desc: '3D 깊이감, 레이어 그림자, 입체적 요소. 현대적·고급스러운 느낌.',
    category: 'premium',
    preview: '🎯',
  },
  magazine: {
    label: '매거진',
    desc: '비대칭 레이아웃, 크고 작은 요소 혼합, 화보 스타일.',
    category: 'creative',
    preview: '📖',
  },
};

// 스타일별 권장 테마 조합
const STYLE_THEME_SUGGESTIONS = {
  classic:       ['minimal','navy','charcoal','gradient_blue'],
  glassmorphism: ['midnight','aurora','obsidian','gradient_purple'],
  brutalist:     ['minimal','warm','charcoal','rose'],
  editorial:     ['minimal','sand','slate','navy'],
  neon:          ['charcoal','midnight','obsidian','aurora','forest'],
  popup:         ['rose','warm','purple','gradient_sunset','gradient_rose'],
  threed:        ['navy','midnight','gradient_blue','obsidian'],
  magazine:      ['minimal','sand','emerald','gradient_mint'],
};

module.exports = {
  TONE_DESC, AUDIENCE_DESC, COLOR_THEMES,
  CARD_TYPES, CARD_TYPE_LABELS,
  DESIGN_STYLES, STYLE_THEME_SUGGESTIONS,
};
