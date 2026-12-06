// lib/cardTemplate.js v6 — 8가지 디자인 스타일 × 9가지 카드 타입
'use strict';
const { COLOR_THEMES } = require('./constants');

// ══ 유틸 ════════════════════════════════════════════════════════════
function getTheme(n) { return COLOR_THEMES[n] || COLOR_THEMES.minimal; }
function esc(s) {
  return String(s||'').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
}
function dynFont(text, base, min, lim) {
  const l=(text||'').length;
  if(l<=lim*.5) return base;
  if(l<=lim*.75) return Math.round(base*.88);
  return Math.max(min,Math.round(base*.75));
}
function bigNum(body, headline) {
  const src = body || headline || '';
  const m = src.match(/([\d,\.]+\s*[%배x×만억천원개명회건]+)/);
  return m?.[1] || '';
}

const GFONTS = `
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>`;

const FONT_URLS = {
  classic:       'https://fonts.googleapis.com/css2?family=Noto+Sans+KR:wght@400;500;700;900&family=Noto+Serif+KR:wght@700;900&display=swap',
  glassmorphism: 'https://fonts.googleapis.com/css2?family=Noto+Sans+KR:wght@300;400;700;900&display=swap',
  brutalist:     'https://fonts.googleapis.com/css2?family=Noto+Sans+KR:wght@900&family=Space+Mono:wght@400;700&display=swap',
  editorial:     'https://fonts.googleapis.com/css2?family=Noto+Serif+KR:wght@400;700;900&family=Noto+Sans+KR:wght@400;500;700&display=swap',
  neon:          'https://fonts.googleapis.com/css2?family=Noto+Sans+KR:wght@700;900&family=Space+Mono:wght@400;700&display=swap',
  popup:         'https://fonts.googleapis.com/css2?family=Noto+Sans+KR:wght@700;900&display=swap',
  threed:        'https://fonts.googleapis.com/css2?family=Noto+Sans+KR:wght@400;700;900&display=swap',
  magazine:      'https://fonts.googleapis.com/css2?family=Noto+Serif+KR:wght@400;700;900&family=Noto+Sans+KR:wght@400;500;700&display=swap',
};

// ══ 공통 헤더/푸터 래퍼 ══════════════════════════════════════════════
function wrapCard(style, t, body_html, progress_pct, brand_txt, badge_txt, extra_css='') {
  const fg = t.text;
  const bg = t.bg;
  const font_url = FONT_URLS[style] || FONT_URLS.classic;
  return `<!DOCTYPE html>
<html><head><meta charset="utf-8">
${GFONTS}
<link href="${font_url}" rel="stylesheet">
<style>
*{margin:0;padding:0;box-sizing:border-box;-webkit-font-smoothing:antialiased;}
html,body{width:1080px;height:1350px;overflow:hidden;background:${bg};color:${fg};position:relative;}
${extra_css}
</style>
</head><body>
${body_html}
<div style="position:absolute;bottom:0;left:0;right:0;height:5px;background:${t.accentLight||'#eee'};z-index:999;">
  <div style="height:100%;width:${progress_pct}%;background:${t.accent};border-radius:0 3px 3px 0;"></div>
</div>
</body></html>`;
}

// ══════════════════════════════════════════════════════════════════════
// ① CLASSIC
// ══════════════════════════════════════════════════════════════════════
const CLASSIC = {};

CLASSIC.render = function(card, t, idx, total, series, brand) {
  const p = Math.round((idx+1)/total*100);
  const isGrad = t.type === 'gradient';
  const type = card.type || 'content';
  let inner = '';
  if      (type==='cover')      inner = cl_cover(card,t,series,brand,isGrad);
  else if (type==='stat')       inner = cl_stat(card,t);
  else if (type==='tip')        inner = cl_tip(card,t);
  else if (type==='quote')      inner = cl_quote(card,t);
  else if (type==='checklist')  inner = cl_checklist(card,t);
  else if (type==='comparison') inner = cl_comparison(card,t);
  else if (type==='timeline')   inner = cl_timeline(card,t);
  else if (type==='closing')    inner = cl_closing(card,t,isGrad);
  else                          inner = cl_content(card,t);

  return wrapCard('classic', t, `
<div style="position:absolute;top:38px;left:48px;font-size:14px;font-weight:700;letter-spacing:2px;text-transform:uppercase;color:${t.accent2};font-family:'Noto Sans KR',sans-serif;z-index:10;">${esc(brand)}</div>
<div style="position:absolute;top:34px;right:48px;font-size:13px;font-weight:700;padding:7px 18px;border-radius:100px;background:${t.accentLight};color:${t.accent};z-index:10;">${idx+1} / ${total}</div>
${inner}`, p, brand, `${idx+1}/${total}`);
};

function cl_cover(c,t,series,brand,isGrad) {
  const hs=dynFont(c.headline,78,52,12);
  const gb=isGrad&&t.gradStart?`linear-gradient(135deg,${t.gradStart}18,${t.gradEnd}12)`:'transparent';
  return `<div style="width:100%;height:100%;padding:100px 64px 90px;display:flex;flex-direction:column;position:relative;overflow:hidden;background:${gb};">
  <div style="position:absolute;right:-120px;top:-120px;width:520px;height:520px;border-radius:50%;border:3px solid ${t.accent};opacity:.07;pointer-events:none;"></div>
  <div style="background:${t.accent};color:${t.type==='dark'?'#000':'#fff'};padding:10px 28px;border-radius:100px;font-size:18px;font-weight:700;width:fit-content;margin-bottom:52px;position:relative;z-index:1;">${esc(series)}</div>
  <h1 style="font-size:${hs}px;font-weight:900;line-height:1.18;letter-spacing:-3px;color:${t.text};margin-bottom:28px;position:relative;z-index:1;word-break:keep-all;">${esc(c.headline)}</h1>
  <div style="width:72px;height:7px;background:${t.accent};border-radius:4px;margin-bottom:32px;position:relative;z-index:1;"></div>
  ${c.subheadline?`<p style="font-size:28px;font-weight:500;color:${t.accent2};line-height:1.6;margin-bottom:24px;position:relative;z-index:1;word-break:keep-all;">${esc(c.subheadline)}</p>`:''}
  ${c.body?`<p style="font-size:24px;color:${t.accent2};line-height:1.8;flex:1;position:relative;z-index:1;word-break:keep-all;">${esc(c.body)}</p>`:''}
  <div style="position:absolute;bottom:88px;right:64px;display:flex;align-items:center;gap:14px;z-index:1;">
    <div style="display:flex;gap:6px;align-items:center;">
      <span style="width:8px;height:8px;border-radius:50%;background:${t.accentLight};display:inline-block;"></span>
      <span style="background:${t.accent};width:22px;height:8px;border-radius:4px;display:inline-block;"></span>
      <span style="width:8px;height:8px;border-radius:50%;background:${t.accentLight};display:inline-block;"></span>
    </div>
    <span style="font-size:16px;font-weight:700;color:${t.accent2};">스와이프 →</span>
  </div>
</div>`;
}

function cl_content(c,t) {
  const hs=dynFont(c.headline,62,42,14);
  return `<div style="width:100%;height:100%;padding:90px 64px 80px;display:flex;flex-direction:column;">
  <h2 style="font-size:${hs}px;font-weight:900;line-height:1.2;letter-spacing:-2px;color:${t.text};margin-top:56px;margin-bottom:32px;word-break:keep-all;">${esc(c.headline)}</h2>
  <div style="width:56px;height:6px;background:${t.accent};border-radius:3px;margin-bottom:36px;"></div>
  ${c.subheadline?`<p style="font-size:28px;font-weight:600;color:${t.accent};line-height:1.55;margin-bottom:28px;word-break:keep-all;">${esc(c.subheadline)}</p>`:''}
  ${c.body?`<p style="font-size:26px;color:${t.accent2};line-height:1.8;flex:1;word-break:keep-all;">${esc(c.body)}</p>`:''}
  ${c.cta?`<div style="margin-top:auto;background:${t.accentLight};color:${t.accent};padding:20px 36px;border-radius:14px;font-size:22px;font-weight:700;">${esc(c.cta)}</div>`:''}
</div>`;
}

function cl_stat(c,t) {
  const bn=bigNum(c.body,c.headline);
  const rest=bn?(c.body||'').replace(bn,'').trim():(c.body||'');
  const ns=bn.length>8?120:bn.length>5?140:160;
  return `<div style="width:100%;height:100%;padding:80px 64px;display:flex;flex-direction:column;justify-content:center;position:relative;overflow:hidden;">
  <p style="font-size:32px;font-weight:700;color:${t.accent2};margin-bottom:32px;line-height:1.4;position:relative;z-index:1;word-break:keep-all;">${esc(c.headline)}</p>
  ${bn?`<div style="font-size:${ns}px;font-weight:900;line-height:1;color:${t.accent};letter-spacing:-6px;margin-bottom:24px;position:relative;z-index:1;">${esc(bn)}</div>`:''}
  ${c.subheadline?`<div style="display:flex;align-items:flex-start;gap:18px;margin-bottom:20px;position:relative;z-index:1;"><div style="width:7px;min-height:40px;background:${t.accent};border-radius:4px;flex-shrink:0;margin-top:4px;"></div><p style="font-size:30px;font-weight:700;color:${t.text};line-height:1.5;word-break:keep-all;">${esc(c.subheadline)}</p></div>`:''}
  ${rest?`<p style="font-size:24px;color:${t.accent2};line-height:1.7;position:relative;z-index:1;word-break:keep-all;">${esc(rest)}</p>`:''}
  <div style="position:absolute;right:-20px;bottom:-30px;font-size:260px;font-weight:900;color:${t.accent};opacity:.05;z-index:0;pointer-events:none;letter-spacing:-12px;white-space:nowrap;">${esc(bn||'#')}</div>
</div>`;
}

function cl_tip(c,t) {
  const hs=dynFont(c.headline,56,38,14);
  return `<div style="width:100%;height:100%;padding:90px 64px 80px;display:flex;flex-direction:column;">
  <div style="display:flex;align-items:center;gap:12px;margin-top:48px;margin-bottom:36px;">
    <div style="width:44px;height:44px;border-radius:50%;background:${t.accent};color:${t.type==='dark'?'#000':'#fff'};display:flex;align-items:center;justify-content:center;font-size:22px;font-weight:900;">✓</div>
    <span style="font-size:17px;font-weight:900;letter-spacing:4px;color:${t.accent};">TIP</span>
  </div>
  <h2 style="font-size:${hs}px;font-weight:900;line-height:1.22;letter-spacing:-2px;color:${t.text};margin-bottom:32px;word-break:keep-all;">${esc(c.headline)}</h2>
  ${c.subheadline?`<p style="font-size:28px;font-weight:600;color:${t.accent};line-height:1.55;margin-bottom:20px;word-break:keep-all;">${esc(c.subheadline)}</p>`:''}
  ${c.body?`<p style="font-size:26px;color:${t.accent2};line-height:1.8;flex:1;word-break:keep-all;">${esc(c.body)}</p>`:''}
  ${c.cta?`<div style="display:flex;align-items:center;gap:14px;background:${t.accentLight};border-radius:16px;padding:22px 32px;margin-top:auto;font-size:22px;font-weight:700;color:${t.accent};">→ ${esc(c.cta)}</div>`:''}
</div>`;
}

function cl_quote(c,t) {
  const qs=dynFont(c.headline,50,34,25);
  return `<div style="width:100%;height:100%;padding:80px 64px;display:flex;flex-direction:column;justify-content:center;background:${t.accent};">
  <div style="font-family:'Noto Serif KR',serif;font-size:180px;font-weight:900;line-height:.7;color:rgba(255,255,255,.18);">"</div>
  <blockquote style="font-size:${qs}px;font-family:'Noto Serif KR',serif;font-weight:900;color:#fff;line-height:1.35;letter-spacing:-1px;flex:1;word-break:keep-all;">${esc(c.headline)}</blockquote>
  <div style="font-family:'Noto Serif KR',serif;font-size:180px;font-weight:900;line-height:.7;color:rgba(255,255,255,.18);text-align:right;margin-top:8px;margin-bottom:24px;">"</div>
  ${c.subheadline?`<div style="display:flex;align-items:center;gap:16px;"><div style="width:40px;height:3px;background:rgba(255,255,255,.45);border-radius:2px;"></div><span style="font-size:24px;font-weight:700;color:rgba(255,255,255,.75);">${esc(c.subheadline)}</span></div>`:''}
  ${c.body?`<p style="font-size:22px;color:rgba(255,255,255,.55);line-height:1.7;margin-top:18px;word-break:keep-all;">${esc(c.body)}</p>`:''}
</div>`;
}

