// agents/midjourney.js — 미드저니 포토그래퍼 에이전트
'use strict';

// ══ 사진 스타일 템플릿 ════════════════════════════════════════════════
const PHOTO_STYLES = {
  person_editorial: {
    suffix: 'editorial portrait, magazine cover quality, cinematic lighting, shot on Hasselblad H6D, 85mm f/1.4, shallow depth of field, high contrast, film grain, professional studio',
    ar: '4:5', v: '6.1', style: 'raw',
    negative: 'cartoon, illustration, low quality, amateur, cluttered background',
  },
  object_editorial: {
    suffix: 'editorial product photography, minimal background, dramatic side lighting, magazine quality, negative space, high end commercial',
    ar: '4:5', v: '6.1', style: 'raw',
    negative: 'busy background, text, watermark',
  },
  concept_cinematic: {
    suffix: 'cinematic editorial photography, mood lighting, color grading, high detail, film look, atmospheric, magazine quality',
    ar: '4:5', v: '6.1', style: 'raw',
    negative: 'text, watermark, illustration',
  },
};

const COLOR_DIRECTIONS = {
  warm:       'warm tones, amber and golden palette, soft shadows',
  cool:       'cool tones, desaturated, blue-grey muted palette',
  monochrome: 'black and white, high contrast monochrome, dramatic shadows',
  neutral:    'balanced natural color palette',
  dark:       'dark and moody, deep shadows, low key cinematic lighting',
  vibrant:    'vibrant editorial colors, bold palette, high saturation',
};

// ══ 주제 → 미드저니 프롬프트 생성 ════════════════════════════════════
function generatePrompt({ topic, series, subject, mood = '', colorTone = 'neutral' }) {
  const styleKey = { THE_PERSON: 'person_editorial', THE_METHOD: 'object_editorial', THE_DATA: 'concept_cinematic', THE_LESSON: 'person_editorial' }[series] || 'concept_cinematic';
  const style = PHOTO_STYLES[styleKey];
  const colorDesc = COLOR_DIRECTIONS[colorTone] || COLOR_DIRECTIONS.neutral;

  let subjectDesc = '';
  if (series === 'THE_PERSON' && subject) {
    subjectDesc = `${subject}, confident executive portrait, dynamic pose`;
  } else if (series === 'THE_DATA') {
    subjectDesc = `abstract concept representing ${topic}, modern workspace environment`;
  } else {
    subjectDesc = `editorial scene representing ${topic}, symbolic composition`;
  }

  const parts = [subjectDesc, mood && `${mood} atmosphere`, colorDesc, style.suffix].filter(Boolean).join(', ');
  const params = `--ar ${style.ar} --v ${style.v} --style ${style.style}`;

  return {
    prompt: `/imagine prompt: ${parts} ${params}`,
    negative: `--no ${style.negative}`,
    styleKey,
    imageType: 'photo',
  };
}

// ══ 커버 타입 결정 (사진형 vs 타이포형) ══════════════════════════════
function decideCoverType({ series, topic, hasRealPerson }) {
  if (hasRealPerson || series === 'THE_PERSON') {
    return {
      type: 'photo_cover',
      layout: 'photo-bg-gradient-overlay',
      imageUse: 'full-background',
      techniques: ['기법1_배경이미지', '기법2_그라디언트'],
    };
  }
  if (series === 'THE_DATA' || /\d+[%배억만원]/.test(topic)) {
    return {
      type: 'typography_cover',
      layout: 'explosion-type',
      imageUse: 'none',
      techniques: ['기법4_글자폭발'],
    };
  }
  return {
    type: 'photo_cover',
    layout: 'photo-bg-gradient-overlay',
    imageUse: 'full-background',
    techniques: ['기법1_배경이미지', '기법2_그라디언트', '기법3_시리즈태그'],
  };
}

