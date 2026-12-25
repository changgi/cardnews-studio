// server.js — 카드뉴스 v7 통합 서버
// v6 (렌더러 + UI) + cardnews-system (Plan Mode + 미드저니 + 포스팅) 완전 합체
'use strict';

require('dotenv').config();
const express   = require('express');
const path      = require('path');
const fs        = require('fs');
const archiver  = require('archiver');
const multer    = require('multer');
const Anthropic = require('@anthropic-ai/sdk');

// ══ 로그 유틸 ══════════════════════════════════════════════════════════
function LOG(tag, ...args) {
  const ts = new Date().toLocaleTimeString('ko', { hour12: false });
  console.log(`[${ts}][${tag}]`, ...args);
}
function ERR(tag, err) {
  const ts = new Date().toLocaleTimeString('ko', { hour12: false });
  console.error(`[${ts}][${tag}] ❌ ${err?.message || err}`);
  if (err?.stack) console.error(err.stack.split('\n').slice(1, 4).join('\n'));
}
process.on('uncaughtException',  err => ERR('UNCAUGHT', err));
process.on('unhandledRejection', err => ERR('UNHANDLED', err));

LOG('BOOT', 'v7 통합 서버 모듈 로드...');

// ── v6 모듈 ──────────────────────────────────────────────────────────
const {
  agentAnalyzeContent, agentResearchCopy, agentContentCopy,
  agentHookReview, agentImproveCopy, agentStructureReview,
  agentCaptionOptimize, agentRegenerateCard,
  agentChangeCardType, agentValidateEdit,
} = require('./lib/agents');

const { renderCards, renderCard }          = require('./lib/cardRender');
const {
  load, save, get, updateCard, reorderCards, search, remove,
  listBrands, saveBrand, getBrand, deleteBrand,
} = require('./lib/historyStore');
const { parseFile, summarizeForPrompt }    = require('./lib/fileParser');

// ── Plan Mode 모듈 ───────────────────────────────────────────────────
const MidjourneyAgent = require('./agents/midjourney');
const PostingAgent    = require('./agents/posting');
const FigmaSync       = require('./lib/figmaSync');
const security        = require('./lib/security');
LOG('BOOT', '모든 모듈 로드 완료 ✓');

const client = new Anthropic();
const app    = express();
const PORT   = process.env.PORT || 3009;
// 이 PC 전용(127.0.0.1)이 기본. 다른 기기에서 쓰려면 HOST=0.0.0.0 과 API_TOKEN 을 함께 넣는다
const HOST   = security.resolveBindHost(process.env);
const API_TOKEN = String(process.env.API_TOKEN || '').trim();
const ALLOWED_ORIGINS = String(process.env.ALLOWED_ORIGINS || '').split(',').map(s => s.trim()).filter(Boolean);
const UPLOADS_DIR = path.join(__dirname, 'uploads');
const OUTPUTS_DIR = path.join(__dirname, 'outputs');

const activeJobs = new Map();

// ── 필수 디렉토리 ────────────────────────────────────────────────────
['uploads', 'outputs', 'brand-profiles'].forEach(d => {
  fs.mkdirSync(path.join(__dirname, d), { recursive: true });
});

// ── multer ───────────────────────────────────────────────────────────
const storage = multer.diskStorage({
  destination: (_, __, cb) => cb(null, path.join(__dirname, 'uploads')),
  filename: (_, file, cb) => {
    const safe = Buffer.from(file.originalname, 'latin1').toString('utf8')
      .replace(/[^\w.\-가-힣]/g, '_');
    cb(null, `${Date.now()}_${safe}`);
  },
});
const upload = multer({
  storage,
  limits: { fileSize: 20 * 1024 * 1024 },
  fileFilter: (_, file, cb) => {
    const ext = path.extname(file.originalname).toLowerCase();
    ['.pdf','.docx','.doc','.txt','.md'].includes(ext)
      ? cb(null, true) : cb(new Error(`지원하지 않는 파일: ${ext}`));
  },
});