function cl_checklist(c,t) {
  const items=(Array.isArray(c.items)&&c.items.length)?c.items:['항목 준비 중'];
  const hs=dynFont(c.headline,50,36,16);
  const is=items.length>4?22:24;
  return `<div style="width:100%;height:100%;padding:90px 64px 80px;display:flex;flex-direction:column;">
  <h2 style="font-size:${hs}px;font-weight:900;line-height:1.22;letter-spacing:-2px;color:${t.text};margin-top:48px;margin-bottom:18px;word-break:keep-all;">${esc(c.headline)}</h2>
  ${c.subheadline?`<p style="font-size:22px;color:${t.accent2};margin-bottom:32px;word-break:keep-all;">${esc(c.subheadline)}</p>`:''}
  <div style="display:flex;flex-direction:column;gap:14px;flex:1;">
    ${items.map((it,i)=>`<div style="display:flex;align-items:center;gap:18px;background:${t.accentLight};border-radius:14px;padding:18px 24px;border-left:5px solid ${t.accent};">
      <div style="font-size:16px;font-weight:900;color:${t.accent};min-width:28px;">${String(i+1).padStart(2,'0')}</div>
      <p style="font-size:${is}px;font-weight:600;color:${t.text};flex:1;line-height:1.45;word-break:keep-all;">${esc(it)}</p>
      <div style="width:24px;height:24px;border-radius:6px;border:2px solid ${t.accent};opacity:.4;flex-shrink:0;"></div>
    </div>`).join('')}
  </div>
</div>`;
}

function cl_comparison(c,t) {
  const left=c.left||(Array.isArray(c.items)?c.items[0]:'')||'Before';
  const right=c.right||(Array.isArray(c.items)?c.items[1]:'')||'After';
  const hs=dynFont(c.headline,50,36,16);
  const cs=dynFont(left+right,26,20,40);
  return `<div style="width:100%;height:100%;padding:90px 64px 80px;display:flex;flex-direction:column;">
  <h2 style="font-size:${hs}px;font-weight:900;line-height:1.22;letter-spacing:-2px;color:${t.text};margin-top:48px;margin-bottom:16px;word-break:keep-all;">${esc(c.headline)}</h2>
  ${c.subheadline?`<p style="font-size:22px;color:${t.accent2};margin-bottom:36px;">${esc(c.subheadline)}</p>`:''}
  <div style="display:flex;align-items:stretch;flex:1;position:relative;gap:4px;">
    <div style="flex:1;background:${t.accentLight};border-radius:18px;padding:36px 32px;display:flex;flex-direction:column;gap:16px;border:2px solid ${t.accent}22;">
      <div style="font-size:12px;font-weight:900;letter-spacing:3px;color:${t.accent2};">BEFORE</div>
      <p style="font-size:${cs}px;font-weight:700;color:${t.text};line-height:1.5;word-break:keep-all;flex:1;">${esc(left)}</p>
    </div>
    <div style="position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);width:54px;height:54px;border-radius:50%;background:${t.text};color:${t.bg};display:flex;align-items:center;justify-content:center;font-size:15px;font-weight:900;z-index:2;">VS</div>
    <div style="flex:1;background:${t.accent};border-radius:18px;padding:36px 32px;display:flex;flex-direction:column;gap:16px;">
      <div style="font-size:12px;font-weight:900;letter-spacing:3px;color:rgba(255,255,255,.65);">AFTER</div>
      <p style="font-size:${cs}px;font-weight:700;color:#fff;line-height:1.5;word-break:keep-all;flex:1;">${esc(right)}</p>
    </div>
  </div>
  ${c.body?`<p style="font-size:20px;color:${t.accent2};margin-top:24px;line-height:1.6;">${esc(c.body)}</p>`:''}
</div>`;
}

function cl_timeline(c,t) {
  const steps=(Array.isArray(c.steps)&&c.steps.length)?c.steps:['단계 준비 중'];
  const hs=dynFont(c.headline,50,36,16);
  const ss=steps.length>4?21:23;
  return `<div style="width:100%;height:100%;padding:90px 64px 80px;display:flex;flex-direction:column;">
  <h2 style="font-size:${hs}px;font-weight:900;line-height:1.22;letter-spacing:-2px;color:${t.text};margin-top:48px;margin-bottom:16px;word-break:keep-all;">${esc(c.headline)}</h2>
  ${c.subheadline?`<p style="font-size:22px;color:${t.accent2};margin-bottom:36px;">${esc(c.subheadline)}</p>`:''}
  <div style="display:flex;flex-direction:column;flex:1;">
    ${steps.map((s,i)=>`<div style="display:flex;gap:18px;">
      <div style="display:flex;flex-direction:column;align-items:center;width:42px;flex-shrink:0;">
        <div style="width:42px;height:42px;border-radius:50%;background:${i===0?t.accent:t.accentLight};border:3px solid ${t.accent};display:flex;align-items:center;justify-content:center;font-size:16px;font-weight:900;color:${i===0?(t.type==='dark'?'#000':'#fff'):t.accent};">${i+1}</div>
        ${i<steps.length-1?`<div style="width:2px;flex:1;background:${t.accent};opacity:.25;margin:5px 0;"></div>`:''}
      </div>
      <div style="padding:4px 0 26px 0;flex:1;">
        <p style="font-size:${ss}px;font-weight:600;color:${t.text};line-height:1.55;word-break:keep-all;">${esc(s)}</p>
      </div>
    </div>`).join('')}
  </div>
</div>`;
}

function cl_closing(c,t,isGrad) {
  const hs=dynFont(c.headline,64,44,14);
  const barStyle=isGrad&&t.gradStart?`background:linear-gradient(90deg,${t.gradStart},${t.gradEnd})`:`background:${t.accent}`;
  return `<div style="width:100%;height:100%;padding:80px 64px;display:flex;flex-direction:column;justify-content:center;align-items:center;text-align:center;position:relative;overflow:hidden;background:${t.accent};">
  <div style="position:absolute;top:0;left:0;right:0;height:7px;${barStyle};"></div>
  <div style="font-size:72px;color:rgba(255,255,255,.9);margin-bottom:32px;">✦</div>
  <h2 style="font-size:${hs}px;font-weight:900;line-height:1.2;letter-spacing:-2px;color:#fff;margin-bottom:24px;word-break:keep-all;">${esc(c.headline)}</h2>
  ${c.subheadline?`<p style="font-size:26px;color:rgba(255,255,255,.75);line-height:1.55;margin-bottom:36px;word-break:keep-all;">${esc(c.subheadline)}</p>`:''}
  <div style="width:48px;height:3px;background:rgba(255,255,255,.4);border-radius:2px;margin-bottom:44px;"></div>
  <div style="background:rgba(255,255,255,.15);backdrop-filter:blur(8px);border:1px solid rgba(255,255,255,.25);color:#fff;padding:26px 56px;border-radius:100px;font-size:24px;font-weight:900;margin-bottom:32px;">${esc(c.cta||'저장하고 공유하기 📌')}</div>
  <div style="position:absolute;bottom:52px;font-size:16px;color:rgba(255,255,255,.3);">팔로우하면 더 많은 정보를 받을 수 있어요 →</div>
</div>`;
}

// ══════════════════════════════════════════════════════════════════════
// ② GLASSMORPHISM
// ══════════════════════════════════════════════════════════════════════
const GLASSMORPHISM = {};

GLASSMORPHISM.render = function(card, t, idx, total, series, brand) {
  const p=Math.round((idx+1)/total*100);
  const type=card.type||'content';
  const darkBg = t.type==='dark'?t.bg:'#0d0d1a';
  const acc = t.accent;
  const acc2 = t.gradEnd||t.accent2||t.accent;

  const glassBase = `
    .glass-bg{position:absolute;inset:0;z-index:0;}
    .gb1{position:absolute;width:600px;height:600px;border-radius:50%;background:${acc};opacity:.18;filter:blur(120px);top:-100px;right:-100px;}
    .gb2{position:absolute;width:500px;height:500px;border-radius:50%;background:${acc2};opacity:.12;filter:blur(100px);bottom:-80px;left:-80px;}
    .gb3{position:absolute;width:300px;height:300px;border-radius:50%;background:${acc};opacity:.08;filter:blur(80px);top:50%;left:50%;transform:translate(-50%,-50%);}
    .glass{background:rgba(255,255,255,.07);backdrop-filter:blur(24px) saturate(180%);-webkit-backdrop-filter:blur(24px);border:1px solid rgba(255,255,255,.13);border-radius:24px;}
  `;

  let inner='';
  const ctx={t,acc,acc2,darkBg,series,brand};
  if      (type==='cover')      inner=gl_cover(card,ctx);
  else if (type==='stat')       inner=gl_stat(card,ctx);
  else if (type==='tip')        inner=gl_tip(card,ctx);
  else if (type==='quote')      inner=gl_quote(card,ctx);
  else if (type==='checklist')  inner=gl_checklist(card,ctx);
  else if (type==='comparison') inner=gl_comparison(card,ctx);
  else if (type==='timeline')   inner=gl_timeline(card,ctx);
  else if (type==='closing')    inner=gl_closing(card,ctx);
  else                          inner=gl_content(card,ctx);

  const fullHtml=`
<style>
html,body{background:${darkBg}!important;}
${glassBase}
</style>
<div class="glass-bg"><div class="gb1"></div><div class="gb2"></div><div class="gb3"></div></div>
<div style="position:absolute;top:38px;left:48px;font-size:13px;font-weight:700;letter-spacing:2px;text-transform:uppercase;color:rgba(255,255,255,.45);z-index:10;">${esc(brand)}</div>
<div style="position:absolute;top:34px;right:48px;font-size:12px;font-weight:700;padding:8px 18px;border-radius:100px;background:rgba(255,255,255,.07);border:1px solid rgba(255,255,255,.13);color:rgba(255,255,255,.5);z-index:10;">${idx+1} / ${total}</div>
${inner}
<div style="position:absolute;bottom:0;left:0;right:0;height:4px;background:rgba(255,255,255,.05);z-index:999;">
  <div style="height:100%;width:${p}%;background:linear-gradient(90deg,${acc},${acc2});border-radius:2px;box-shadow:0 0 8px ${acc}88;"></div>
</div>`;

  return `<!DOCTYPE html><html><head><meta charset="utf-8">
${GFONTS}<link href="${FONT_URLS.glassmorphism}" rel="stylesheet">
<style>*{margin:0;padding:0;box-sizing:border-box;-webkit-font-smoothing:antialiased;}
html,body{width:1080px;height:1350px;overflow:hidden;background:${darkBg};color:#fff;position:relative;font-family:'Noto Sans KR',sans-serif;}</style>
</head><body>${fullHtml}</body></html>`;
};

function gl_cover(c,{t,acc,acc2,series}) {
  const hs=dynFont(c.headline,82,54,12);
  return `<div style="width:100%;height:100%;padding:110px 72px 90px;display:flex;flex-direction:column;position:relative;z-index:1;">
  <div style="border:1.5px solid ${acc}88;color:${acc};padding:10px 28px;border-radius:100px;font-size:16px;font-weight:700;letter-spacing:2px;width:fit-content;margin-bottom:48px;background:${acc}15;">${esc(series)}</div>
  <h1 style="font-size:${hs}px;font-weight:900;line-height:1.15;letter-spacing:-3px;color:#fff;margin-bottom:32px;word-break:keep-all;">${esc(c.headline)}</h1>
  <div style="width:80px;height:2px;background:linear-gradient(90deg,${acc},transparent);margin-bottom:32px;box-shadow:0 0 8px ${acc}66;"></div>
  ${c.subheadline?`<p style="font-size:28px;font-weight:300;color:rgba(255,255,255,.7);line-height:1.65;margin-bottom:24px;word-break:keep-all;">${esc(c.subheadline)}</p>`:''}
  ${c.body?`<p style="font-size:23px;color:rgba(255,255,255,.45);line-height:1.8;flex:1;word-break:keep-all;">${esc(c.body)}</p>`:''}
  <div style="position:absolute;bottom:88px;right:72px;background:rgba(255,255,255,.07);border:1px solid rgba(255,255,255,.13);padding:14px 28px;border-radius:100px;font-size:15px;color:rgba(255,255,255,.45);">스와이프 →</div>
</div>`;
}

function gl_content(c,{t,acc,acc2}) {
  const hs=dynFont(c.headline,60,40,14);
  return `<div style="width:100%;height:100%;padding:100px 72px 90px;display:flex;flex-direction:column;position:relative;z-index:1;">
  <div style="font-size:12px;letter-spacing:4px;color:${acc};font-weight:700;text-transform:uppercase;margin-bottom:20px;">CONTENT</div>
  <h2 style="font-size:${hs}px;font-weight:900;line-height:1.2;letter-spacing:-2px;color:#fff;margin-bottom:32px;word-break:keep-all;">${esc(c.headline)}</h2>
  <div class="glass" style="padding:36px 40px;flex:1;display:flex;flex-direction:column;gap:18px;">
    ${c.subheadline?`<p style="font-size:26px;font-weight:500;color:${acc};line-height:1.6;word-break:keep-all;">${esc(c.subheadline)}</p>`:''}
    ${c.body?`<p style="font-size:24px;color:rgba(255,255,255,.65);line-height:1.8;flex:1;word-break:keep-all;">${esc(c.body)}</p>`:''}
    ${c.cta?`<div style="padding:16px 28px;background:${acc}22;border:1px solid ${acc}44;border-radius:12px;color:${acc};font-size:20px;font-weight:700;width:fit-content;">${esc(c.cta)}</div>`:''}
  </div>
</div>`;
}

