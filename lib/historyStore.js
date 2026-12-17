// lib/historyStore.js v5 — 검색·필터 + 브랜드 프로필 + 인라인 편집 이력
const fs   = require('fs');
const path = require('path');
const { isSafeBrandId } = require('./security');

const DATA_DIR       = path.join(__dirname, '..', 'outputs');
const HISTORY_FILE   = path.join(DATA_DIR, '_history.json');
const BRAND_DIR      = path.join(__dirname, '..', 'brand-profiles');

// ── 히스토리 ─────────────────────────────────────────────────────────
function load() {
  try { return fs.existsSync(HISTORY_FILE) ? JSON.parse(fs.readFileSync(HISTORY_FILE, 'utf8')) : []; }
  catch { return []; }
}

function save(meta) {
  fs.mkdirSync(DATA_DIR, { recursive: true });
  const list = load();
  const idx  = list.findIndex(j => j.jobId === meta.jobId);
  if (idx >= 0) list[idx] = meta; else list.unshift(meta);
  if (list.length > 100) list.length = 100;
  fs.writeFileSync(HISTORY_FILE, JSON.stringify(list, null, 2));
}

function get(jobId) { return load().find(j => j.jobId === jobId) || null; }

// 개별 카드 메타 업데이트 (재생성·인라인편집 시)
function updateCard(jobId, cardIndex, cardMeta) {
  const list = load();
  const job  = list.find(j => j.jobId === jobId);
  if (!job) return;
  if (job.cards && job.cards[cardIndex]) Object.assign(job.cards[cardIndex], cardMeta);
  if (job.copyData?.cards?.[cardIndex]) Object.assign(job.copyData.cards[cardIndex], cardMeta.cardData || {});
  fs.writeFileSync(HISTORY_FILE, JSON.stringify(list, null, 2));
}

// 카드 순서 업데이트 (드래그앤드롭 후)
function reorderCards(jobId, newOrder) {
  const list = load();
  const job  = list.find(j => j.jobId === jobId);
  if (!job) return false;
  if (job.cards) job.cards = newOrder.map(i => job.cards[i]).filter(Boolean);
  if (job.copyData?.cards) job.copyData.cards = newOrder.map(i => job.copyData.cards[i]).filter(Boolean);
  fs.writeFileSync(HISTORY_FILE, JSON.stringify(list, null, 2));
  return true;
}

// 검색 (제목·주제·태그 전문 검색)
function search(query, { inputMode, dateFrom, dateTo, limit = 20 } = {}) {
  const all = load();
  const q   = (query || '').toLowerCase();
  return all.filter(j => {
    if (inputMode && j.inputMode !== inputMode) return false;
    if (dateFrom && new Date(j.createdAt) < new Date(dateFrom)) return false;
    if (dateTo   && new Date(j.createdAt) > new Date(dateTo))   return false;
    if (!q) return true;
    const searchable = [j.title, j.topic, j.effectiveTopic, ...(j.hashtags || [])].join(' ').toLowerCase();
    return searchable.includes(q);
  }).slice(0, limit);
}

// 히스토리 삭제
function remove(jobId) {
  const list = load().filter(j => j.jobId !== jobId);
  fs.writeFileSync(HISTORY_FILE, JSON.stringify(list, null, 2));
}

// ── 브랜드 프로필 ─────────────────────────────────────────────────────
fs.mkdirSync(BRAND_DIR, { recursive: true });

function listBrands() {
  try {
    return fs.readdirSync(BRAND_DIR)
      .filter(f => f.endsWith('.json'))
      .map(f => {
        try { return JSON.parse(fs.readFileSync(path.join(BRAND_DIR, f), 'utf8')); }
        catch { return null; }
      }).filter(Boolean);
  } catch { return []; }
}

function brandFile(id) {
  // id 는 파일 이름이 된다 — "../x" 같은 값이 폴더를 벗어나지 못하게 형식부터 막는다
  if (!isSafeBrandId(id)) return null;
  const file = path.join(BRAND_DIR, `${id}.json`);
  if (path.dirname(path.resolve(file)) !== path.resolve(BRAND_DIR)) return null;
  return file;
}

function saveBrand(profile) {
  // profile: { id, name, displayName, tone, audience, colorTheme, slogan, ... }
  if (!profile || typeof profile !== 'object') return null;
  if (!profile.id) profile.id = `brand_${Date.now()}`;
  const file = brandFile(profile.id);
  if (!file) return null; // 허용되지 않은 id (경로 탈출 시도)
  profile.updatedAt = new Date().toISOString();
  fs.writeFileSync(file, JSON.stringify(profile, null, 2));
  return profile;
}

function getBrand(id) {
  try {
    const file = brandFile(id);
    if (!file) return null;
    return fs.existsSync(file) ? JSON.parse(fs.readFileSync(file, 'utf8')) : null;
  } catch { return null; }
}

function deleteBrand(id) {
  const file = brandFile(id);
  if (file && fs.existsSync(file)) fs.unlinkSync(file);
}

module.exports = {
  load, save, get, updateCard, reorderCards, search, remove,
  listBrands, saveBrand, getBrand, deleteBrand,
};