// ── 출처·원격 접근 가드 (2026-12-18) ─────────────────────────────────
// 이전에는 cors() 로 모든 출처를 허용했고 인증이 없어서, 다른 웹사이트에 방문한 브라우저가
// 이 PC의 서버(로컬 Anthropic 키)를 그대로 부를 수 있었다. 이제는 같은 출처(화면)만 통과한다.
app.use((req, res, next) => {
  const origin = req.headers.origin;
  if (!security.originAllowed(origin, req.headers.host, ALLOWED_ORIGINS)) {
    return res.status(403).json({ error: '허용되지 않은 출처입니다' });
  }
  next();
});
app.use('/api', (req, res, next) => {
  const ok = security.remoteAllowed({
    remoteAddress: req.socket && req.socket.remoteAddress,
    apiToken: API_TOKEN,
    providedToken: security.headerToken(req.headers),
  });
  if (!ok) return res.status(401).json({ error: 'unauthorized' });
  next();
});
app.use(express.json({ limit: '6mb' }));
app.use(express.static(path.join(__dirname, 'public')));
app.use('/outputs', express.static(OUTPUTS_DIR));
app.use((req, _, next) => { LOG('REQ', `${req.method} ${req.path}`); next(); });

// ══ SSE 헬퍼 ══════════════════════════════════════════════════════════
function sse(res, event, data) {
  if (res.writableEnded) return;
  try { res.write(`event: ${event}\ndata: ${JSON.stringify(data)}\n\n`); } catch(e) {}
}
function startSSE(res) {
  res.setHeader('Content-Type', 'text/event-stream; charset=utf-8');
  res.setHeader('Cache-Control', 'no-cache');
  res.setHeader('Connection', 'keep-alive');
  res.setHeader('X-Accel-Buffering', 'no');
  res.flushHeaders();
}

// ══════════════════════════════════════════════════════════════════════
// ① 파일 업로드
// ══════════════════════════════════════════════════════════════════════
app.post('/api/upload', upload.single('file'), async (req, res) => { // nextsast:ignore VIBE-AUTH-MISSING, KR-GOV-KISA-3-04-CSRF — 인증은 상단 app.use('/api', …) 원격 키 가드·같은 출처 가드가 건다
  if (!req.file) return res.status(400).json({ error: '파일이 없습니다.' });
  try {
    const result = await parseFile(req.file.path);
    res.json({
      ok: true, filename: result.filename, filePath: req.file.path,
      pages: result.pages, charCount: result.text.length,
      preview: result.text.slice(0, 500), fullText: result.text,
    });
  } catch (err) { ERR('UPLOAD', err); res.status(422).json({ error: err.message }); }
});