function gl_stat(c,{t,acc,acc2}) {
  const bn=bigNum(c.body,c.headline);
  const ns=bn.length>8?110:bn.length>5?130:155;
  return `<div style="width:100%;height:100%;padding:80px 72px;display:flex;flex-direction:column;justify-content:center;position:relative;z-index:1;">
  <p style="font-size:28px;font-weight:400;color:rgba(255,255,255,.5);margin-bottom:24px;word-break:keep-all;">${esc(c.headline)}</p>
  ${bn?`<div style="font-size:${ns}px;font-weight:900;line-height:.9;letter-spacing:-6px;background:linear-gradient(135deg,${acc},${acc2});-webkit-background-clip:text;-webkit-text-fill-color:transparent;background-clip:text;margin-bottom:28px;">${esc(bn)}</div>`:''}
  <div class="glass" style="padding:28px 36px;">
    ${c.subheadline?`<p style="font-size:28px;font-weight:700;color:#fff;line-height:1.5;margin-bottom:12px;word-break:keep-all;">${esc(c.subheadline)}</p>`:''}
    ${c.body&&bn?`<p style="font-size:22px;color:rgba(255,255,255,.5);line-height:1.7;">${esc((c.body||'').replace(bn,'').trim())}</p>`:''}
  </div>
</div>`;
}

function gl_tip(c,{t,acc,acc2}) {
  const items=Array.isArray(c.items)&&c.items.length?c.items:(c.body?[c.body]:[]);
  const hs=dynFont(c.headline,52,36,14);
  return `<div style="width:100%;height:100%;padding:100px 72px 80px;display:flex;flex-direction:column;position:relative;z-index:1;">
  <div style="background:${acc}22;border:1px solid ${acc}55;padding:8px 22px;border-radius:100px;color:${acc};font-size:14px;font-weight:900;letter-spacing:4px;width:fit-content;margin-bottom:32px;">TIP</div>
  <h2 style="font-size:${hs}px;font-weight:900;line-height:1.22;letter-spacing:-2px;color:#fff;margin-bottom:36px;word-break:keep-all;">${esc(c.headline)}</h2>
  <div style="display:flex;flex-direction:column;gap:14px;flex:1;">
    ${items.map((it,i)=>`<div class="glass" style="padding:22px 28px;border-radius:16px;display:flex;gap:20px;align-items:flex-start;">
      <div style="font-size:13px;font-weight:900;color:${acc};letter-spacing:1px;flex-shrink:0;margin-top:4px;">${String(i+1).padStart(2,'0')}</div>
      <p style="font-size:23px;color:rgba(255,255,255,.8);line-height:1.5;word-break:keep-all;">${esc(it)}</p>
    </div>`).join('')}
  </div>
</div>`;
}

function gl_quote(c,{t,acc,acc2}) {
  const qs=dynFont(c.headline,48,32,25);
  return `<div style="width:100%;height:100%;padding:80px 72px;display:flex;flex-direction:column;justify-content:center;position:relative;z-index:1;">
  <div class="glass" style="padding:60px 64px;flex:1;display:flex;flex-direction:column;justify-content:center;">
    <div style="font-size:100px;font-weight:900;line-height:.8;background:linear-gradient(135deg,${acc},${acc2});-webkit-background-clip:text;-webkit-text-fill-color:transparent;background-clip:text;">"</div>
    <p style="font-size:${qs}px;font-weight:700;color:#fff;line-height:1.45;letter-spacing:-1px;margin:16px 0 24px;word-break:keep-all;">${esc(c.headline)}</p>
    <div style="font-size:100px;font-weight:900;line-height:.8;background:linear-gradient(135deg,${acc},${acc2});-webkit-background-clip:text;-webkit-text-fill-color:transparent;background-clip:text;text-align:right;">"</div>
    ${c.subheadline?`<div style="font-size:20px;color:rgba(255,255,255,.45);margin-top:20px;padding-top:20px;border-top:1px solid rgba(255,255,255,.1);">${esc(c.subheadline)}</div>`:''}
  </div>
</div>`;
}

function gl_checklist(c,{t,acc,acc2}) {
  const items=(Array.isArray(c.items)&&c.items.length)?c.items:['항목 준비 중'];
  const hs=dynFont(c.headline,50,36,16);
  const half=Math.ceil(items.length/2);
  return `<div style="width:100%;height:100%;padding:100px 72px 80px;display:flex;flex-direction:column;position:relative;z-index:1;">
  <h2 style="font-size:${hs}px;font-weight:900;line-height:1.2;letter-spacing:-2px;color:#fff;margin-bottom:36px;word-break:keep-all;">${esc(c.headline)}</h2>
  <div style="display:flex;flex-direction:column;gap:12px;flex:1;">
    ${items.map((it,i)=>`<div class="glass" style="display:flex;align-items:center;gap:20px;padding:20px 28px;border-radius:16px;">
      <div style="width:32px;height:32px;border-radius:8px;border:${i<half?`2px solid ${acc};background:${acc}33;`:'2px solid rgba(255,255,255,.2);'}display:flex;align-items:center;justify-content:center;font-size:16px;font-weight:900;color:${acc};flex-shrink:0;">${i<half?'✓':''}</div>
      <p style="font-size:23px;color:${i<half?'#fff':'rgba(255,255,255,.45)'};line-height:1.45;word-break:keep-all;">${esc(it)}</p>
    </div>`).join('')}
  </div>
</div>`;
}

function gl_comparison(c,{t,acc,acc2}) {
  const left=c.left||'Before'; const right=c.right||'After';
  const hs=dynFont(c.headline,48,34,16);
  return `<div style="width:100%;height:100%;padding:100px 72px 80px;display:flex;flex-direction:column;position:relative;z-index:1;">
  <h2 style="font-size:${hs}px;font-weight:900;line-height:1.2;letter-spacing:-2px;color:#fff;margin-bottom:40px;word-break:keep-all;">${esc(c.headline)}</h2>
  <div style="display:flex;gap:16px;flex:1;align-items:center;position:relative;">
    <div class="glass" style="flex:1;padding:40px 36px;height:100%;display:flex;flex-direction:column;gap:18px;">
      <div style="font-size:12px;font-weight:900;letter-spacing:3px;color:rgba(255,255,255,.35);">BEFORE</div>
      <p style="font-size:26px;font-weight:700;color:rgba(255,255,255,.65);line-height:1.5;word-break:keep-all;flex:1;">${esc(left)}</p>
    </div>
    <div style="position:absolute;left:50%;transform:translateX(-50%);background:rgba(255,255,255,.07);border:1px solid rgba(255,255,255,.15);width:50px;height:50px;border-radius:50%;display:flex;align-items:center;justify-content:center;font-size:13px;font-weight:900;color:rgba(255,255,255,.6);backdrop-filter:blur(10px);z-index:2;">VS</div>
    <div style="flex:1;padding:40px 36px;height:100%;display:flex;flex-direction:column;gap:18px;background:linear-gradient(135deg,${acc}33,${acc2}22);border:1px solid ${acc}44;border-radius:24px;">
      <div style="font-size:12px;font-weight:900;letter-spacing:3px;color:${acc};">AFTER</div>
      <p style="font-size:26px;font-weight:700;color:#fff;line-height:1.5;word-break:keep-all;flex:1;">${esc(right)}</p>
    </div>
  </div>
</div>`;
}

function gl_timeline(c,{t,acc,acc2}) {
  const steps=(Array.isArray(c.steps)&&c.steps.length)?c.steps:['단계 준비 중'];
  const hs=dynFont(c.headline,48,34,16);
  return `<div style="width:100%;height:100%;padding:100px 72px 80px;display:flex;flex-direction:column;position:relative;z-index:1;">
  <h2 style="font-size:${hs}px;font-weight:900;line-height:1.2;letter-spacing:-2px;color:#fff;margin-bottom:36px;word-break:keep-all;">${esc(c.headline)}</h2>
  <div style="display:flex;flex-direction:column;flex:1;">
    ${steps.map((s,i)=>`<div style="display:flex;gap:16px;">
      <div style="display:flex;flex-direction:column;align-items:center;width:38px;flex-shrink:0;">
        <div style="width:38px;height:38px;border-radius:50%;border:2px solid ${acc};background:${i===0?acc:'rgba(255,255,255,.06)'};display:flex;align-items:center;justify-content:center;font-size:14px;font-weight:900;color:${i===0?'#000':'rgba(255,255,255,.5)'};">${i+1}</div>
        ${i<steps.length-1?`<div style="width:2px;flex:1;background:linear-gradient(to bottom,${acc}66,transparent);margin:4px 0;"></div>`:''}
      </div>
      <div class="glass" style="flex:1;padding:14px 22px;border-radius:12px;margin-bottom:10px;">
        <p style="font-size:22px;font-weight:600;color:rgba(255,255,255,.8);line-height:1.5;word-break:keep-all;">${esc(s)}</p>
      </div>
    </div>`).join('')}
  </div>
</div>`;
}

function gl_closing(c,{t,acc,acc2}) {
  const hs=dynFont(c.headline,62,42,14);
  return `<div style="width:100%;height:100%;padding:80px 72px;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;position:relative;z-index:1;">
  <div style="position:absolute;width:500px;height:500px;border-radius:50%;border:1px solid ${acc}22;"></div>
  <div style="font-size:60px;color:${acc};margin-bottom:28px;text-shadow:0 0 40px ${acc}66;">✦</div>
  <h2 style="font-size:${hs}px;font-weight:900;line-height:1.2;letter-spacing:-2px;color:#fff;margin-bottom:24px;word-break:keep-all;">${esc(c.headline)}</h2>
  ${c.subheadline?`<p style="font-size:24px;color:rgba(255,255,255,.6);line-height:1.6;margin-bottom:40px;word-break:keep-all;max-width:800px;">${esc(c.subheadline)}</p>`:''}
  <div class="glass" style="padding:26px 56px;border-radius:100px;font-size:24px;font-weight:900;color:#fff;">${esc(c.cta||'저장하고 공유하기 📌')}</div>
</div>`;
}

// ══════════════════════════════════════════════════════════════════════
// ③ BRUTALIST
// ══════════════════════════════════════════════════════════════════════
const BRUTALIST = {};
BRUTALIST.render = function(card, t, idx, total, series, brand) {
  const p=Math.round((idx+1)/total*100);
  const type=card.type||'content';
  let inner='';
  if      (type==='cover')      inner=br_cover(card,t,series);
  else if (type==='stat')       inner=br_stat(card,t);
  else if (type==='tip')        inner=br_tip(card,t);
  else if (type==='quote')      inner=br_quote(card,t);
  else if (type==='checklist')  inner=br_checklist(card,t);
  else if (type==='comparison') inner=br_comparison(card,t);
  else if (type==='timeline')   inner=br_timeline(card,t);
  else if (type==='closing')    inner=br_closing(card,t);
  else                          inner=br_content(card,t);

  return `<!DOCTYPE html><html><head><meta charset="utf-8">
${GFONTS}<link href="${FONT_URLS.brutalist}" rel="stylesheet">
<style>*{margin:0;padding:0;box-sizing:border-box;}
html,body{width:1080px;height:1350px;overflow:hidden;background:${t.bg};color:${t.text};position:relative;font-family:'Noto Sans KR',sans-serif;}
</style></head><body>
<div style="position:absolute;top:30px;left:48px;font-size:13px;font-weight:700;letter-spacing:3px;text-transform:uppercase;color:${t.accent2};z-index:10;">${esc(brand)}</div>
<div style="position:absolute;top:26px;right:40px;font-size:13px;font-weight:700;padding:8px 16px;border:3px solid ${t.text};color:${t.text};background:${t.bg};z-index:10;">${idx+1} / ${total}</div>
${inner}
<div style="position:absolute;bottom:0;left:0;right:0;height:8px;background:${t.text};z-index:999;">
  <div style="height:100%;width:${p}%;background:${t.accent};"></div>
</div>
</body></html>`;
};

function br_cover(c,t,series) {
  const hs=dynFont(c.headline,92,62,10);
  return `<div style="width:100%;height:100%;padding:80px 56px;display:flex;flex-direction:column;position:relative;">
  <div style="font-size:12px;letter-spacing:6px;color:${t.accent};font-weight:700;margin-top:48px;margin-bottom:8px;">${esc(series||'NO.01')}</div>
  <div style="font-size:120px;font-weight:900;color:${t.accent};line-height:1;margin-bottom:-20px;">/</div>
  <h1 style="font-size:${hs}px;font-weight:900;line-height:1.05;letter-spacing:-4px;color:${t.text};margin-bottom:24px;word-break:keep-all;">${esc(c.headline)}</h1>
  <div style="width:80px;height:12px;background:${t.accent};margin-bottom:32px;"></div>
  ${c.subheadline?`<p style="font-size:24px;font-weight:700;color:${t.accent2};line-height:1.5;margin-bottom:20px;word-break:keep-all;">${esc(c.subheadline)}</p>`:''}
  ${c.body?`<div style="border:3px solid ${t.text};padding:20px 24px;font-size:20px;color:${t.accent2};line-height:1.7;flex:1;word-break:keep-all;">${esc(c.body)}</div>`:''}
  <div style="position:absolute;bottom:70px;right:56px;font-size:13px;letter-spacing:4px;color:${t.accent};">SWIPE →</div>
</div>`;
}