// ══ HTML 렌더러 — 기법 1+2+3 사진 커버 ══════════════════════════════
function renderPhotoCover({ headline, subheadline, seriesTag, imageUrl, brandName, cardNum, total }) {
  const lines = (headline || '').split('\n');
  const maxLen = Math.max(...lines.map(l => l.length));
  const hs = maxLen <= 6 ? 96 : maxLen <= 10 ? 82 : maxLen <= 14 ? 70 : 60;
  const pct = Math.round((cardNum / total) * 100);

  return `<!DOCTYPE html>
<html><head><meta charset="utf-8">
<link href="https://fonts.googleapis.com/css2?family=Noto+Serif+KR:wght@700;900&family=Noto+Sans+KR:wght@400;700&family=Space+Mono&display=swap" rel="stylesheet">
<style>
*{margin:0;padding:0;box-sizing:border-box;}
html,body{width:1080px;height:1350px;overflow:hidden;}
.root{position:relative;width:100%;height:100%;}
/* 기법 1: 배경 이미지 */
.bg{position:absolute;inset:0;background:url('${imageUrl||''}') center 20%/cover no-repeat;background-color:#222;}
/* 기법 2: 그라디언트 오버레이 */
.overlay{position:absolute;inset:0;background:linear-gradient(to bottom,transparent 25%,rgba(0,0,0,.45) 52%,rgba(0,0,0,.88) 74%,rgba(0,0,0,.97) 100%);}
/* 기법 3: 시리즈 태그 */
.tag{position:absolute;top:52px;left:56px;background:#C8E63A;color:#000;font-size:12px;font-weight:900;letter-spacing:3px;text-transform:uppercase;padding:8px 18px;font-family:'Space Mono',monospace;z-index:10;}
.num{position:absolute;top:48px;right:56px;font-size:12px;font-family:'Space Mono',monospace;color:rgba(255,255,255,.4);z-index:10;}
.text{position:absolute;bottom:0;left:0;right:0;padding:0 56px 72px;z-index:10;}
.hl{font-family:'Noto Serif KR',serif;font-size:${hs}px;font-weight:900;line-height:1.1;letter-spacing:-3px;color:#fff;margin-bottom:18px;word-break:keep-all;}
.sub{font-size:45px;font-weight:400;color:rgba(255,255,255,.75);line-height:1.3;margin-bottom:12px;word-break:keep-all;}
.brand{font-size:25px;font-weight:700;color:rgba(255,255,255,.5);letter-spacing:1px;margin-top:28px;}
.prog{position:absolute;bottom:0;left:0;right:0;height:3px;background:rgba(255,255,255,.08);z-index:20;}
.prog-fill{height:100%;width:${pct}%;background:#C8E63A;}
</style></head>
<body><div class="root">
<div class="bg"></div>
<div class="overlay"></div>
${seriesTag ? `<div class="tag">${seriesTag}</div>` : ''}
<div class="num">${cardNum} / ${total}</div>
<div class="text">
  <div class="hl">${lines.map(l=>`<div>${l}</div>`).join('')}</div>
  ${subheadline ? `<div class="sub">${subheadline}</div>` : ''}
  ${brandName ? `<div class="brand">${brandName}</div>` : ''}
</div>
<div class="prog"><div class="prog-fill"></div></div>
</div></body></html>`;
}