// ══════════════════════════════════════════════════════════════════════
// ② 기존 v6 생성 API (UI → 직접 생성)
// ══════════════════════════════════════════════════════════════════════
app.post('/api/generate', async (req, res) => {
  const {
    inputMode = 'topic', topic = '', rawContent = '', filePath = '',
    cardCount = 10, tone = 'informative', audience = 'general',
    colorTheme = 'minimal', brand = '', brandId = '', designStyle = 'classic',
  } = req.body;

  if (inputMode === 'topic'   && !topic?.trim())      return res.status(400).json({ error: '주제를 입력해주세요.' });
  if (inputMode === 'content' && !rawContent?.trim()) return res.status(400).json({ error: '내용을 입력해주세요.' });
  if (!process.env.ANTHROPIC_API_KEY)                 return res.status(500).json({ error: 'ANTHROPIC_API_KEY 없음' });

  startSSE(res);
  const jobId     = security.newJobId('job');
  const outputDir = path.join(OUTPUTS_DIR, jobId);
  const count     = Math.min(Math.max(parseInt(cardCount)||10, 3), 15);
  const ac        = new AbortController();
  activeJobs.set(jobId, ac);
  req.on('close', () => LOG('GENERATE', `[${jobId}] client close`));

  let brandProfile = brandId ? getBrand(brandId) : null;
  const effectiveBrand = (brandProfile?.displayName || brand || '').trim();
  const opts = { signal: ac.signal };
  const meta = {
    jobId, inputMode, topic, cardCount: count, tone, audience,
    colorTheme, brand: effectiveBrand,
    createdAt: new Date().toISOString(), status: 'running', cards: [],
  };

  sse(res, 'job_id', { jobId });

  try {
    let rawText = '', analysis = null, effectiveTopic = topic;

    if (inputMode === 'file') {
      sse(res, 'step', { step:0, status:'active', message:'파일 파싱 중...' });
      // 요청 본문의 filePath 를 그대로 읽지 않는다 — 업로드 폴더 안의 문서만 연다(경로 탈출 차단)
      const safeFilePath = security.resolveUploadPath(filePath, UPLOADS_DIR);
      if (!safeFilePath) {
        sse(res, 'error', { message: '허용되지 않은 파일 경로입니다. 먼저 파일을 업로드해 주세요.' });
        return res.end();
      }
      const parsed = await parseFile(safeFilePath);
      rawText = summarizeForPrompt(parsed.text);
      sse(res, 'step', { step:0, status:'done', message:`파싱 완료 · ${rawText.length.toLocaleString()}자` });
    } else if (inputMode === 'content') {
      rawText = summarizeForPrompt(rawContent);
    }

    // Step 1: 분석
    sse(res, 'step', { step:1, status:'active', message:'콘텐츠 분석 중...' });
    analysis = await agentAnalyzeContent({ inputMode, topic, rawText, cardCount:count, tone, audience, brand:effectiveBrand, brandProfile }, opts);
    effectiveTopic = analysis.refined_topic || topic;
    sse(res, 'step', { step:1, status:'done', message:'분석 완료', data: analysis });

    // Step 2: 리서치
    sse(res, 'step', { step:2, status:'active', message:'리서치 중...' });
    const research = await agentResearchCopy({ analysis, topic:effectiveTopic, audience, tone, brand:effectiveBrand, brandProfile }, opts);
    sse(res, 'step', { step:2, status:'done', message:'리서치 완료' });

    // Step 3: 카드 생성
    sse(res, 'step', { step:3, status:'active', message:'카드 생성 중...' });
    const cards = await agentContentCopy({ analysis, research, cardCount:count, colorTheme, designStyle, tone, audience, brand:effectiveBrand, brandProfile }, opts);
    sse(res, 'step', { step:3, status:'done', message:`${cards.length}장 카드 생성` });

    // Step 4: 훅 검토
    sse(res, 'step', { step:4, status:'active', message:'훅 검토 중...' });
    const hookResult = await agentHookReview({ cards, topic:effectiveTopic, analysis }, opts);
    sse(res, 'step', { step:4, status:'done', message:'훅 검토 완료', data:{ score:hookResult.total_score } });

    // Step 5: 개선
    sse(res, 'step', { step:5, status:'active', message:'카피 개선 중...' });
    const improvedCards = await agentImproveCopy({ cards, hookResult, analysis, colorTheme, designStyle, brand:effectiveBrand, brandProfile }, opts);
    sse(res, 'step', { step:5, status:'done', message:'개선 완료' });

    // Step 6: 구조 검토
    sse(res, 'step', { step:6, status:'active', message:'구조 검토 중...' });
    const structReview = await agentStructureReview({ cards:improvedCards, analysis, topic:effectiveTopic }, opts);
    sse(res, 'step', { step:6, status:'done', message:'구조 검토 완료' });

    // Step 7: 캡션
    sse(res, 'step', { step:7, status:'active', message:'캡션 생성 중...' });
    const caption = await agentCaptionOptimize({ cards:improvedCards, topic:effectiveTopic, analysis, brand:effectiveBrand, brandProfile }, opts);
    sse(res, 'step', { step:7, status:'done', message:'캡션 생성 완료' });

    // Step 8: HTML 렌더링
    sse(res, 'step', { step:8, status:'active', message:'HTML 렌더링 중...' });
    fs.mkdirSync(outputDir, { recursive:true });
    const rendered = await renderCards(improvedCards, outputDir, {
      colorTheme, designStyle, seriesTitle: effectiveTopic, brand: effectiveBrand,
    });
    improvedCards.forEach((card) => { card.downloadUrl = outputUrl(outputDir, card.filename); });
    sse(res, 'step', { step:8, status:'done', message:`${rendered.length}장 렌더링 완료` });

    meta.status = 'done';
    meta.cards  = improvedCards;
    meta.caption = caption;
    meta.outputDir = outputDir;
    save(meta);

    sse(res, 'done', {
      jobId, cards: improvedCards, caption,
      outputDir: `/outputs/${jobId}`,
      score: { total: hookResult.total_score },
    });
    res.end();
    activeJobs.delete(jobId);
  } catch (err) {
    ERR('GENERATE', err);
    if (!res.writableEnded) { sse(res, 'error', { message: err.message }); res.end(); }
    activeJobs.delete(jobId);
  }
});