function br_content(c,t) {
  const hs=dynFont(c.headline,64,44,14);
  return `<div style="width:100%;height:100%;padding:80px 56px;display:flex;flex-direction:column;">
  <div style="width:100%;height:8px;background:${t.text};margin-top:48px;margin-bottom:28px;"></div>
  <h2 style="font-size:${hs}px;font-weight:900;line-height:1.1;letter-spacing:-3px;color:${t.text};margin-bottom:24px;word-break:keep-all;">${esc(c.headline)}</h2>
  <div style="border-top:3px solid ${t.accent};margin-bottom:28px;"></div>
  ${c.subheadline?`<div style="font-size:26px;font-weight:900;color:${t.accent};line-height:1.4;margin-bottom:24px;word-break:keep-all;">${esc(c.subheadline)}</div>`:''}
  ${c.body?`<p style="font-size:24px;color:${t.accent2};line-height:1.8;flex:1;word-break:keep-all;">${esc(c.body)}</p>`:''}
  ${c.cta?`<div style="margin-top:auto;border:4px solid ${t.text};padding:20px 28px;font-size:22px;font-weight:900;color:${t.text};">▶ ${esc(c.cta)}</div>`:''}
</div>`;
}

function br_stat(c,t) {
  const bn=bigNum(c.body,c.headline);
  const ns=bn.length>8?130:bn.length>5?150:170;
  return `<div style="width:100%;height:100%;padding:80px 56px;display:flex;flex-direction:column;justify-content:center;">
  <div style="font-size:14px;letter-spacing:5px;color:${t.accent};font-weight:700;margin-bottom:16px;border-bottom:3px solid ${t.accent};padding-bottom:12px;">${esc(c.headline)}</div>
  ${bn?`<div style="font-size:${ns}px;font-weight:900;line-height:.9;color:${t.text};letter-spacing:-8px;margin-bottom:16px;">${esc(bn)}</div>`:''}
  <div style="width:100%;height:12px;background:${t.accent};margin:24px 0;"></div>
  ${c.subheadline?`<p style="font-size:28px;font-weight:900;color:${t.text};line-height:1.4;margin-bottom:16px;word-break:keep-all;">${esc(c.subheadline)}</p>`:''}
  ${c.body?`<p style="font-size:22px;color:${t.accent2};line-height:1.7;word-break:keep-all;">${esc((c.body||'').replace(bn,'').trim())}</p>`:''}
</div>`;
}

function br_tip(c,t) {
  const items=Array.isArray(c.items)&&c.items.length?c.items:(c.body?[c.body]:[]);
  const hs=dynFont(c.headline,56,38,14);
  return `<div style="width:100%;height:100%;padding:80px 56px;display:flex;flex-direction:column;">
  <div style="font-size:12px;letter-spacing:5px;color:${t.accent};font-weight:700;margin-top:48px;margin-bottom:16px;">[ TIP ]</div>
  <h2 style="font-size:${hs}px;font-weight:900;line-height:1.1;letter-spacing:-3px;color:${t.text};margin-bottom:32px;border-bottom:6px solid ${t.accent};padding-bottom:20px;word-break:keep-all;">${esc(c.headline)}</h2>
  <div style="display:flex;flex-direction:column;gap:16px;flex:1;">
    ${items.map((it,i)=>`<div style="display:flex;gap:16px;border-left:6px solid ${t.text};padding-left:20px;">
      <span style="font-size:15px;font-weight:700;color:${t.accent};flex-shrink:0;">${String(i+1).padStart(2,'0')}.</span>
      <p style="font-size:24px;color:${t.accent2};line-height:1.6;word-break:keep-all;">${esc(it)}</p>
    </div>`).join('')}
  </div>
</div>`;
}

function br_quote(c,t) {
  const qs=dynFont(c.headline,52,36,22);
  return `<div style="width:100%;height:100%;padding:80px 56px;display:flex;flex-direction:column;justify-content:center;background:${t.accent};">
  <div style="font-size:200px;font-weight:900;line-height:.7;color:rgba(0,0,0,.15);margin-bottom:-40px;">"</div>
  <blockquote style="font-size:${qs}px;font-weight:900;line-height:1.2;color:#fff;letter-spacing:-2px;margin-bottom:32px;word-break:keep-all;">${esc(c.headline)}</blockquote>
  <div style="width:60px;height:8px;background:#fff;margin-bottom:20px;"></div>
  ${c.subheadline?`<div style="font-size:22px;font-weight:700;color:rgba(255,255,255,.7);letter-spacing:2px;">— ${esc(c.subheadline)}</div>`:''}
</div>`;
}

function br_checklist(c,t) {
  const items=(Array.isArray(c.items)&&c.items.length)?c.items:['항목 준비 중'];
  const hs=dynFont(c.headline,52,38,16);
  return `<div style="width:100%;height:100%;padding:80px 56px;display:flex;flex-direction:column;">
  <h2 style="font-size:${hs}px;font-weight:900;line-height:1.1;letter-spacing:-3px;color:${t.text};margin-top:48px;margin-bottom:32px;padding-bottom:16px;border-bottom:8px solid ${t.text};word-break:keep-all;">${esc(c.headline)}</h2>
  <div style="display:flex;flex-direction:column;flex:1;">
    ${items.map((it,i)=>`<div style="display:flex;align-items:center;border-bottom:2px solid ${t.text};">
      <div style="width:56px;height:56px;background:${t.text};color:${t.bg};display:flex;align-items:center;justify-content:center;font-size:18px;font-weight:900;flex-shrink:0;margin-right:20px;">${i+1}</div>
      <p style="font-size:24px;font-weight:700;color:${t.text};line-height:1.4;padding:18px 0;word-break:keep-all;">${esc(it)}</p>
    </div>`).join('')}
  </div>
</div>`;
}

function br_comparison(c,t) {
  const left=c.left||'Before'; const right=c.right||'After';
  const hs=dynFont(c.headline,48,34,16);
  return `<div style="width:100%;height:100%;padding:80px 56px;display:flex;flex-direction:column;">
  <h2 style="font-size:${hs}px;font-weight:900;line-height:1.1;letter-spacing:-3px;color:${t.text};margin-top:48px;margin-bottom:24px;word-break:keep-all;">${esc(c.headline)}</h2>
  <div style="display:flex;gap:0;flex:1;border:4px solid ${t.text};">
    <div style="flex:1;padding:28px;display:flex;flex-direction:column;gap:16px;">
      <div style="font-size:11px;letter-spacing:4px;font-weight:900;color:${t.accent2};">BEFORE</div>
      <p style="font-size:26px;font-weight:700;color:${t.text};line-height:1.4;word-break:keep-all;flex:1;">${esc(left)}</p>
    </div>
    <div style="width:4px;background:${t.text};display:flex;align-items:center;justify-content:center;writing-mode:vertical-rl;font-size:24px;font-weight:900;color:${t.accent};">▶</div>
    <div style="flex:1;padding:28px;display:flex;flex-direction:column;gap:16px;background:${t.accent};">
      <div style="font-size:11px;letter-spacing:4px;font-weight:900;color:rgba(255,255,255,.7);">AFTER</div>
      <p style="font-size:26px;font-weight:700;color:#fff;line-height:1.4;word-break:keep-all;flex:1;">${esc(right)}</p>
    </div>
  </div>
  ${c.body?`<div style="font-size:18px;color:${t.accent};margin-top:16px;letter-spacing:1px;">↑ ${esc(c.body)}</div>`:''}
</div>`;
}

function br_timeline(c,t) {
  const steps=(Array.isArray(c.steps)&&c.steps.length)?c.steps:['단계 준비 중'];
  const hs=dynFont(c.headline,48,34,16);
  return `<div style="width:100%;height:100%;padding:80px 56px;display:flex;flex-direction:column;">
  <h2 style="font-size:${hs}px;font-weight:900;line-height:1.1;letter-spacing:-3px;color:${t.text};margin-top:48px;margin-bottom:32px;word-break:keep-all;">${esc(c.headline)}</h2>
  <div style="display:flex;flex-direction:column;flex:1;">
    ${steps.map((s,i)=>`<div style="display:flex;align-items:stretch;border-top:3px solid ${t.text};${i===steps.length-1?'border-bottom:3px solid '+t.text+';':''}">
      <div style="width:72px;background:${t.text};color:${t.bg};display:flex;align-items:center;justify-content:center;font-size:20px;font-weight:900;flex-shrink:0;">${String(i+1).padStart(2,'0')}</div>
      <p style="font-size:22px;font-weight:700;color:${t.text};line-height:1.45;padding:18px 20px;word-break:keep-all;">${esc(s)}</p>
    </div>`).join('')}
  </div>
</div>`;
}

function br_closing(c,t) {
  const hs=dynFont(c.headline,68,46,14);
  return `<div style="width:100%;height:100%;padding:80px 56px;display:flex;flex-direction:column;justify-content:center;background:${t.text};position:relative;">
  <div style="position:absolute;top:0;left:0;right:0;height:14px;background:${t.accent};"></div>
  <h2 style="font-size:${hs}px;font-weight:900;line-height:1.1;letter-spacing:-4px;color:${t.bg};margin-bottom:28px;word-break:keep-all;">${esc(c.headline)}</h2>
  ${c.subheadline?`<p style="font-size:24px;color:rgba(255,255,255,.55);line-height:1.6;margin-bottom:48px;word-break:keep-all;">${esc(c.subheadline)}</p>`:''}
  <div style="display:inline-block;background:${t.accent};color:#000;padding:24px 48px;font-size:24px;font-weight:900;letter-spacing:-1px;">${esc(c.cta||'저장하고 공유하기')}</div>
</div>`;
}

// ══════════════════════════════════════════════════════════════════════
// ④ EDITORIAL
// ══════════════════════════════════════════════════════════════════════
const EDITORIAL = {};
EDITORIAL.render = function(card, t, idx, total, series, brand) {
  const p=Math.round((idx+1)/total*100);
  const type=card.type||'content';
  let inner='';
  if      (type==='cover')   inner=ed_cover(card,t,series);
  else if (type==='stat')    inner=ed_stat(card,t);
  else if (type==='quote')   inner=ed_quote(card,t);
  else                       inner=ed_content(card,t);

  return `<!DOCTYPE html><html><head><meta charset="utf-8">
${GFONTS}<link href="${FONT_URLS.editorial}" rel="stylesheet">
<style>*{margin:0;padding:0;box-sizing:border-box;-webkit-font-smoothing:antialiased;}
html,body{width:1080px;height:1350px;overflow:hidden;background:${t.bg};color:${t.text};position:relative;font-family:'Noto Serif KR',serif;}
</style></head><body>
<div style="position:absolute;top:40px;left:56px;font-size:12px;font-weight:400;letter-spacing:4px;text-transform:uppercase;color:${t.accent2};font-family:'Noto Sans KR',sans-serif;z-index:10;">${esc(brand)}</div>
<div style="position:absolute;top:36px;right:56px;font-size:12px;letter-spacing:2px;color:${t.accent2};font-family:'Noto Sans KR',sans-serif;z-index:10;">${idx+1} / ${total}</div>
${inner}
<div style="position:absolute;bottom:0;left:0;right:0;height:2px;background:${t.accentLight};z-index:999;">
  <div style="height:100%;width:${p}%;background:${t.accent};"></div>
</div>
</body></html>`;
};

function ed_cover(c,t,series) {
  const hs=dynFont(c.headline,86,58,11);
  return `<div style="width:100%;height:100%;padding:90px 70px 80px;display:flex;flex-direction:column;position:relative;">
  <div style="font-size:12px;letter-spacing:8px;text-transform:uppercase;color:${t.accent};font-family:'Noto Sans KR',sans-serif;font-weight:700;margin-top:48px;margin-bottom:20px;">${esc(series||'ISSUE')}</div>
  <div style="width:100%;height:1.5px;background:${t.text};margin-bottom:32px;"></div>
  <h1 style="font-size:${hs}px;font-weight:900;line-height:1.1;letter-spacing:-4px;color:${t.text};margin-bottom:40px;word-break:keep-all;">${esc(c.headline)}</h1>
  <div style="display:flex;gap:32px;flex:1;">
    ${c.subheadline?`<p style="font-size:26px;font-weight:700;color:${t.text};line-height:1.55;flex:1.2;word-break:keep-all;">${esc(c.subheadline)}</p>`:''}
    <div style="width:1px;background:${t.accent2};opacity:.3;align-self:stretch;flex-shrink:0;"></div>
    ${c.body?`<p style="font-size:22px;color:${t.accent2};line-height:1.9;flex:1;font-family:'Noto Sans KR',sans-serif;word-break:keep-all;">${esc(c.body)}</p>`:''}
  </div>
  <div style="display:flex;gap:16px;align-items:center;font-size:13px;letter-spacing:2px;color:${t.accent2};font-family:'Noto Sans KR',sans-serif;margin-top:32px;">
    <span>${new Date().getFullYear()}</span><span>·</span><span>스와이프 →</span>
  </div>
</div>`;
}

function ed_content(c,t) {
  const hs=dynFont(c.headline,62,42,14);
  const drop=(c.headline||'')[0]||'·';
  const rest=(c.headline||'').slice(1);
  return `<div style="width:100%;height:100%;padding:90px 70px 80px;display:flex;flex-direction:column;">
  <div style="overflow:hidden;margin-top:48px;margin-bottom:24px;">
    <span style="font-size:120px;font-weight:900;color:${t.accent};line-height:.85;float:left;margin-right:8px;">${esc(drop)}</span>
    <h2 style="font-size:${hs}px;font-weight:900;line-height:1.15;letter-spacing:-2px;color:${t.text};word-break:keep-all;">${esc(rest)}</h2>
  </div>
  <div style="width:100%;height:1px;background:${t.accent2};opacity:.3;margin-bottom:28px;"></div>
  <div style="flex:1;columns:2;column-gap:32px;">
    ${c.subheadline?`<p style="font-size:25px;font-weight:700;color:${t.text};line-height:1.6;margin-bottom:18px;word-break:keep-all;break-inside:avoid;">${esc(c.subheadline)}</p>`:''}
    ${c.body?`<p style="font-size:22px;color:${t.accent2};line-height:1.85;font-family:'Noto Sans KR',sans-serif;word-break:keep-all;">${esc(c.body)}</p>`:''}
  </div>
  ${c.cta?`<div style="font-size:18px;font-weight:700;color:${t.accent};margin-top:auto;padding-top:24px;border-top:1px solid ${t.accent}44;font-family:'Noto Sans KR',sans-serif;">${esc(c.cta)} →</div>`:''}
</div>`;
}