// ══ HTML 렌더러 — 기법 4 타이포 폭발 커버 ════════════════════════════
function renderTypographyCover({ headline, issueNumber, sourceCredit, dark = false }) {
  const lines = (headline || '').split('\n');
  const maxLen = Math.max(...lines.map(l => l.length));
  const fs = maxLen <= 7 ? 108 : maxLen <= 10 ? 92 : maxLen <= 14 ? 78 : 66;
  const bg = dark ? '#0D0D0D' : '#FFFFFF';
  const fg = dark ? '#FFFFFF' : '#0D0D0D';
  const muted = dark ? 'rgba(255,255,255,.25)' : '#cccccc';
  const mutedText = dark ? 'rgba(255,255,255,.3)' : '#aaaaaa';

  return `<!DOCTYPE html>
<html><head><meta charset="utf-8">
<link href="https://fonts.googleapis.com/css2?family=Noto+Serif+KR:wght@900&family=Space+Mono&display=swap" rel="stylesheet">
<style>
*{margin:0;padding:0;box-sizing:border-box;}
html,body{width:1080px;height:1350px;overflow:hidden;background:${bg};}
.root{position:relative;width:100%;height:100%;padding:80px 56px;}
.rule-top{position:absolute;top:56px;left:56px;right:136px;height:1px;background:${muted};}
.iss{position:absolute;top:48px;right:56px;font-size:14px;font-family:'Space Mono',monospace;color:${mutedText};letter-spacing:1px;}
/* 기법 4: 폭발 헤드라인 */
.explosion{position:absolute;left:56px;right:56px;top:50%;transform:translateY(-55%);}
.exp-line{font-family:'Noto Serif KR',serif;font-size:${fs}px;font-weight:900;line-height:1.08;letter-spacing:-4px;color:${fg};display:block;word-break:keep-all;}
.bottom{position:absolute;bottom:72px;left:56px;right:56px;}
.rule-bot{width:100%;height:1px;background:${muted};margin-bottom:16px;}
.src{font-size:14px;font-family:'Space Mono',monospace;color:${mutedText};letter-spacing:2px;}
</style></head>
<body><div class="root">
<div class="rule-top"></div>
${issueNumber ? `<div class="iss">${issueNumber}</div>` : ''}
<div class="explosion">
  ${lines.map(l=>`<span class="exp-line">${l}</span>`).join('')}
</div>
<div class="bottom">
  <div class="rule-bot"></div>
  ${sourceCredit ? `<div class="src">${sourceCredit}</div>` : ''}
</div>
</div></body></html>`;
}

// ══ 메인 에이전트 ════════════════════════════════════════════════════
async function runMidjourneyAgent({ topic, series, subject, mood, colorTone, headline, subheadline, brandName, seriesTag, issueNumber, total = 8 }) {
  const hasRealPerson = !!(subject && subject.length > 0);
  const coverType = decideCoverType({ series, topic, hasRealPerson });

  let mjPrompt = null;
  if (coverType.imageUse !== 'none') {
    mjPrompt = generatePrompt({ topic, series, subject, mood, colorTone });
  }

  const isDark = ['cool','dark','monochrome'].includes(colorTone);
  const coverHtml = coverType.type === 'photo_cover'
    ? renderPhotoCover({ headline, subheadline, seriesTag, imageUrl: '', brandName, cardNum: 1, total })
    : renderTypographyCover({ headline, issueNumber, sourceCredit: brandName, dark: isDark });

  return {
    coverType,
    mjPrompt,
    coverHtml,
    figmaStrategy: 'html to figma 1회 호출 (호출량 최소화)',
    techniques: coverType.techniques,
  };
}

// ══ 이미지 합성 (미드저니 이미지 다운로드 후) ════════════════════════
async function compositeImage(imageUrl, html) {
  const https = require('https');
  const buf = await new Promise((res, rej) => {
    https.get(imageUrl, r => {
      const c = [];
      r.on('data', d => c.push(d));
      r.on('end', () => res(Buffer.concat(c)));
      r.on('error', rej);
    });
  });
  const ext = (imageUrl.split('.').pop().split('?')[0] || 'jpeg').replace('jpg','jpeg');
  const dataUrl = `data:image/${ext};base64,${buf.toString('base64')}`;
  return html.replace(`url('')`, `url('${dataUrl}')`);
}

module.exports = { generatePrompt, decideCoverType, renderPhotoCover, renderTypographyCover, runMidjourneyAgent, compositeImage, PHOTO_STYLES };