// ══════════════════════════════════════════════════════════════════════
// ③ Plan Mode API (NEW — cardnews-system 통합)
// ══════════════════════════════════════════════════════════════════════
app.post('/api/plan', async (req, res) => {
  const {
    topic,
    series   = 'THE PERSON',
    style    = 'editorial',
    colorTheme = 'charcoal',
    designStyle = 'editorial',
    withMidjourney = true,
    withFigma = true,
  } = req.body;

  if (!topic?.trim()) return res.status(400).json({ error: '주제를 입력해주세요.' });

  startSSE(res);
  const jobId  = security.newJobId('plan');
  sse(res, 'job_id', { jobId });
  LOG('PLAN', `시작: "${topic}" series=${series}`);

  try {
    // ── STEP 0: 전략 문서 로드 ─────────────────────────────────────
    sse(res, 'step', { step:0, status:'active', message:'전략 문서 로드 중...' });
    const brandStrategy     = fs.readFileSync(path.join(__dirname, 'brand-strategy.md'), 'utf8');
    const editorialStrategy = fs.readFileSync(path.join(__dirname, 'editorial-strategy.md'), 'utf8');
    const examples          = loadExamples(__dirname);
    sse(res, 'step', { step:0, status:'done', message:`전략 문서 + 예시 ${Object.keys(examples).length}개 로드 완료` });

    // ── STEP 1: Plan Mode 기획 ─────────────────────────────────────
    sse(res, 'step', { step:1, status:'active', message:'에디토리얼 기획 중...' });
    const plan = await planContent(topic, { brandStrategy, editorialStrategy, examples, series, style });
    sse(res, 'step', { step:1, status:'done', message:`${plan.cards.length}장 기획 완료 — 커버: "${plan.cards[0]?.headline}"` });

    // ── STEP 2: v6 고품질 HTML 렌더링 ─────────────────────────────
    sse(res, 'step', { step:2, status:'active', message:'v6 고품질 렌더링 중...' });
    const slug     = slugify(topic);
    const ts       = new Date().toISOString().slice(0,16).replace('T','_').replace(':','h');
    const outDir   = path.join(__dirname, 'outputs', `${slug}_${ts}`);
    const htmlDir  = path.join(outDir, 'html');
    fs.mkdirSync(htmlDir, { recursive: true });

    // plan.cards → v6 generateCardHTML 포맷으로 변환 후 렌더링
    const v6Cards = plan.cards.map((c, i) => convertPlanCardToV6(c, i, colorTheme, designStyle));
    const rendered = await renderCards(v6Cards, htmlDir, { colorTheme, designStyle, seriesTitle: series });
    v6Cards.forEach((card) => { card.downloadUrl = outputUrl(htmlDir, card.filename); });
    sse(res, 'step', { step:2, status:'done', message:`${rendered.length}장 HTML 렌더링 완료` });

    // ── STEP 3: 미드저니 프롬프트 ─────────────────────────────────
    let mjReport = null;
    if (withMidjourney) {
      sse(res, 'step', { step:3, status:'active', message:'미드저니 프롬프트 생성 중...' });
      const prompts = plan.cards.map((card) => MidjourneyAgent.generatePrompt({
        topic: card.mood || topic, series,
        subject: card.subheadline || '',
        mood: card.mood || '', colorTone: 'neutral',
      }));
      mjReport = buildMJReport(prompts, plan.cards, topic);
      fs.writeFileSync(path.join(outDir, `${slug}_midjourney.md`), mjReport);
      sse(res, 'step', { step:3, status:'done', message:`미드저니 프롬프트 ${prompts.length}개 생성` });
    } else {
      sse(res, 'step', { step:3, status:'skip', message:'미드저니 스킵' });
    }

    // ── STEP 4: Figma 배치 HTML ────────────────────────────────────
    let figmaBatchPath = null;
    if (withFigma) {
      sse(res, 'step', { step:4, status:'active', message:'Figma 배치 HTML 생성 중...' });
      const figmaDir = path.join(outDir, 'figma');
      fs.mkdirSync(figmaDir, { recursive: true });
      const batchHtml = buildFigmaBatch(rendered, topic);
      figmaBatchPath  = path.join(figmaDir, `${slug}_batch.html`);
      fs.writeFileSync(figmaBatchPath, batchHtml);
      const savings = FigmaSync.estimateSavedCalls(rendered.length);
      sse(res, 'step', { step:4, status:'done', message:`Figma 배치 HTML 생성 완료 (MCP ${savings.savingsRate} 절감)` });
    } else {
      sse(res, 'step', { step:4, status:'skip', message:'Figma 스킵' });
    }

    // ── STEP 5: 캡션 생성 ──────────────────────────────────────────
    sse(res, 'step', { step:5, status:'active', message:'인스타그램 캡션 생성 중...' });
    const caption = PostingAgent.generateCaption({
      cards: plan.cards, topic, series, brandName: '', platform: 'instagram',
    });
    fs.writeFileSync(path.join(outDir, `${slug}_caption.txt`), caption);
    sse(res, 'step', { step:5, status:'done', message:'캡션 생성 완료' });

    // 히스토리 저장
    const meta = {
      jobId, mode: 'plan', topic, series, style,
      cardCount: plan.cards.length,
      createdAt: new Date().toISOString(),
      status: 'done',
      cards: v6Cards,
      caption,
      outputDir: outDir,
    };
    save(meta);

    sse(res, 'done', {
      jobId,
      cards:    v6Cards,
      caption,
      plan:     plan,
      mjReport: mjReport ? `✓ ${plan.cards.length}개 프롬프트 생성됨` : null,
      figma:    figmaBatchPath ? `/outputs/${path.relative(path.join(__dirname,'outputs'), figmaBatchPath)}` : null,
      outputDir: `/outputs/${path.basename(outDir)}`,
    });
    res.end();

  } catch (err) {
    ERR('PLAN', err);
    if (!res.writableEnded) { sse(res, 'error', { message: err.message }); res.end(); }
  }
});