function ed_stat(c,t) {
  const bn=bigNum(c.body,c.headline);
  const ns=bn.length>8?110:bn.length>5?130:160;
  return `<div style="width:100%;height:100%;padding:90px 70px 80px;display:flex;flex-direction:column;justify-content:center;">
  <div style="font-size:11px;letter-spacing:8px;color:${t.accent};font-family:'Noto Sans KR',sans-serif;font-weight:700;margin-bottom:24px;text-transform:uppercase;">DATA</div>
  <p style="font-size:28px;color:${t.accent2};line-height:1.5;margin-bottom:20px;font-family:'Noto Sans KR',sans-serif;word-break:keep-all;">${esc(c.headline)}</p>
  <div style="width:100%;height:1px;background:${t.text};margin-bottom:28px;"></div>
  ${bn?`<div style="font-size:${ns}px;font-weight:900;line-height:.9;letter-spacing:-6px;color:${t.text};margin-bottom:20px;">${esc(bn)}</div>`:''}
  ${c.subheadline?`<p style="font-size:28px;font-weight:700;color:${t.text};line-height:1.5;margin-bottom:14px;font-family:'Noto Sans KR',sans-serif;word-break:keep-all;">${esc(c.subheadline)}</p>`:''}
  ${c.body?`<p style="font-size:22px;color:${t.accent2};line-height:1.8;font-family:'Noto Sans KR',sans-serif;word-break:keep-all;">${esc((c.body||'').replace(bn,'').trim())}</p>`:''}
</div>`;
}

function ed_quote(c,t) {
  const qs=dynFont(c.headline,52,36,25);
  return `<div style="width:100%;height:100%;padding:90px 70px;display:flex;flex-direction:column;justify-content:center;">
  <div style="width:100%;height:1px;background:${t.text};"></div>
  <blockquote style="font-size:${qs}px;font-weight:900;line-height:1.3;letter-spacing:-2px;color:${t.text};padding:40px 0;word-break:keep-all;">${esc(c.headline)}</blockquote>
  <div style="width:100%;height:1px;background:${t.text};"></div>
  ${c.subheadline?`<div style="font-size:22px;color:${t.accent2};letter-spacing:2px;font-family:'Noto Sans KR',sans-serif;margin-top:24px;">— ${esc(c.subheadline)}</div>`:''}
  ${c.body?`<p style="font-size:22px;color:${t.accent2};line-height:1.8;margin-top:28px;font-family:'Noto Sans KR',sans-serif;word-break:keep-all;">${esc(c.body)}</p>`:''}
</div>`;
}

// ══════════════════════════════════════════════════════════════════════
// ⑤ NEON
// ══════════════════════════════════════════════════════════════════════
const NEON = {};
NEON.render = function(card, t, idx, total, series, brand) {
  const p=Math.round((idx+1)/total*100);
  const darkBg=t.type==='dark'?t.bg:'#050510';
  const acc=t.accent;
  const type=card.type||'content';
  let inner='';
  if      (type==='cover')      inner=ne_cover(card,t,acc,darkBg,series);
  else if (type==='stat')       inner=ne_stat(card,t,acc);
  else if (type==='tip')        inner=ne_tip(card,t,acc);
  else if (type==='quote')      inner=ne_quote(card,t,acc);
  else if (type==='checklist')  inner=ne_checklist(card,t,acc);
  else if (type==='closing')    inner=ne_closing(card,t,acc);
  else                          inner=ne_content(card,t,acc);

  return `<!DOCTYPE html><html><head><meta charset="utf-8">
${GFONTS}<link href="${FONT_URLS.neon}" rel="stylesheet">
<style>*{margin:0;padding:0;box-sizing:border-box;-webkit-font-smoothing:antialiased;}
html,body{width:1080px;height:1350px;overflow:hidden;background:${darkBg};color:#fff;position:relative;font-family:'Noto Sans KR',sans-serif;}
.ng{position:absolute;inset:0;background-image:linear-gradient(rgba(255,255,255,.012) 1px,transparent 1px),linear-gradient(90deg,rgba(255,255,255,.012) 1px,transparent 1px);background-size:60px 60px;pointer-events:none;}
</style></head><body>
<div class="ng"></div>
<div style="position:absolute;top:38px;left:48px;font-size:13px;font-weight:700;letter-spacing:3px;text-transform:uppercase;color:${acc};z-index:10;text-shadow:0 0 12px ${acc}88;font-family:'Space Mono',monospace;">${esc(brand)}</div>
<div style="position:absolute;top:34px;right:48px;font-size:12px;font-weight:700;padding:8px 18px;border:1px solid ${acc}55;color:${acc};z-index:10;font-family:'Space Mono',monospace;text-shadow:0 0 8px ${acc}66;">${idx+1} / ${total}</div>
${inner}
<div style="position:absolute;bottom:0;left:0;right:0;height:3px;z-index:999;">
  <div style="height:100%;width:${p}%;background:${acc};box-shadow:0 0 8px ${acc};"></div>
</div>
</body></html>`;
};

function ne_cover(c,t,acc,darkBg,series) {
  const hs=dynFont(c.headline,82,54,12);
  return `<div style="width:100%;height:100%;padding:100px 64px 80px;display:flex;flex-direction:column;position:relative;z-index:1;">
  <div style="position:absolute;top:0;left:72px;width:1px;height:100%;background:linear-gradient(to bottom,${acc}88,transparent);z-index:0;"></div>
  <div style="border:1px solid ${acc};color:${acc};padding:9px 24px;font-size:14px;font-weight:700;letter-spacing:4px;width:fit-content;margin-bottom:56px;position:relative;z-index:1;text-shadow:0 0 10px ${acc};box-shadow:0 0 16px ${acc}22;font-family:'Space Mono',monospace;">${esc(series||'SERIES')}</div>
  <h1 style="font-size:${hs}px;font-weight:900;line-height:1.1;letter-spacing:-3px;color:#fff;margin-bottom:24px;position:relative;z-index:1;word-break:keep-all;">${esc(c.headline)}</h1>
  <div style="width:100px;height:2px;background:${acc};box-shadow:0 0 20px ${acc},0 0 40px ${acc}66;margin-bottom:32px;position:relative;z-index:1;"></div>
  ${c.subheadline?`<p style="font-size:26px;font-weight:500;color:rgba(255,255,255,.7);line-height:1.65;margin-bottom:20px;position:relative;z-index:1;word-break:keep-all;">${esc(c.subheadline)}</p>`:''}
  ${c.body?`<p style="font-size:22px;color:rgba(255,255,255,.4);line-height:1.8;flex:1;position:relative;z-index:1;word-break:keep-all;">${esc(c.body)}</p>`:''}
  <div style="position:absolute;bottom:88px;right:64px;font-size:12px;letter-spacing:4px;color:${acc}99;font-family:'Space Mono',monospace;">SWIPE ▶</div>
</div>`;
}

function ne_content(c,t,acc) {
  const hs=dynFont(c.headline,60,40,14);
  return `<div style="width:100%;height:100%;padding:100px 64px 80px;display:flex;flex-direction:column;position:relative;z-index:1;">
  <div style="font-size:11px;letter-spacing:5px;color:${acc}77;font-family:'Space Mono',monospace;margin-bottom:20px;">// CONTENT</div>
  <h2 style="font-size:${hs}px;font-weight:900;line-height:1.15;letter-spacing:-2px;color:#fff;margin-bottom:24px;word-break:keep-all;">${esc(c.headline)}</h2>
  <div style="width:80px;height:1px;background:linear-gradient(90deg,${acc},transparent);margin-bottom:28px;box-shadow:0 0 8px ${acc}66;"></div>
  ${c.subheadline?`<p style="font-size:26px;font-weight:600;color:${acc};line-height:1.6;margin-bottom:22px;word-break:keep-all;text-shadow:0 0 12px ${acc}66;">${esc(c.subheadline)}</p>`:''}
  ${c.body?`<p style="font-size:24px;color:rgba(255,255,255,.55);line-height:1.8;flex:1;word-break:keep-all;">${esc(c.body)}</p>`:''}
  ${c.cta?`<div style="margin-top:auto;padding:18px 28px;border:1px solid ${acc}66;color:${acc};font-size:20px;font-weight:700;box-shadow:0 0 16px ${acc}22;">▶ ${esc(c.cta)}</div>`:''}
</div>`;
}

function ne_stat(c,t,acc) {
  const bn=bigNum(c.body,c.headline);
  const ns=bn.length>8?120:bn.length>5?145:170;
  return `<div style="width:100%;height:100%;padding:80px 64px;display:flex;flex-direction:column;justify-content:center;position:relative;z-index:1;">
  <p style="font-size:24px;color:rgba(255,255,255,.4);margin-bottom:20px;word-break:keep-all;font-family:'Space Mono',monospace;letter-spacing:1px;">${esc(c.headline)}</p>
  ${bn?`<div style="font-size:${ns}px;font-weight:900;line-height:.9;letter-spacing:-8px;color:${acc};text-shadow:0 0 60px ${acc},0 0 120px ${acc}66;margin-bottom:16px;">${esc(bn)}</div>`:''}
  <div style="width:100%;height:1px;background:linear-gradient(90deg,${acc},transparent);box-shadow:0 0 20px ${acc};margin-bottom:28px;"></div>
  ${c.subheadline?`<p style="font-size:28px;font-weight:700;color:#fff;line-height:1.5;margin-bottom:14px;word-break:keep-all;">${esc(c.subheadline)}</p>`:''}
  ${c.body?`<p style="font-size:22px;color:rgba(255,255,255,.45);line-height:1.7;word-break:keep-all;">${esc((c.body||'').replace(bn,'').trim())}</p>`:''}
</div>`;
}

function ne_tip(c,t,acc) {
  const items=Array.isArray(c.items)&&c.items.length?c.items:(c.body?[c.body]:[]);
  const hs=dynFont(c.headline,52,36,14);
  return `<div style="width:100%;height:100%;padding:100px 64px 80px;display:flex;flex-direction:column;position:relative;z-index:1;">
  <div style="font-size:14px;letter-spacing:3px;color:${acc}77;font-family:'Space Mono',monospace;margin-bottom:16px;">// TIP</div>
  <h2 style="font-size:${hs}px;font-weight:900;line-height:1.15;letter-spacing:-2px;color:#fff;margin-bottom:32px;word-break:keep-all;">${esc(c.headline)}</h2>
  <div style="display:flex;flex-direction:column;gap:12px;flex:1;">
    ${items.map((it,i)=>`<div style="display:flex;gap:16px;border-left:2px solid ${acc}66;padding-left:20px;">
      <span style="font-size:14px;font-weight:700;color:${acc}88;flex-shrink:0;font-family:'Space Mono',monospace;margin-top:4px;">[${String(i+1).padStart(2,'0')}]</span>
      <p style="font-size:24px;color:rgba(255,255,255,.7);line-height:1.55;word-break:keep-all;">${esc(it)}</p>
    </div>`).join('')}
  </div>
</div>`;
}

function ne_quote(c,t,acc) {
  const qs=dynFont(c.headline,50,34,25);
  return `<div style="width:100%;height:100%;padding:80px 64px;display:flex;flex-direction:column;justify-content:center;position:relative;z-index:1;">
  <div style="position:absolute;top:60px;left:60px;width:40px;height:40px;border-top:2px solid ${acc};border-left:2px solid ${acc};box-shadow:-4px -4px 16px ${acc}33;"></div>
  <div style="position:absolute;bottom:60px;right:60px;width:40px;height:40px;border-bottom:2px solid ${acc};border-right:2px solid ${acc};box-shadow:4px 4px 16px ${acc}33;"></div>
  <div style="padding:40px;border:1px solid ${acc}22;background:${acc}06;">
    <div style="font-size:120px;font-weight:900;color:${acc};line-height:.7;text-shadow:0 0 40px ${acc};">"</div>
    <p style="font-size:${qs}px;font-weight:700;color:#fff;line-height:1.4;letter-spacing:-1px;margin:12px 0 24px;word-break:keep-all;">${esc(c.headline)}</p>
    ${c.subheadline?`<div style="font-size:20px;color:${acc}88;font-family:'Space Mono',monospace;letter-spacing:2px;">— ${esc(c.subheadline)}</div>`:''}
  </div>
</div>`;
}

