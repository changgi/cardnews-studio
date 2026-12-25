/*!
 * KO/EN bilingual switch — dictionary overlay, zero network requests.
 *
 *   <script src="i18n.js" data-theme="light" data-slot=".topbar__inner" defer></script>
 *
 * Reads ?lang=en · writes <html lang="en" data-lang="en"> so hub-nav.js follows.
 * The KO/EN control sits in the page header (data-slot) and falls back to a fixed pill.
 * Dictionary keys are Korean strings exactly as rendered; values are the English edition.
 * Inline markup (<em>, <b>, <a>) is allowed in values.
 */
(function () {
  'use strict';

  var DICT = {
"# PNG 1080x1350 · ZIP(카드+캡션)": "#   PNG 1080x1350 · ZIP(cards + captions)",
"# 산출물": "# output",
"$ npm install # puppeteer가 Chromium 내려받음 (최초 1회)": "$ npm install        # puppeteer fetches Chromium (first run)",
"1080×1350 PNG + 캡션 ZIP": "1080×1350 PNG + caption ZIP",
"94KB 카드 템플릿 + 톤·오디언스·컬러·카드 타입·디자인 스타일 사전.": "A 94KB card template plus dictionaries for tone, audience, colour, card type and design style.",
"AI 에이전트": "AI agents",
"Claude API 키는 .env에만": "The Claude API key lives in .env alone",
"Claude 웹세션 산출물을 정리한 공개 아카이브 · 원본 저장소 changgi/cardnews-studio · GitHub Pages(docs/)로 게시": "A public archive of Claude web-session output · original repository <code>changgi/cardnews-studio</code> · published with GitHub Pages (<code>docs/</code>)",
"Claude 웹세션 아카이브 · 콘텐츠 생산 · 2026-12-06": "Claude web-session archive · content production · 2026-12-06",
"GitHub 저장소": "GitHub repository",
"PDF·DOCX·TXT 업로드 또는 주제 문장": "A PDF, DOCX or TXT upload, or one sentence on the topic",
"PNG 렌더": "PNG render",
"Puppeteer로 1080×1350 렌더, 실패 시 HTML 폴백, 카드 단건 재생성.": "1080×1350 rendering with Puppeteer, an HTML fallback when it fails, and single-card regeneration.",
"README 전문": "Full README",
"UI 미리보기": "UI preview",
"npm install # puppeteer가 Chromium 내려받음 (최초 1회)": "npm install        # puppeteer fetches Chromium (first run)",
"© 2026 송창기 · 공개 아카이브 저장소": "© 2026 Changgi Song · public archive repository",
"│ └── figmaSync.js # Figma 배치 산출": "│   └── figmaSync.js     # Figma layout output",
"│ ├── agents.js # Claude 호출·스트리밍·재시도": "│   ├── agents.js        # Claude calls, streaming, retries",
"│ ├── cardTemplate.js # 카드 HTML 템플릿 (94KB)": "│   ├── cardTemplate.js  # card HTML template (94KB)",
"│ ├── historyStore.js # 이력 저장·검색": "│   ├── historyStore.js  # history store and search",
"│ ├── renderer.js # Puppeteer PNG + 폴백": "│   ├── renderer.js      # Puppeteer PNG + fallback",
"└── examples/ # 입력 예시 3종": "└── examples/           # three sample inputs",
"├── brand-profiles/ # 브랜드별 JSON": "├── brand-profiles/     # one JSON per brand",
"├── public/index.html # 단일 페이지 UI (탭 5개)": "├── public/index.html  # single-page UI (5 tabs)",
"├── server.js # Express · 포트 3009 · API 20여 개": "├── server.js          # Express · port 3009 · ~20 APIs",
"공개 전 스캔에서 실제 키는 없었습니다.": "A pre-publish scan found no real keys.",
"공개 전 스캔에서 실제 키는 없었습니다. .env.example에는 자리표시자만 있고, Anthropic 키는 서버 프로세스에서만 읽습니다. 이 페이지의 UI 미리보기는 서버 없이 화면만 보여 줍니다. public 저장소입니다.": "A pre-publish scan found no real keys. <code>.env.example</code> holds placeholders only, and the Anthropic key is read inside the server process alone. The UI preview on this page shows the screen without a server. This is a <b>public</b> repository.",
"공개 전 점검": "Pre-publish check",
"구성": "Composition",
"구조": "Structure",
"구조와 규모": "Structure and scale",
"기능": "Features",
"기획 → 카드 렌더 → 인스타·스레드 게시": "Plan → card render → Instagram & Threads post",
"기획·생성·수정·내보내기가 한 파일 UI에": "Plan, generate, edit and export in one file",
"기획·카피 / 미드저니 프롬프트 / 인스타·스레드 게시.": "Planning and copy / Midjourney prompts / Instagram and Threads posting.",
"기획부터 게시까지,": "From the plan to the post,",
"기획부터 게시까지, 카드뉴스 한 세트.": "From the plan to the post —<br><span class=\"grad\">one card-news set</span>.",
"기획안 먼저 받고 승인": "Get the plan first, then approve",
"내보내기": "Export",
"내용": "Detail",
"렌더 크기": "Render size",
"버전": "Version",
"변경 이력": "Changelog",
"본문으로 건너뛰기": "Skip to content",
"브랜드": "Brands",
"브랜드 프로필": "Brand profiles",
"브랜드별 톤·색·금지어를 저장해 재사용. 이력 검색으로 지난 세트 재열람.": "Each brand's tone, colours and banned words stored for reuse; search history to reopen an earlier set.",
"생성": "Create",
"생성·Plan·이력·브랜드·업로드·다운로드 20여 개": "Create, plan, history, brands, upload and download — about 20 in all",
"송창기": "Changgi Song",
"송창기 · Archive": "Changgi Song · Archive",
"쇼케이스 v1.0.0 · 최종 갱신 2026-12-08": "Showcase v1.0.0 · last updated 2026-12-08",
"스택": "Stack",
"스튜디오 실행": "Run the studio",
"실행": "Run",
"실행 안내": "Run guide",
"에이전트 3종": "Three agents",
"옵션": "Options",
"이 페이지는 docs/의 정적 쇼케이스입니다. 저장소를 클론한 뒤 위 03 / GET STARTED의 명령과 README.md 절차를 그대로 따르면 됩니다.": "This page is the static showcase in <code>docs/</code>. Clone the repository, then follow the commands under <b>03 / GET STARTED</b> above and the steps in <code>README.md</code>.",
"이력": "History",
"입력": "Input",
"저장소 · 문서": "Repository · docs",
"전략 문서": "Strategy docs",
"제품군": "Product family",
"주요 섹션": "Main sections",
"주제·입력모드·기간으로 검색": "Search by topic, input mode or date range",
"주제·톤·오디언스·카드 수를 입력하면 기획안을 먼저 제안, 승인 후 생성.": "Topic, tone, audience and card count in; a plan comes back first, generation after you approve it.",
"주제·톤·오디언스를 넣으면 Plan Mode가 카드별 헤드라인·본문·비주얼 지시를 먼저 제안하고, 승인하면 카드 HTML을 거쳐 1080×1350 PNG로 렌더합니다. 브랜드 프로필과 이력이 쌓여, 다음 세트는 더 빨라집니다.": "Give it a topic, a tone and an audience, and Plan Mode proposes a headline, body copy and visual direction for every card. Approve it and the cards go through HTML to a 1080×1350 PNG. Brand profiles and history build up, so the next set is faster.",
"출력": "Output",
"출처 · 고지": "Sources · notices",
"카드 PNG + 캡션을 ZIP으로, Figma 배치용 HTML·좌표도 함께 산출.": "Card PNGs and captions as a ZIP, with an HTML layout and coordinates for Figma.",
"카드뉴스 생성·카드별 재생성": "Generate a card set; regenerate individual cards",
"카드뉴스 한 세트": "one card-news set",
"탭": "Tabs",
"탭 구성": "Tab layout",
"템플릿 엔진": "Template engine",
"톤·색·금지어 프로필 CRUD": "Tone, colour and banned-word profiles (CRUD)",
"톤·스타일·렌더 설정": "Tone, style and render settings",
"포트": "Port",
"포트폴리오": "Portfolio",
"하는 일": "What it does",
"한 화면에서 끝나는 카드뉴스": "Card news that finishes on one screen",
"항목": "Item"
};
  var RULES = [];
  var TITLE_EN = "cardnews-studio v7 — plan → card render → Instagram & Threads post";
  var META_EN = {"description": "A Node/Express studio that runs card-news planning (Plan Mode), 1080×1350 PNG rendering and Instagram/Threads posting on a single screen.", "og:title": "cardnews-studio v7 — plan → card render → Instagram & Threads post", "og:description": "A Node/Express studio that runs card-news planning (Plan Mode), 1080×1350 PNG rendering and Instagram/Threads posting on a single screen.", "twitter:title": "cardnews-studio v7 — plan → card render → Instagram & Threads post", "twitter:description": "A Node/Express studio that runs card-news planning (Plan Mode), 1080×1350 PNG rendering and Instagram/Threads posting on a single screen.", "og:image:alt": "cardnews-studio v7 — plan → card render → Instagram & Threads post"};
  var SITE_CSS = "";

  var KO = /[\uac00-\ud7af]/;
  var KO_G = /[\uac00-\ud7af]/g;
  var script = document.currentScript || document.querySelector('script[src*="i18n.js"]');
  var ds = (script && script.dataset) || {};
  var theme = ds.theme || 'light';
  var slotSel = ds.slot || '';

  var params;
  try { params = new URLSearchParams(location.search); } catch (e) { params = null; }

  /* ── 접속 환경 자동 언어 (2026-12-08) ──────────────────────────────────────
     우선순위: ① ?lang=ko|en  ② KO|EN 을 직접 눌러 저장한 localStorage  ③ 자동 판별.
     시간대가 Asia/Seoul 이거나 브라우저 언어가 ko* 이면 한국어, 그 외(해외 시간대 +
     비한국어 브라우저)면 영어. 외부 네트워크 요청 없음 — Intl·localStorage 만 쓴다. */
  var LKEY = 'ls-lang:' + (location.pathname.split('/')[1] || 'root');
  var qLang = '', savedLang = '';
  try { qLang = String((params && params.get('lang')) || '').toLowerCase(); } catch (e) { qLang = ''; }
  try { savedLang = String(localStorage.getItem(LKEY) || '').toLowerCase(); } catch (e) { savedLang = ''; }

  function autoLang() {
    try {
      var tz = '';
      try { tz = Intl.DateTimeFormat().resolvedOptions().timeZone || ''; } catch (e) { tz = ''; }
      var nl = ((navigator.languages && navigator.languages[0]) || navigator.language || '').toLowerCase();
      if (tz === 'Asia/Seoul' || nl.indexOf('ko') === 0) return 'ko';
    } catch (e) { /* noop */ }
    return 'en';
  }

  var LANG = (qLang === 'ko' || qLang === 'en') ? qLang
           : (savedLang === 'ko' || savedLang === 'en') ? savedLang
           : autoLang();
  var isEN = LANG === 'en';

  /* 자동으로 정한 언어도 주소에 반영한다 — 일부 앱 스크립트가 ?lang= 을 직접 읽어
     데이터 라벨·영문 스냅샷을 고르기 때문(예: regional-balance-finder·semi-dashboard).
     방문 기록을 늘리지 않도록 replaceState 로만 바꾼다. */
  if (!qLang) {
    try {
      var u0 = new URL(location.href);
      u0.searchParams.set('lang', LANG);
      history.replaceState(null, '', u0.pathname + (u0.search || '') + u0.hash);
    } catch (e) { /* noop */ }
  }

  /* KO|EN 을 직접 누르면 그 선택을 저장한다 — 해외에서도 한국어로 고정되고 다음 방문에도 유지된다 */
  document.addEventListener('click', function (ev) {
    var a = ev.target && ev.target.closest ? ev.target.closest('.ls a[lang], #lang-switch a[lang]') : null;
    if (!a) return;
    var v = String(a.getAttribute('hreflang') || a.getAttribute('lang') || '').toLowerCase();
    if (v !== 'ko' && v !== 'en') return;
    try { localStorage.setItem(LKEY, v); } catch (e) { /* noop */ }
  }, true);

  function norm(s) { return String(s == null ? '' : s).replace(/\s+/g, ' ').trim(); }

  function lookup(s) {
    var k = norm(s);
    if (!k || !KO.test(k)) return null;
    return Object.prototype.hasOwnProperty.call(DICT, k) ? DICT[k] : null;
  }

  /* Dynamic strings (counts, dates, numbers) — an ordered rule list per site. */
  /* 억원 → KRW with a readable magnitude (437억원 → KRW 43.7bn, 74,000억원 → KRW 7.4tn). */
  function eok(n) {
    if (!isFinite(n)) return null;
    var v, u;
    if (n >= 10000) { v = n / 10000; u = 'tn'; }
    else if (n >= 10) { v = n / 10; u = 'bn'; }
    else { v = n * 100; u = 'm'; }
    var d = v >= 100 ? 0 : 1;
    return 'KRW ' + v.toFixed(d).replace(/\.0$/, '') + u;
  }

  function ruleify(s) {
    if (!KO.test(s)) return null;
    var out = s;
    for (var i = 0; i < RULES.length; i++) {
      var r = RULES[i], fmt = r[3] || '';
      try {
        if (fmt === 'eok') {
          out = out.replace(new RegExp(r[0], r[1] || 'g'), function (m, g1) {
            var t = eok(parseFloat(String(g1).replace(/,/g, '')));
            return t == null ? m : t;
          });
        } else {
          out = out.replace(new RegExp(r[0], r[1] || 'g'), r[2]);
        }
      } catch (e) { /* noop */ }
    }
    /* Accept a partial rule pass when most of the Korean is gone — the echo of a
       user's own query (?q=진료기록부) legitimately stays in Korean. */
    if (out === s) return null;
    var before = (s.match(KO_G) || []).length, after = (out.match(KO_G) || []).length;
    return !after || after <= before * 0.4 ? out : null;
  }

  var ATTRS = ['placeholder', 'aria-label', 'title', 'alt', 'aria-description'];

  function applyAttrs(root) {
    var els = root.querySelectorAll('[placeholder],[aria-label],[title],[alt],[aria-description]');
    for (var i = 0; i < els.length; i++) {
      var el = els[i];
      for (var j = 0; j < ATTRS.length; j++) {
        var a = ATTRS[j], v = el.getAttribute(a);
        if (!v || !KO.test(v)) continue;
        var t = lookup(v) || ruleify(v);
        if (t != null) el.setAttribute(a, t);
      }
    }
  }

  /* A text node inside <pre>/<code> can hold several lines; translate line by line so the
     terminal layout and its indentation survive. */
  function applyLines(n) {
    var raw = n.nodeValue;
    if (raw.indexOf('\n') < 0) return null;
    var lines = raw.split('\n'), hit = false;
    for (var i = 0; i < lines.length; i++) {
      var m = lines[i].match(/^(\s*)([\s\S]*?)(\s*)$/);
      if (!m || !KO.test(m[2])) continue;
      var t = lookup(m[2]) || ruleify(m[2]);
      if (t != null) { lines[i] = m[1] + t + m[3]; hit = true; }
    }
    return hit ? lines.join('\n') : null;
  }

  function applyTextNodes(root) {
    var walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, null);
    var jobs = [], n, t, r;
    while ((n = walker.nextNode())) {
      if (!n.nodeValue || !KO.test(n.nodeValue)) continue;
      t = lookup(n.nodeValue);
      if (t != null) { jobs.push([n, t, 1]); continue; }
      var pl = applyLines(n);
      if (pl != null) { jobs.push([n, pl, 0]); continue; }
      r = ruleify(n.nodeValue);
      if (r != null) jobs.push([n, r, 0]);
    }
    for (var i = 0; i < jobs.length; i++) {
      if (!jobs[i][2]) { jobs[i][0].nodeValue = jobs[i][1]; continue; }
      var raw = jobs[i][0].nodeValue;
      var lead = (raw.match(/^\s*/) || [''])[0];
      var trail = (raw.match(/\s*$/) || [''])[0];
      jobs[i][0].nodeValue = lead + jobs[i][1] + trail;
    }
  }

  /* Block pass: a sentence split by inline markup (<b>, <br>, <em>) is matched whole.
     Interactive or media descendants are never replaced unless the EN edition carries
     its own <a> markup, so links, buttons, images and players keep working. */
  var BLOCK_SEL = 'h1,h2,h3,h4,h5,h6,p,li,td,th,summary,figcaption,dt,dd,blockquote,caption,label,div,strong,em,b,small';
  var GUARD = 'a,button,input,select,textarea,img,svg,video,iframe,audio,[role="button"],[onclick]';

  function applyBlocks(root) {
    var els = root.querySelectorAll(BLOCK_SEL);
    for (var i = 0; i < els.length; i++) {
      var el = els[i];
      if (!el.children.length) continue;
      if (!KO.test(el.textContent)) continue;
      var t = lookup(el.innerText) || lookup(el.textContent);
      if (t == null) continue;
      if (el.querySelector(GUARD) && t.indexOf('<a ') === -1 && t.indexOf('<button') === -1) continue;
      el.innerHTML = t; // nextsast:ignore KR-GOV-KISA-1-04-XSS-001 — 정적 영문 번역 사전의 값(사용자 입력 아님)
    }
  }

  function setMeta() {
    if (!isEN) return;
    if (TITLE_EN && document.title !== TITLE_EN) document.title = TITLE_EN;
    for (var k in META_EN) {
      if (!Object.prototype.hasOwnProperty.call(META_EN, k)) continue;
      var el = document.querySelector('meta[name="' + k + '"],meta[property="' + k + '"]');
      if (el) el.setAttribute('content', META_EN[k]);
    }
  }

  function applyAll() {
    applyBlocks(document.body);
    applyTextNodes(document.body);
    applyAttrs(document.body);
    setMeta();
    document.documentElement.lang = 'en';
    document.documentElement.setAttribute('data-lang', 'en');
  }

  /* ── KO/EN control — header slot, fixed pill as fallback ─────────────────── */
  var CSS = '' +
    '.ls{--ls-line:rgba(127,127,127,.42);--ls-hover:rgba(127,127,127,.14);--ls-on:rgba(127,127,127,.20);' +
    '--ls-ink:#0f172a;color:var(--ls-ink);' +
    'display:inline-flex;align-items:center;gap:0;flex:0 0 auto;padding:2px;border:1px solid var(--ls-line);' +
    'border-radius:999px;font:800 12px/1 ui-sans-serif,system-ui,-apple-system,"Segoe UI",Roboto,"Apple SD Gothic Neo","Malgun Gothic",sans-serif;' +
    'letter-spacing:.04em;vertical-align:middle}' +
    '.ls[data-ink="light"]{--ls-ink:#f5f7fa;--ls-line:rgba(255,255,255,.30);--ls-hover:rgba(255,255,255,.12);--ls-on:rgba(255,255,255,.18)}' +
    '.ls a{display:inline-flex;align-items:center;justify-content:center;min-width:44px;min-height:44px;padding:0 10px;' +
    'border-radius:999px;color:var(--ls-ink);text-decoration:none;transition:background-color .18s,color .18s}' +
    '.ls a:hover{background:var(--ls-hover)}' +
    '.ls a:focus-visible{outline:2px solid currentColor;outline-offset:2px}' +
    '.ls a[aria-current="true"]{background:var(--ls-on);text-decoration:underline;text-underline-offset:3px;text-decoration-thickness:2px}' +
    '.ls-sep{width:1px;height:14px;background:var(--ls-line)}' +
    '.ls .ls-d{display:contents}' +
    '.ls .ls-m{display:none}' +
    '@media (max-width:640px){.ls .ls-d{display:none}.ls .ls-m{display:inline-flex}}' +
    '#ls-fixed{position:fixed;left:12px;bottom:calc(12px + env(safe-area-inset-bottom));z-index:2147483000;' +
    'background:rgba(18,22,30,.86);color:#f8fafc;--ls-ink:#f8fafc;--ls-line:rgba(255,255,255,.32);' +
    '--ls-hover:rgba(255,255,255,.14);--ls-on:rgba(255,255,255,.22);' +
    '-webkit-backdrop-filter:blur(12px);backdrop-filter:blur(12px);box-shadow:0 6px 22px rgba(0,0,0,.28)}' +
    '#ls-fixed[data-inv="1"]{background:rgba(255,255,255,.92);color:#0f172a;--ls-ink:#0f172a;' +
    '--ls-line:rgba(15,23,42,.18);--ls-hover:rgba(15,23,42,.06);--ls-on:rgba(15,23,42,.12)}' +
    '@media print{.ls,#ls-fixed{display:none}}';

  function hrefFor(lang) {
    var u;
    try { u = new URL(location.href); } catch (e) { return lang === 'en' ? '?lang=en' : '?'; }
    /* KO 도 ?lang=ko 로 남긴다 — 해외 접속자가 링크를 복사·북마크해도 한국어로 고정된다 */
    u.searchParams.set('lang', lang === 'en' ? 'en' : 'ko');
    return u.pathname + (u.search || '') + u.hash;
  }

  function esc(s) { return String(s).replace(/"/g, '%22').replace(/</g, '%3C'); }

  function buildSwitch() {
    if (document.getElementById('ls-fixed') || document.querySelector('.ls')) return;
    var st = document.createElement('style');
    st.textContent = CSS + SITE_CSS;
    document.head.appendChild(st);

    var box = document.createElement('div');
    box.className = 'ls';
    box.setAttribute('data-ink', ds.ink || 'dark');
    box.setAttribute('role', 'group');
    box.setAttribute('aria-label', isEN ? 'Language' : 'Language / 언어');
    box.innerHTML = // nextsast:ignore KR-GOV-KISA-1-04-XSS-001 — 언어 토글 링크(같은 페이지 주소만 만든다)
      '<span class="ls-d">' +
      '<a href="' + esc(hrefFor('ko')) + '" lang="ko" hreflang="ko"' + (isEN ? '' : ' aria-current="true"') + '>KO</a>' +
      '<span class="ls-sep" aria-hidden="true"></span>' +
      '<a href="' + esc(hrefFor('en')) + '" lang="en" hreflang="en"' + (isEN ? ' aria-current="true"' : '') + '>EN</a>' +
      '</span>' +
      '<a class="ls-m" href="' + esc(hrefFor(isEN ? 'ko' : 'en')) + '" lang="' + (isEN ? 'ko' : 'en') + '"' +
      ' hreflang="' + (isEN ? 'ko' : 'en') + '" aria-label="' + (isEN ? 'View in Korean' : 'View in English') + '">' +
      (isEN ? 'KO' : 'EN') + '</a>';

    var host = null;
    if (slotSel) {
      try { host = document.querySelector(slotSel); } catch (e) { host = null; }
    }
    if (host) {
      host.appendChild(box);
    } else {
      box.id = 'ls-fixed';
      document.body.appendChild(box);
    }
  }

  function start() {
    if (isEN) applyAll();
    buildSwitch();
    if (!isEN) return;
    // dynamic content (React views, hub-nav, tab panels) — re-apply as it appears
    var pending = false;
    var obs = new MutationObserver(function () {
      if (pending) return;
      pending = true;
      setTimeout(function () { pending = false; applyAll(); }, 60);
    });
    obs.observe(document.body, { childList: true, subtree: true, characterData: true });
  }

  function boot() {
    var delay = Number(ds.delay || 0);
    if (ds.when === 'load') setTimeout(start, delay || 150);
    else start();
  }
  if (document.readyState === 'complete') boot();
  else if (ds.when === 'load') window.addEventListener('load', boot);
  else if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