// ══════════════════════════════════════════════════════════════════════
// ④ 기존 v6 API들 (그대로 유지)
// ══════════════════════════════════════════════════════════════════════
app.post('/api/abort/:jobId', (req, res) => {
  const ac = activeJobs.get(req.params.jobId);
  if (ac) { ac.abort(); activeJobs.delete(req.params.jobId); res.json({ ok: true }); }
  else res.status(404).json({ error: 'Job not found' });
});

app.post('/api/regenerate-card', async (req, res) => {
  const { jobId, cardIndex, instruction, colorTheme='minimal', designStyle='classic' } = req.body;
  const job = get(jobId);
  if (!job) return res.status(404).json({ error: 'Job not found' });
  try {
    const card = await agentRegenerateCard({ card: job.cards[cardIndex], instruction, colorTheme, designStyle });
    updateCard(jobId, cardIndex, card);
    const outDir = security.resolveWithin(OUTPUTS_DIR, job.outputDir || path.join(OUTPUTS_DIR, jobId));
    if (!outDir) return res.status(400).json({ error: '허용되지 않은 출력 경로입니다' });
    const rendered = await renderCard(card, outDir, cardIndex, (job.cards || []).length || 1, {
      colorTheme, designStyle, seriesTitle: job.topic || '', brand: job.brand || '',
    });
    card.downloadUrl = outputUrl(outDir, rendered.filename);
    res.json({ ok: true, card, html: rendered.html, filename: rendered.filename, downloadUrl: card.downloadUrl });
  } catch (err) { ERR('REGEN', err); res.status(500).json({ error: err.message }); }
});