function ne_checklist(c,t,acc) {
  const items=(Array.isArray(c.items)&&c.items.length)?c.items:['항목 준비 중'];
  const hs=dynFont(c.headline,48,34,16);
  const half=Math.ceil(items.length/2);
  return `<div style="width:100%;height:100%;padding:100px 64px 80px;display:flex;flex-direction:column;position:relative;z-index:1;">
  <div style="font-size:12px;letter-spacing:4px;color:${acc}66;font-family:'Space Mono',monospace;margin-bottom:16px;">// CHECKLIST</div>
  <h2 style="font-size:${hs}px;font-weight:900;line-height:1.15;letter-spacing:-2px;color:#fff;margin-bottom:32px;word-break:keep-all;">${esc(c.headline)}</h2>
  <div style="display:flex;flex-direction:column;gap:14px;flex:1;">
    ${items.map((it,i)=>`<div style="display:flex;align-items:center;gap:20px;">
      <div style="width:28px;height:28px;border:${i<half?`1px solid ${acc};box-shadow:0 0 8px ${acc}66;`:'1px solid rgba(255,255,255,.2);'}display:flex;align-items:center;justify-content:center;font-size:14px;font-weight:900;color:${acc};flex-shrink:0;">${i<half?'✓':''}</div>
      <p style="font-size:24px;line-height:1.5;word-break:keep-all;color:${i<half?'#fff':'rgba(255,255,255,.4)'};">${esc(it)}</p>
    </div>`).join('')}
  </div>
</div>`;
}

function ne_closing(c,t,acc) {
  const hs=dynFont(c.headline,66,44,14);
  return `<div style="width:100%;height:100%;padding:80px 64px;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;position:relative;z-index:1;">
  <div style="position:absolute;width:560px;height:560px;border-radius:50%;border:1px solid ${acc}22;box-shadow:0 0 60px ${acc}11;"></div>
  <div style="position:absolute;width:380px;height:380px;border-radius:50%;border:1px solid ${acc}33;box-shadow:0 0 40px ${acc}22;"></div>
  <div style="font-size:70px;color:${acc};margin-bottom:32px;text-shadow:0 0 40px ${acc};position:relative;">✦</div>
  <h2 style="font-size:${hs}px;font-weight:900;line-height:1.15;letter-spacing:-3px;color:#fff;margin-bottom:24px;word-break:keep-all;position:relative;">${esc(c.headline)}</h2>
  ${c.subheadline?`<p style="font-size:24px;color:rgba(255,255,255,.5);line-height:1.65;margin-bottom:40px;word-break:keep-all;position:relative;max-width:800px;">${esc(c.subheadline)}</p>`:''}
  <div style="padding:24px 56px;border:1px solid ${acc};border-radius:4px;font-size:22px;font-weight:900;color:${acc};text-shadow:0 0 12px ${acc}66;box-shadow:0 0 20px ${acc}44;position:relative;">${esc(c.cta||'저장하고 공유하기')}</div>
</div>`;
}

// ══════════════════════════════════════════════════════════════════════
// ⑥ POPUP
// ══════════════════════════════════════════════════════════════════════
const POPUP = {};
POPUP.render = function(card, t, idx, total, series, brand) {
  const p=Math.round((idx+1)/total*100);
  const type=card.type||'content';
  let inner='';
  if      (type==='cover')      inner=pp_cover(card,t,series);
  else if (type==='stat')       inner=pp_stat(card,t);
  else if (type==='tip')        inner=pp_tip(card,t);
  else if (type==='quote')      inner=pp_quote(card,t);
  else if (type==='checklist')  inner=pp_checklist(card,t);
  else if (type==='timeline')   inner=pp_timeline(card,t);
  else if (type==='closing')    inner=pp_closing(card,t);
  else                          inner=pp_content(card,t);

  return `<!DOCTYPE html><html><head><meta charset="utf-8">
${GFONTS}<link href="${FONT_URLS.popup}" rel="stylesheet">
<style>*{margin:0;padding:0;box-sizing:border-box;-webkit-font-smoothing:antialiased;}
html,body{width:1080px;height:1350px;overflow:hidden;background:${t.bg};color:${t.text};position:relative;font-family:'Noto Sans KR',sans-serif;}
</style></head><body>
<div style="position:absolute;top:38px;left:48px;font-size:14px;font-weight:900;color:${t.accent2};z-index:10;">${esc(brand)}</div>
<div style="position:absolute;top:34px;right:48px;font-size:13px;font-weight:900;padding:8px 18px;border-radius:100px;background:${t.accent};color:${t.type==='dark'?'#000':'#fff'};z-index:10;">${idx+1} / ${total}</div>
${inner}
<div style="position:absolute;bottom:0;left:0;right:0;height:8px;background:${t.accentLight};z-index:999;">
  <div style="height:100%;width:${p}%;border-radius:0 100px 100px 0;background:${t.accent};"></div>
</div>
</body></html>`;
};

function pp_cover(c,t,series) {
  const hs=dynFont(c.headline,76,52,12);
  return `<div style="width:100%;height:100%;padding:90px 60px 80px;display:flex;flex-direction:column;position:relative;overflow:hidden;">
  <div style="position:absolute;right:-40px;top:-40px;width:220px;height:220px;border-radius:50%;background:${t.accent};opacity:.15;"></div>
  <div style="position:absolute;left:-60px;bottom:80px;width:280px;height:280px;border-radius:50%;background:${t.accent2||t.accent};opacity:.1;"></div>
  <div style="background:${t.accent};color:${t.type==='dark'?'#000':'#fff'};padding:12px 28px;border-radius:100px;font-size:16px;font-weight:900;width:fit-content;margin-bottom:40px;margin-top:48px;position:relative;z-index:1;">${esc(series||'NEW')} ✨</div>
  <h1 style="font-size:${hs}px;font-weight:900;line-height:1.18;letter-spacing:-3px;color:${t.text};margin-bottom:36px;word-break:keep-all;position:relative;z-index:1;">${esc(c.headline)}</h1>
  ${c.subheadline?`<div style="background:${t.accentLight};border-radius:24px 24px 24px 4px;padding:20px 28px;font-size:24px;font-weight:700;color:${t.text};line-height:1.55;margin-bottom:24px;position:relative;z-index:1;word-break:keep-all;border:2px solid ${t.accent}22;">${esc(c.subheadline)}</div>`:''}
  ${c.body?`<p style="font-size:22px;color:${t.accent2};line-height:1.8;flex:1;position:relative;z-index:1;word-break:keep-all;">${esc(c.body)}</p>`:''}
  <div style="position:absolute;bottom:72px;left:60px;font-size:15px;font-weight:700;color:${t.accent2};z-index:1;">→ 스와이프해서 더 보기</div>
</div>`;
}

function pp_content(c,t) {
  const hs=dynFont(c.headline,58,40,14);
  return `<div style="width:100%;height:100%;padding:90px 60px 80px;display:flex;flex-direction:column;">
  <div style="background:${t.accentLight};border:2px solid ${t.accent}33;border-radius:100px;padding:10px 22px;font-size:14px;font-weight:900;color:${t.accent};width:fit-content;margin-top:48px;margin-bottom:28px;">📌 CONTENT</div>
  <h2 style="font-size:${hs}px;font-weight:900;line-height:1.2;letter-spacing:-2px;color:${t.text};margin-bottom:28px;word-break:keep-all;">${esc(c.headline)}</h2>
  <div style="background:${t.accentLight};border-radius:28px 28px 28px 4px;padding:28px 32px;flex:1;display:flex;flex-direction:column;gap:18px;border:2px solid ${t.accent}18;">
    ${c.subheadline?`<p style="font-size:26px;font-weight:700;color:${t.text};line-height:1.55;word-break:keep-all;">${esc(c.subheadline)}</p>`:''}
    ${c.body?`<p style="font-size:24px;color:${t.accent2};line-height:1.8;word-break:keep-all;">${esc(c.body)}</p>`:''}
  </div>
  ${c.cta?`<div style="margin-top:24px;background:${t.accent};color:${t.type==='dark'?'#000':'#fff'};padding:20px 32px;border-radius:16px;font-size:22px;font-weight:900;">👉 ${esc(c.cta)}</div>`:''}
</div>`;
}

function pp_stat(c,t) {
  const bn=bigNum(c.body,c.headline);
  const ns=bn.length>8?110:bn.length>5?130:155;
  return `<div style="width:100%;height:100%;padding:80px 60px;display:flex;flex-direction:column;justify-content:center;">
  <div style="font-size:60px;margin-bottom:16px;">📊</div>
  <div style="background:${t.accent};color:${t.type==='dark'?'#000':'#fff'};padding:12px 24px;border-radius:100px;font-size:20px;font-weight:700;width:fit-content;margin-bottom:24px;">${esc(c.headline)}</div>
  ${bn?`<div style="font-size:${ns}px;font-weight:900;line-height:.9;letter-spacing:-6px;color:${t.text};margin-bottom:24px;">${esc(bn)}</div>`:''}
  <div style="background:${t.accentLight};border-radius:24px;padding:28px 32px;border:2px solid ${t.accent}22;">
    ${c.subheadline?`<p style="font-size:26px;font-weight:700;color:${t.text};line-height:1.5;margin-bottom:12px;word-break:keep-all;">${esc(c.subheadline)}</p>`:''}
    ${c.body?`<p style="font-size:22px;color:${t.accent2};line-height:1.7;word-break:keep-all;">${esc((c.body||'').replace(bn,'').trim())}</p>`:''}
  </div>
</div>`;
}

function pp_tip(c,t) {
  const items=Array.isArray(c.items)&&c.items.length?c.items:(c.body?[c.body]:[]);
  const hs=dynFont(c.headline,52,36,14);
  const emojis=['💡','🎯','⭐','✨','🔥','💎','🚀'];
  return `<div style="width:100%;height:100%;padding:90px 60px 80px;display:flex;flex-direction:column;">
  <div style="font-size:15px;font-weight:900;letter-spacing:2px;color:${t.accent};margin-top:48px;margin-bottom:16px;">💡 TIP</div>
  <h2 style="font-size:${hs}px;font-weight:900;line-height:1.2;letter-spacing:-2px;color:${t.text};margin-bottom:32px;word-break:keep-all;">${esc(c.headline)}</h2>
  <div style="display:flex;flex-direction:column;gap:14px;flex:1;">
    ${items.map((it,i)=>`<div style="display:flex;align-items:flex-start;gap:16px;background:${t.accentLight};border-radius:20px;padding:18px 24px;border:2px solid ${t.accent}15;">
      <span style="font-size:26px;flex-shrink:0;">${emojis[i%emojis.length]}</span>
      <p style="font-size:23px;color:${t.text};line-height:1.5;word-break:keep-all;font-weight:600;">${esc(it)}</p>
    </div>`).join('')}
  </div>
</div>`;
}

function pp_quote(c,t) {
  const qs=dynFont(c.headline,50,34,25);
  return `<div style="width:100%;height:100%;padding:80px 60px;display:flex;flex-direction:column;justify-content:center;">
  <div style="background:${t.accentLight};border-radius:32px;padding:48px 52px;flex:1;display:flex;flex-direction:column;justify-content:center;position:relative;border:2px solid ${t.accent}22;">
    <div style="font-size:64px;margin-bottom:24px;">💬</div>
    <p style="font-size:${qs}px;font-weight:900;line-height:1.35;letter-spacing:-2px;color:${t.text};word-break:keep-all;">${esc(c.headline)}</p>
    <div style="position:absolute;bottom:-28px;left:72px;width:0;height:0;border-left:28px solid transparent;border-top:28px solid ${t.accentLight};"></div>
  </div>
  ${c.subheadline?`<div style="font-size:22px;font-weight:700;color:${t.accent2};margin-top:44px;padding-left:16px;">— ${esc(c.subheadline)}</div>`:''}
</div>`;
}

function pp_checklist(c,t) {
  const items=(Array.isArray(c.items)&&c.items.length)?c.items:['항목 준비 중'];
  const hs=dynFont(c.headline,48,34,16);
  const emojis=['✅','🎯','⭐','💡','🔑','📌','🏆'];
  return `<div style="width:100%;height:100%;padding:90px 60px 80px;display:flex;flex-direction:column;">
  <h2 style="font-size:${hs}px;font-weight:900;line-height:1.2;letter-spacing:-2px;color:${t.text};margin-top:48px;margin-bottom:28px;word-break:keep-all;">${esc(c.headline)}</h2>
  <div style="display:flex;flex-direction:column;gap:12px;flex:1;">
    ${items.map((it,i)=>`<div style="display:flex;align-items:center;gap:16px;background:${t.accentLight};border-radius:18px;padding:18px 24px;border-left:6px solid ${t.accent};">
      <span style="font-size:28px;flex-shrink:0;">${emojis[i%emojis.length]}</span>
      <p style="font-size:23px;font-weight:700;color:${t.text};line-height:1.45;word-break:keep-all;">${esc(it)}</p>
    </div>`).join('')}
  </div>
</div>`;
}

function pp_timeline(c,t) {
  const steps=(Array.isArray(c.steps)&&c.steps.length)?c.steps:['단계 준비 중'];
  const hs=dynFont(c.headline,48,34,16);
  const emojis=['🚀','⚡','🎯','✨','🏆','💎'];
  return `<div style="width:100%;height:100%;padding:90px 60px 80px;display:flex;flex-direction:column;">
  <h2 style="font-size:${hs}px;font-weight:900;line-height:1.2;letter-spacing:-2px;color:${t.text};margin-top:48px;margin-bottom:32px;word-break:keep-all;">${esc(c.headline)}</h2>
  <div style="display:flex;flex-direction:column;gap:14px;flex:1;">
    ${steps.map((s,i)=>`<div style="display:flex;align-items:center;gap:20px;background:${t.accentLight};border-radius:20px;padding:18px 24px;border:2px solid ${t.accent}15;">
      <span style="font-size:36px;flex-shrink:0;">${emojis[i%emojis.length]}</span>
      <div>
        <div style="font-size:11px;font-weight:900;letter-spacing:3px;color:${t.accent};margin-bottom:4px;">STEP ${String(i+1).padStart(2,'0')}</div>
        <p style="font-size:22px;font-weight:700;color:${t.text};line-height:1.45;word-break:keep-all;">${esc(s)}</p>
      </div>
    </div>`).join('')}
  </div>
</div>`;
}

function pp_closing(c,t) {
  const hs=dynFont(c.headline,62,42,14);
  return `<div style="width:100%;height:100%;padding:80px 60px;display:flex;flex-direction:column;justify-content:center;align-items:center;text-align:center;position:relative;overflow:hidden;background:${t.text};">
  <div style="position:absolute;right:-80px;top:-80px;width:320px;height:320px;border-radius:50%;background:${t.accent};opacity:.12;"></div>
  <div style="position:absolute;left:-60px;bottom:-60px;width:260px;height:260px;border-radius:50%;background:${t.accent2||t.accent};opacity:.08;"></div>
  <div style="background:${t.accent};color:${t.type==='dark'?'#000':'#fff'};padding:12px 28px;border-radius:100px;font-size:16px;font-weight:900;margin-bottom:32px;position:relative;z-index:1;">🎉 완독 축하!</div>
  <h2 style="font-size:${hs}px;font-weight:900;line-height:1.2;letter-spacing:-2px;color:${t.bg};margin-bottom:28px;word-break:keep-all;position:relative;z-index:1;">${esc(c.headline)}</h2>
  ${c.subheadline?`<div style="background:${t.accent}22;border-radius:24px;padding:20px 28px;font-size:24px;font-weight:700;color:${t.bg};line-height:1.55;margin-bottom:32px;position:relative;z-index:1;word-break:keep-all;">${esc(c.subheadline)}</div>`:''}
  <div style="background:${t.accent};color:${t.type==='dark'?'#000':'#fff'};padding:24px 52px;border-radius:100px;font-size:24px;font-weight:900;margin-bottom:24px;position:relative;z-index:1;">${esc(c.cta||'📌 저장하고 공유하기')}</div>
</div>`;
}

// ══════════════════════════════════════════════════════════════════════
// ⑦ THREED
// ══════════════════════════════════════════════════════════════════════
const THREED = {};
THREED.render = function(card, t, idx, total, series, brand) {
  const p=Math.round((idx+1)/total*100);
  const isGrad=t.type==='gradient';
  const type=card.type||'content';
  let inner='';
  if      (type==='cover')      inner=td_cover(card,t,series,isGrad);
  else if (type==='stat')       inner=td_stat(card,t);
  else if (type==='tip')        inner=td_tip(card,t);
  else if (type==='quote')      inner=td_quote(card,t);
  else if (type==='checklist')  inner=td_checklist(card,t);
  else if (type==='closing')    inner=td_closing(card,t,isGrad);
  else                          inner=td_content(card,t);

  return `<!DOCTYPE html><html><head><meta charset="utf-8">
${GFONTS}<link href="${FONT_URLS.threed}" rel="stylesheet">
<style>*{margin:0;padding:0;box-sizing:border-box;-webkit-font-smoothing:antialiased;}
html,body{width:1080px;height:1350px;overflow:hidden;background:${t.bg};color:${t.text};position:relative;font-family:'Noto Sans KR',sans-serif;}
</style></head><body>
<div style="position:absolute;top:38px;left:48px;font-size:14px;font-weight:700;letter-spacing:2px;text-transform:uppercase;color:${t.accent2};z-index:10;">${esc(brand)}</div>
<div style="position:absolute;top:34px;right:48px;font-size:13px;font-weight:700;padding:8px 20px;border-radius:8px;background:${t.accentLight};color:${t.text};box-shadow:3px 3px 0 ${t.accent}55;z-index:10;">${idx+1} / ${total}</div>
${inner}
<div style="position:absolute;bottom:0;left:0;right:0;height:6px;background:${t.accentLight};z-index:999;">
  <div style="height:100%;width:${p}%;background:${t.accent};box-shadow:0 -2px 8px ${t.accent}44;"></div>
</div>
</body></html>`;
};

function td_cover(c,t,series,isGrad) {
  const hs=dynFont(c.headline,80,54,12);
  const gb=isGrad&&t.gradStart?`linear-gradient(135deg,${t.gradStart},${t.gradEnd})`:`linear-gradient(135deg,${t.accent}ee,${t.dark||t.accent}dd)`;
  return `<div style="width:100%;height:100%;padding:60px 64px 80px;display:flex;flex-direction:column;position:relative;">
  <div style="position:absolute;left:80px;right:56px;top:90px;height:680px;background:${t.accent}44;border-radius:24px;transform:translateY(12px) scale(.96);filter:blur(20px);z-index:0;"></div>
  <div style="width:100%;height:660px;border-radius:28px;position:relative;overflow:hidden;z-index:1;box-shadow:0 20px 60px ${t.accent}44,-4px 0 0 ${t.dark||t.accent}66,4px 0 0 ${t.dark||t.accent}44;background:${gb};">
    <div style="padding:52px 56px;height:100%;display:flex;flex-direction:column;">
      <div style="background:rgba(255,255,255,.15);backdrop-filter:blur(10px);border:1px solid rgba(255,255,255,.25);color:#fff;padding:10px 24px;border-radius:100px;font-size:16px;font-weight:700;width:fit-content;margin-bottom:40px;">${esc(series)}</div>
      <h1 style="font-size:${hs}px;font-weight:900;line-height:1.1;letter-spacing:-3px;color:#fff;margin-bottom:24px;word-break:keep-all;text-shadow:0 2px 20px rgba(0,0,0,.3);">${esc(c.headline)}</h1>
      ${c.subheadline?`<p style="font-size:26px;font-weight:400;color:rgba(255,255,255,.8);line-height:1.6;word-break:keep-all;">${esc(c.subheadline)}</p>`:''}
    </div>
    <div style="position:absolute;top:-40%;right:-20%;width:60%;height:180%;background:linear-gradient(135deg,rgba(255,255,255,.12),transparent);pointer-events:none;transform:rotate(-20deg);"></div>
  </div>
  <div style="flex:1;padding:32px 8px 0;display:flex;flex-direction:column;z-index:1;">
    ${c.body?`<p style="font-size:24px;color:${t.accent2};line-height:1.8;flex:1;word-break:keep-all;">${esc(c.body)}</p>`:''}
    <div style="font-size:15px;font-weight:700;color:${t.accent2};margin-top:auto;">스와이프 →</div>
  </div>
</div>`;
}

function td_content(c,t) {
  const hs=dynFont(c.headline,58,40,14);
  return `<div style="width:100%;height:100%;padding:70px 56px 80px;display:flex;flex-direction:column;justify-content:center;">
  <div style="background:${t.accentLight};border-radius:24px;flex:1;margin-top:56px;position:relative;overflow:hidden;box-shadow:6px 6px 0 ${t.accent}33,10px 10px 0 ${t.accent}18;border:1px solid ${t.accent}22;">
    <div style="position:absolute;top:0;left:0;right:0;height:4px;background:linear-gradient(90deg,${t.accent},${t.accent}44);"></div>
    <div style="padding:44px 48px;height:100%;display:flex;flex-direction:column;">
      <h2 style="font-size:${hs}px;font-weight:900;line-height:1.2;letter-spacing:-2px;color:${t.text};margin-bottom:24px;word-break:keep-all;">${esc(c.headline)}</h2>
      <div style="width:56px;height:5px;background:${t.accent};border-radius:3px;margin-bottom:28px;box-shadow:0 2px 8px ${t.accent}44;"></div>
      ${c.subheadline?`<p style="font-size:26px;font-weight:600;color:${t.accent};line-height:1.6;margin-bottom:22px;word-break:keep-all;">${esc(c.subheadline)}</p>`:''}
      ${c.body?`<p style="font-size:24px;color:${t.accent2};line-height:1.8;flex:1;word-break:keep-all;">${esc(c.body)}</p>`:''}
      ${c.cta?`<div style="margin-top:auto;background:${t.accent};color:${t.type==='dark'?'#000':'#fff'};padding:18px 32px;border-radius:12px;font-size:20px;font-weight:700;box-shadow:3px 3px 0 ${t.dark||t.accent}66;width:fit-content;">${esc(c.cta)}</div>`:''}
    </div>
  </div>
</div>`;
}

function td_stat(c,t) {
  const bn=bigNum(c.body,c.headline);
  const ns=bn.length>8?120:bn.length>5?145:168;
  return `<div style="width:100%;height:100%;padding:80px 56px;display:flex;flex-direction:column;justify-content:center;position:relative;">
  <div style="position:absolute;right:40px;bottom:100px;width:340px;height:340px;border-radius:50%;background:${t.accent};opacity:.06;filter:blur(40px);"></div>
  <p style="font-size:28px;font-weight:600;color:${t.accent2};margin-bottom:28px;line-height:1.4;word-break:keep-all;">${esc(c.headline)}</p>
  ${bn?`<div style="font-size:${ns}px;font-weight:900;line-height:.9;letter-spacing:-8px;color:${t.accent};margin-bottom:20px;text-shadow:4px 4px 0 ${t.dark||t.accent}44;">${esc(bn)}</div>`:''}
  <div style="background:${t.accentLight};border-radius:18px;padding:28px 36px;border:1px solid ${t.accent}22;box-shadow:4px 4px 0 ${t.accent}22;">
    ${c.subheadline?`<p style="font-size:28px;font-weight:700;color:${t.text};line-height:1.5;margin-bottom:14px;word-break:keep-all;">${esc(c.subheadline)}</p>`:''}
    ${c.body?`<p style="font-size:22px;color:${t.accent2};line-height:1.7;word-break:keep-all;">${esc((c.body||'').replace(bn,'').trim())}</p>`:''}
  </div>
</div>`;
}

function td_tip(c,t) {
  const items=Array.isArray(c.items)&&c.items.length?c.items:(c.body?[c.body]:[]);
  const hs=dynFont(c.headline,52,36,14);
  return `<div style="width:100%;height:100%;padding:90px 56px 80px;display:flex;flex-direction:column;">
  <div style="background:${t.accent};color:${t.type==='dark'?'#000':'#fff'};padding:9px 22px;border-radius:100px;font-size:14px;font-weight:900;letter-spacing:3px;width:fit-content;margin-bottom:24px;margin-top:48px;box-shadow:3px 3px 0 ${t.dark||t.accent}66;">TIP</div>
  <h2 style="font-size:${hs}px;font-weight:900;line-height:1.2;letter-spacing:-2px;color:${t.text};margin-bottom:32px;word-break:keep-all;">${esc(c.headline)}</h2>
  <div style="display:flex;flex-direction:column;gap:14px;flex:1;">
    ${items.map((it,i)=>`<div style="background:${t.accentLight};border-radius:16px;padding:20px 28px;display:flex;gap:18px;align-items:flex-start;border:1px solid ${t.accent}22;box-shadow:${i%2===0?'3px 3px 0':'4px 4px 0'} ${t.accent}22;">
      <div style="width:36px;height:36px;border-radius:10px;background:${t.accent};color:${t.type==='dark'?'#000':'#fff'};display:flex;align-items:center;justify-content:center;font-size:16px;font-weight:900;flex-shrink:0;box-shadow:2px 2px 0 ${t.dark||t.accent}66;">${i+1}</div>
      <p style="font-size:23px;color:${t.text};line-height:1.5;word-break:keep-all;font-weight:600;">${esc(it)}</p>
    </div>`).join('')}
  </div>
</div>`;
}

function td_quote(c,t) {
  const qs=dynFont(c.headline,50,34,25);
  return `<div style="width:100%;height:100%;padding:80px 56px;display:flex;flex-direction:column;justify-content:center;">
  <div style="background:${t.accent};border-radius:24px;padding:56px 60px;flex:1;position:relative;overflow:hidden;box-shadow:8px 8px 0 ${t.dark||t.accent}66,14px 14px 0 ${t.accent}33;">
    <div style="position:absolute;top:-40px;right:-40px;width:200px;height:200px;border-radius:50%;background:rgba(255,255,255,.08);"></div>
    <div style="font-size:100px;font-weight:900;color:rgba(255,255,255,.18);line-height:.7;margin-bottom:-20px;">"</div>
    <p style="font-size:${qs}px;font-weight:900;line-height:1.35;color:#fff;letter-spacing:-2px;word-break:keep-all;position:relative;z-index:1;">${esc(c.headline)}</p>
    ${c.subheadline?`<div style="display:flex;align-items:center;gap:16px;margin-top:32px;position:relative;z-index:1;"><div style="width:40px;height:3px;background:rgba(255,255,255,.4);border-radius:2px;"></div><span style="font-size:22px;font-weight:600;color:rgba(255,255,255,.75);">${esc(c.subheadline)}</span></div>`:''}
  </div>
</div>`;
}