app.post('/api/change-type', async (req, res) => {
  const { jobId, cardIndex, newType, colorTheme='minimal', designStyle='classic' } = req.body;
  const job = get(jobId);
  if (!job) return res.status(404).json({ error: 'Job not found' });
  try {
    const card = await agentChangeCardType({ card: job.cards[cardIndex], newType, colorTheme, designStyle });
    updateCard(jobId, cardIndex, card);
    const outDir = security.resolveWithin(OUTPUTS_DIR, job.outputDir || path.join(OUTPUTS_DIR, jobId));
    if (!outDir) return res.status(400).json({ error: '허용되지 않은 출력 경로입니다' });
    const rendered = await renderCard(card, outDir, cardIndex, (job.cards || []).length || 1, {
      colorTheme, designStyle, seriesTitle: job.topic || '', brand: job.brand || '',
    });
    card.downloadUrl = outputUrl(outDir, rendered.filename);
    res.json({ ok: true, card, html: rendered.html, filename: rendered.filename, downloadUrl: card.downloadUrl });
  } catch (err) { ERR('TYPE', err); res.status(500).json({ error: err.message }); }
});

app.post('/api/validate-edit', async (req, res) => {
  try {
    const result = await agentValidateEdit(req.body);
    res.json(result);
  } catch (err) { ERR('VALIDATE', err); res.status(500).json({ error: err.message }); }
});

app.post('/api/download/:jobId', async (req, res) => {
  const jobId = String(req.params.jobId || '');
  if (!security.isSafeJobId(jobId)) return res.status(400).json({ error: '잘못된 jobId 입니다' });
  const job = get(jobId);
  if (!job) return res.status(404).json({ error: 'Not found' });
  const candidate = job.outputDir || path.join(OUTPUTS_DIR, jobId);
  // 히스토리에 적힌 경로가 outputs 밖이면 거부한다
  const outDir = security.resolveWithin(OUTPUTS_DIR, candidate);
  if (!outDir) return res.status(400).json({ error: '허용되지 않은 출력 경로입니다' });
  if (!fs.existsSync(outDir)) return res.status(404).json({ error: '출력 폴더 없음' });
  res.setHeader('Content-Type', 'application/zip');
  res.setHeader('Content-Disposition', `attachment; filename="cardnews_${security.safeFileName(jobId, 'job')}.zip"`);
  const arc = archiver('zip', { zlib: { level: 9 } });
  arc.pipe(res);
  arc.directory(outDir, false);
  arc.finalize();
});

app.get('/api/history',         (req, res) => { const {q,inputMode,dateFrom,dateTo,limit}=req.query; res.json(q||inputMode||dateFrom||dateTo ? search(q,{inputMode,dateFrom,dateTo,limit:parseInt(limit)||20}) : load()); });
app.get('/api/history/:jobId',  (req, res) => { const j=get(req.params.jobId); j?res.json(j):res.status(404).json({error:'Not found'}); });
app.delete('/api/history/:jobId',(req, res) => { remove(req.params.jobId); res.json({ok:true}); });

app.get('/api/brands',         (_,res)=>res.json(listBrands()));
app.get('/api/brands/:id',     (req,res)=>{ const b=getBrand(req.params.id); b?res.json(b):res.status(404).json({error:'Not found'}); });
app.post('/api/brands',        (req,res)=>{ const saved=saveBrand(req.body); saved?res.json(saved):res.status(400).json({error:'brand id 형식이 올바르지 않습니다 (영문·숫자·_·- 만)'}); });
app.put('/api/brands/:id',     (req,res)=>{ if(!security.isSafeBrandId(req.params.id)) return res.status(400).json({error:'brand id 형식이 올바르지 않습니다'}); const saved=saveBrand({...req.body,id:req.params.id}); saved?res.json(saved):res.status(400).json({error:'brand id 형식이 올바르지 않습니다'}); });
app.delete('/api/brands/:id',  (req,res)=>{ if(!security.isSafeBrandId(req.params.id)) return res.status(400).json({error:'brand id 형식이 올바르지 않습니다'}); deleteBrand(req.params.id); res.json({ok:true}); });

app.get('/api/options', (_, res) => {
  const { TONE_DESC, AUDIENCE_DESC, COLOR_THEMES, CARD_TYPES, CARD_TYPE_LABELS, DESIGN_STYLES } = require('./lib/constants');
  res.json({
    tones:      Object.entries(TONE_DESC).map(([k,v])=>({value:k,label:v.label})),
    audiences:  Object.entries(AUDIENCE_DESC).map(([k,v])=>({value:k,label:v.label})),
    themes:     Object.entries(COLOR_THEMES).map(([k,v])=>({value:k,label:v.label,type:v.type})),
    cardTypes:  CARD_TYPES.map(t=>({value:t,label:CARD_TYPE_LABELS[t]||t})),
    designStyles: Object.entries(DESIGN_STYLES).map(([k,v])=>({value:k,label:v.label,desc:v.desc})),
    series: ['THE PERSON','THE METHOD','THE DATA','THE LESSON'],
  });
});

app.get('/api/health', (_, res) => res.json({
  status:'ok', version:'7.0.0', port:PORT,
  time: new Date().toISOString(),
  hasApiKey: !!process.env.ANTHROPIC_API_KEY,
  modes: ['standard (v6)', 'plan (v7 NEW)'],
  activeJobs: activeJobs.size,
}));

app.use((err, req, res, next) => { ERR('EXPRESS', err); res.status(500).json({ error: '서버 오류가 발생했습니다' }); });

// ══════════════════════════════════════════════════════════════════════
// Plan Mode 헬퍼 함수들
// ══════════════════════════════════════════════════════════════════════

async function planContent(topic, { brandStrategy, editorialStrategy, examples, series, style }) {
  const exampleText = Object.values(examples).map(e => `---\n${e.slice(0,600)}`).join('\n');

  const response = await client.messages.create({
    model: 'claude-opus-4-6',
    max_tokens: 2000,
    system: `당신은 에디토리얼 콘텐츠 기획자입니다.
브랜딩 전략과 에디토리얼 전략을 숙지하고 카드뉴스를 기획합니다.

브랜딩 전략 (요약):
${brandStrategy.slice(0, 1200)}

에디토리얼 전략 (요약):
${editorialStrategy.slice(0, 1200)}

예시 패턴:
${exampleText.slice(0, 800)}

반드시 유효한 JSON만 응답하세요. 설명 없이 JSON만.`,
    messages: [{
      role: 'user',
      content: `주제: "${topic}" / 시리즈: ${series} / 스타일: ${style}

아래 JSON 구조로 카드뉴스 7~8장을 기획해주세요:
{"title":"제목","series":"${series}","totalCards":7,"cards":[{"index":1,"type":"cover","headline":"15자이내","subheadline":"서브헤드","body":"본문내용","items":[],"cta":"CTA문구","mood":"midjourney mood keyword in english"}]}`,
    }],
  });

  const text = response.content[0].text.trim();
  const codeBlock = text.match(/```(?:json)?\s*([\s\S]*?)```/);
  const raw = codeBlock ? codeBlock[1].trim() : (text.match(/\{[\s\S]*\}/) || [text])[0];

  try {
    return JSON.parse(raw);
  } catch (e) {
    let fixed = raw
      .replace(/[\x00-\x08\x0b\x0c\x0e-\x1f]/g, '')
      .replace(/,\s*([}\]])/g, '$1');
    const opens = (fixed.match(/\[/g)||[]).length - (fixed.match(/\]/g)||[]).length;
    const openb = (fixed.match(/\{/g)||[]).length - (fixed.match(/\}/g)||[]).length;
    for (let i=0;i<opens;i++) fixed+=']';
    for (let i=0;i<openb;i++) fixed+='}';
    return JSON.parse(fixed);
  }
}