function td_checklist(c,t) {
  const items=(Array.isArray(c.items)&&c.items.length)?c.items:['항목 준비 중'];
  const hs=dynFont(c.headline,50,36,16);
  return `<div style="width:100%;height:100%;padding:90px 56px 80px;display:flex;flex-direction:column;">
  <h2 style="font-size:${hs}px;font-weight:900;line-height:1.2;letter-spacing:-2px;color:${t.text};margin-top:48px;margin-bottom:32px;word-break:keep-all;">${esc(c.headline)}</h2>
  <div style="display:flex;flex-direction:column;gap:12px;flex:1;">
    ${items.map((it,i)=>`<div style="display:flex;align-items:center;gap:18px;background:${t.accentLight};border-radius:14px;padding:18px 24px;border:1px solid ${t.accent}22;box-shadow:3px 3px 0 ${t.accent}22;border-left:5px solid ${t.accent};">
      <div style="width:28px;height:28px;border-radius:8px;background:${t.accent};color:${t.type==='dark'?'#000':'#fff'};display:flex;align-items:center;justify-content:center;font-size:14px;font-weight:900;flex-shrink:0;box-shadow:2px 2px 0 ${t.dark||t.accent}55;">✓</div>
      <p style="font-size:23px;font-weight:600;color:${t.text};line-height:1.45;word-break:keep-all;">${esc(it)}</p>
    </div>`).join('')}
  </div>
</div>`;
}

function td_closing(c,t,isGrad) {
  const hs=dynFont(c.headline,64,44,14);
  const gb=isGrad&&t.gradStart?`linear-gradient(135deg,${t.gradStart},${t.gradEnd})`:`linear-gradient(135deg,${t.accent},${t.dark||t.accent})`;
  return `<div style="width:100%;height:100%;padding:80px 56px;display:flex;flex-direction:column;justify-content:center;align-items:center;text-align:center;position:relative;">
  <div style="position:absolute;inset:24px;border-radius:28px;background:${gb};box-shadow:8px 8px 0 ${t.dark||t.accent}55,14px 14px 0 ${t.accent}33;"></div>
  <div style="position:relative;z-index:1;display:flex;flex-direction:column;align-items:center;">
    <div style="font-size:60px;color:rgba(255,255,255,.9);margin-bottom:24px;">✦</div>
    <h2 style="font-size:${hs}px;font-weight:900;line-height:1.2;letter-spacing:-2px;color:#fff;margin-bottom:24px;word-break:keep-all;">${esc(c.headline)}</h2>
    ${c.subheadline?`<p style="font-size:24px;color:rgba(255,255,255,.75);line-height:1.6;margin-bottom:36px;word-break:keep-all;">${esc(c.subheadline)}</p>`:''}
    <div style="background:rgba(255,255,255,.15);border:1px solid rgba(255,255,255,.3);color:#fff;padding:24px 52px;border-radius:100px;font-size:24px;font-weight:900;box-shadow:3px 3px 0 rgba(0,0,0,.2);">${esc(c.cta||'저장하고 공유하기 📌')}</div>
  </div>
</div>`;
}

// ══════════════════════════════════════════════════════════════════════
// ⑧ MAGAZINE
// ══════════════════════════════════════════════════════════════════════
const MAGAZINE = {};
MAGAZINE.render = function(card, t, idx, total, series, brand) {
  const p=Math.round((idx+1)/total*100);
  const type=card.type||'content';
  let inner='';
  if      (type==='cover')   inner=mg_cover(card,t,series);
  else if (type==='stat')    inner=mg_stat(card,t);
  else if (type==='quote')   inner=mg_quote(card,t);
  else if (type==='closing') inner=mg_closing(card,t);
  else                       inner=mg_content(card,t);

  return `<!DOCTYPE html><html><head><meta charset="utf-8">
${GFONTS}<link href="${FONT_URLS.magazine}" rel="stylesheet">
<style>*{margin:0;padding:0;box-sizing:border-box;-webkit-font-smoothing:antialiased;}
html,body{width:1080px;height:1350px;overflow:hidden;background:${t.bg};color:${t.text};position:relative;font-family:'Noto Serif KR',serif;}
</style></head><body>
${inner}
<div style="position:absolute;bottom:0;left:0;right:0;height:4px;background:${t.accentLight};z-index:999;">
  <div style="height:100%;width:${p}%;background:${t.accent};"></div>
</div>
</body></html>`;
};

function mg_cover(c,t,series) {
  const hs=dynFont(c.headline,94,62,10);
  return `<div style="width:100%;height:100%;display:flex;flex-direction:column;position:relative;overflow:hidden;">
  <div style="background:${t.accent};padding:20px 56px;display:flex;align-items:center;justify-content:space-between;">
    <span style="font-size:13px;font-weight:700;letter-spacing:6px;color:${t.type==='dark'?'#000':'#fff'};text-transform:uppercase;font-family:'Noto Sans KR',sans-serif;">${esc(series||'MAGAZINE')}</span>
    <span style="font-size:12px;color:${t.type==='dark'?'rgba(0,0,0,.6)':'rgba(255,255,255,.6)'};font-family:'Noto Sans KR',sans-serif;">${new Date().toLocaleDateString('ko')}</span>
  </div>
  <div style="flex:1;padding:52px 56px 40px;display:flex;flex-direction:column;position:relative;">
    <div style="position:absolute;right:0;top:0;width:3px;height:100%;background:${t.accent};opacity:.15;"></div>
    <h1 style="font-size:${hs}px;font-weight:900;line-height:1.02;letter-spacing:-5px;color:${t.text};margin-bottom:0;word-break:keep-all;flex:1;">${esc(c.headline)}</h1>
    <div style="display:flex;gap:32px;border-top:2px solid ${t.text};padding-top:28px;margin-top:28px;">
      ${c.subheadline?`<p style="font-size:24px;font-weight:700;color:${t.text};line-height:1.5;flex:1;word-break:keep-all;">${esc(c.subheadline)}</p>`:''}
      <div style="width:1px;background:${t.text};opacity:.2;flex-shrink:0;"></div>
      ${c.body?`<p style="font-size:20px;color:${t.accent2};line-height:1.8;flex:1;font-family:'Noto Sans KR',sans-serif;word-break:keep-all;">${esc(c.body)}</p>`:''}
    </div>
  </div>
  <div style="background:${t.text};padding:18px 56px;display:flex;align-items:center;gap:24px;">
    <span style="font-size:13px;letter-spacing:3px;color:${t.bg};font-family:'Noto Sans KR',sans-serif;font-weight:700;">스와이프 →</span>
  </div>
</div>`;
}

function mg_content(c,t) {
  const hs=dynFont(c.headline,68,46,13);
  return `<div style="width:100%;height:100%;display:flex;position:relative;overflow:hidden;">
  <div style="width:8px;background:${t.accent};flex-shrink:0;"></div>
  <div style="flex:1;padding:80px 52px 80px 48px;display:flex;flex-direction:column;">
    <div style="font-size:11px;letter-spacing:6px;color:${t.accent};font-family:'Noto Sans KR',sans-serif;font-weight:700;margin-top:48px;margin-bottom:20px;text-transform:uppercase;">${esc((c.type||'content').toUpperCase())}</div>
    <h2 style="font-size:${hs}px;font-weight:900;line-height:1.08;letter-spacing:-3px;color:${t.text};margin-bottom:28px;word-break:keep-all;">${esc(c.headline)}</h2>
    <div style="display:flex;gap:4px;margin-bottom:28px;">
      <div style="width:60px;height:4px;background:${t.accent};border-radius:2px;"></div>
      <div style="width:20px;height:4px;background:${t.accentLight};border-radius:2px;"></div>
    </div>
    ${c.subheadline?`<p style="font-size:26px;font-weight:700;color:${t.text};line-height:1.55;margin-bottom:22px;word-break:keep-all;">${esc(c.subheadline)}</p>`:''}
    ${c.body?`<p style="font-size:23px;color:${t.accent2};line-height:1.85;flex:1;font-family:'Noto Sans KR',sans-serif;word-break:keep-all;">${esc(c.body)}</p>`:''}
    ${c.cta?`<div style="font-size:18px;font-weight:700;color:${t.accent};margin-top:auto;padding-top:20px;border-top:1px solid ${t.accent}33;font-family:'Noto Sans KR',sans-serif;">${esc(c.cta)} →</div>`:''}
  </div>
</div>`;
}

function mg_stat(c,t) {
  const bn=bigNum(c.body,c.headline);
  const ns=bn.length>8?120:bn.length>5?150:180;
  return `<div style="width:100%;height:100%;display:flex;flex-direction:column;position:relative;overflow:hidden;">
  <div style="background:${t.accent};padding:32px 56px;">
    <div style="font-size:11px;letter-spacing:8px;color:${t.type==='dark'?'#000':'#fff'};font-family:'Noto Sans KR',sans-serif;font-weight:700;opacity:.7;text-transform:uppercase;margin-bottom:8px;">FIGURE</div>
    <p style="font-size:26px;font-weight:700;color:${t.type==='dark'?'#000':'#fff'};line-height:1.4;word-break:keep-all;">${esc(c.headline)}</p>
  </div>
  <div style="flex:1;padding:40px 56px;display:flex;flex-direction:column;justify-content:center;">
    ${bn?`<div style="font-size:${ns}px;font-weight:900;line-height:.9;letter-spacing:-8px;color:${t.text};margin-bottom:24px;">${esc(bn)}</div>`:''}
    ${c.subheadline?`<p style="font-size:28px;font-weight:700;color:${t.text};line-height:1.5;margin-bottom:16px;font-family:'Noto Sans KR',sans-serif;word-break:keep-all;">${esc(c.subheadline)}</p>`:''}
    ${c.body?`<p style="font-size:22px;color:${t.accent2};line-height:1.8;font-family:'Noto Sans KR',sans-serif;word-break:keep-all;">${esc((c.body||'').replace(bn,'').trim())}</p>`:''}
  </div>
</div>`;
}

function mg_quote(c,t) {
  const qs=dynFont(c.headline,56,38,22);
  return `<div style="width:100%;height:100%;display:flex;flex-direction:column;justify-content:center;padding:80px 64px;position:relative;">
  <div style="position:absolute;left:0;top:0;bottom:0;width:120px;background:${t.accent};"></div>
  <div style="margin-left:148px;">
    <div style="font-size:140px;font-weight:900;color:${t.accent};line-height:.7;margin-bottom:-20px;">"</div>
    <blockquote style="font-size:${qs}px;font-weight:900;line-height:1.25;color:${t.text};letter-spacing:-2px;margin-bottom:28px;word-break:keep-all;">${esc(c.headline)}</blockquote>
    <div style="width:60px;height:4px;background:${t.accent};margin-bottom:16px;"></div>
    ${c.subheadline?`<div style="font-size:22px;color:${t.accent2};font-family:'Noto Sans KR',sans-serif;letter-spacing:1px;">${esc(c.subheadline)}</div>`:''}
  </div>
</div>`;
}

function mg_closing(c,t) {
  const hs=dynFont(c.headline,76,52,13);
  return `<div style="width:100%;height:100%;display:flex;flex-direction:column;position:relative;overflow:hidden;">
  <div style="flex:1;padding:80px 56px 40px;display:flex;flex-direction:column;justify-content:flex-end;background:${t.text};">
    <div style="position:absolute;right:40px;top:60px;font-size:180px;font-weight:900;color:${t.bg};opacity:.04;line-height:1;">END</div>
    <h2 style="font-size:${hs}px;font-weight:900;line-height:1.08;letter-spacing:-4px;color:${t.bg};word-break:keep-all;">${esc(c.headline)}</h2>
  </div>
  <div style="background:${t.accent};padding:44px 56px;display:flex;flex-direction:column;gap:16px;">
    ${c.subheadline?`<p style="font-size:24px;font-weight:700;color:${t.type==='dark'?'#000':'#fff'};line-height:1.5;word-break:keep-all;">${esc(c.subheadline)}</p>`:''}
    <div style="font-size:22px;font-weight:900;color:${t.type==='dark'?'#000':'#fff'};border:2px solid ${t.type==='dark'?'rgba(0,0,0,.4)':'rgba(255,255,255,.4)'};padding:18px 32px;border-radius:8px;display:inline-block;width:fit-content;">${esc(c.cta||'저장하고 공유하기')}</div>
  </div>
</div>`;
}

// ══════════════════════════════════════════════════════════════════════
// 메인 렌더 함수
// ══════════════════════════════════════════════════════════════════════
function generateCardHTML(card, cardIndex, totalCards, colorTheme, seriesTitle, brand, designStyle) {
  const t = getTheme(colorTheme);
  const series = seriesTitle || '카드뉴스';
  const brandTxt = brand || '';
  const style = designStyle || 'classic';

  // 스타일에 따라 렌더러 선택
  const renderers = {
    classic:       CLASSIC,
    glassmorphism: GLASSMORPHISM,
    brutalist:     BRUTALIST,
    editorial:     EDITORIAL,
    neon:          NEON,
    popup:         POPUP,
    threed:        THREED,
    magazine:      MAGAZINE,
  };

  const renderer = renderers[style] || renderers.classic;
  return renderer.render(card, t, cardIndex, totalCards, series, brandTxt);
}

// 괄호 수정: 잘못된 full-width 괄호 수정 (공통 함수에서 사용)
// 이 파일 전체에서 ( )대신 ( )를 사용해야 함 — 수정됨

module.exports = { generateCardHTML };