// Plan 카드 → v6 카드 포맷 변환
function convertPlanCardToV6(card, index, colorTheme, designStyle) {
  return {
    index:      card.index || index + 1,
    type:       card.type  || 'story',
    headline:   card.headline || '',
    subheadline:card.subheadline || '',
    body:       card.body || '',
    items:      card.items || [],
    steps:      card.steps || [],
    cta:        card.cta   || '',
    colorTheme,
    designStyle,
    mood:       card.mood  || '',
  };
}

function buildMJReport(prompts, cards, topic) {
  return [
    `# 미드저니 프롬프트 — ${topic}`,
    `생성일: ${new Date().toLocaleDateString('ko-KR')}`,
    '',
    ...prompts.map((p, i) => [
      `## 카드 ${i+1}: ${cards[i]?.type || ''}`,
      `> ${cards[i]?.headline || ''}`,
      '',
      '**복사해서 Discord에 붙여넣기:**',
      '```',
      p.prompt,
      '```',
      `네거티브: ${p.negative}`,
      '',
    ].join('\n')),
  ].join('\n');
}

function buildFigmaBatch(rendered, topic) {
  const previews = rendered.map((r, i) => {
    const src = typeof r === 'string' ? r : (r.html || '');
    return `<div class="card-wrap" id="card-${i+1}">
  <div class="label">카드 ${i+1}</div>
  <iframe srcdoc="${src.replace(/"/g,'&quot;').replace(/\n/g,' ')}"
    width="1080" height="1350" style="transform:scale(0.28);transform-origin:top left;
    width:302px;height:378px;border:none;display:block;"></iframe>
</div>`;
  }).join('\n');

  return `<!DOCTYPE html>
<html><head><meta charset="utf-8"><title>${topic} — Figma Batch</title>
<style>
body{margin:0;background:#333;padding:32px;font-family:sans-serif;}
h2{color:#fff;font-size:14px;margin:0 0 20px;letter-spacing:2px;}
.grid{display:flex;flex-wrap:wrap;gap:16px;}
.card-wrap{background:#fff;border-radius:6px;overflow:hidden;box-shadow:0 4px 16px rgba(0,0,0,.4);}
.label{font-size:11px;color:#888;padding:6px 8px;background:#f5f5f5;border-bottom:1px solid #eee;}
</style></head>
<body>
<h2>📋 ${topic} — ${rendered.length}장 미리보기 (Figma html-to-figma용)</h2>
<div class="grid">${previews}</div>
</body></html>`;
}

function loadExamples(baseDir) {
  const exDir = path.join(baseDir || __dirname, 'examples');
  if (!fs.existsSync(exDir)) return {};
  return Object.fromEntries(
    fs.readdirSync(exDir).filter(f => f.endsWith('.md'))
      .map(f => [f, fs.readFileSync(path.join(exDir, f), 'utf8')])
  );
}

function slugify(str) {
  return (str||'').replace(/[^\w가-힣]/g,'_').replace(/_+/g,'_').slice(0,40);
}

function outputUrl(outputDir, filename) {
  const rel = path.relative(OUTPUTS_DIR, path.join(outputDir, filename)).split(path.sep).join('/');
  return `/outputs/${rel}`;
}

// ══════════════════════════════════════════════════════════════════════
const ACCESS_LABEL = HOST === '127.0.0.1' || HOST === 'localhost'
  ? '이 PC 전용'
  : (API_TOKEN ? '원격 허용(요청 헤더 키 필요)' : '원격 거부(헤더 키 없음)');
app.listen(PORT, HOST, () => {
  console.log('\n' + '═'.repeat(58));
  console.log(`  🚀 카드뉴스 v7 (통합)  →  http://${HOST === '0.0.0.0' ? 'localhost' : HOST}:${PORT}`);
  console.log(`  📌 모드: Standard(v6) + Plan Mode(NEW) · 🔒 접근: ${ACCESS_LABEL}`);
  console.log(`  🔑 AI 키: ${process.env.ANTHROPIC_API_KEY ? '설정됨' : '없음'}`);
  console.log(`  📁 경로: ${__dirname}`);
  console.log('═'.repeat(58) + '\n');
});
