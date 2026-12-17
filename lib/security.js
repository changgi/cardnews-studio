// lib/security.js — 카드뉴스 v7 서버 보안 도우미 (순수 함수만 둔다 · 단위 시험 대상)
//
// 2026-12-18 (4차 보안 강화):
//   - 실행 스크립트가 기본으로 127.0.0.1 에만 열도록 바꾸고, 원격 노출은 HOST + API_TOKEN 을 함께 넣은 경우만
//   - CORS `*` 제거 — 같은 출처(브라우저 화면)만 허용, 다른 출처는 403
//   - 브랜드 id · 업로드 파일 경로 · jobId 를 형식으로 검증해 경로 탈출(path traversal) 차단
'use strict';

const crypto = require('crypto');
const path = require('path');

const BRAND_ID_RE = /^[A-Za-z0-9_-]{1,64}$/;
const JOB_ID_RE = /^[A-Za-z0-9_-]{1,80}$/;
const UPLOAD_EXTS = ['.pdf', '.docx', '.doc', '.txt', '.md'];

/** 루프백 주소인가 (127.0.0.1 · ::1 · ::ffff:127.x) */
function isLoopbackAddress(addr) {
  if (!addr) return false;
  const a = String(addr).trim();
  return a === '::1' || a === '127.0.0.1' || /^127\./.test(a) || /^::ffff:127\./i.test(a);
}

/** 서버가 열 주소 — 기본은 이 PC 전용(127.0.0.1). 원격 공유는 HOST=0.0.0.0 + API_TOKEN */
function resolveBindHost(env = process.env) {
  const host = String(env.HOST || '').trim();
  if (!host) return '127.0.0.1';
  return host;
}

/** 길이를 흘리지 않는 비교 */
function safeEqual(a, b) {
  const x = Buffer.from(String(a || ''), 'utf8');
  const y = Buffer.from(String(b || ''), 'utf8');
  if (x.length === 0 || x.length !== y.length) return false;
  return crypto.timingSafeEqual(x, y);
}

/** 요청 출처(Origin)가 같은 출처인지 — Origin 이 없으면(브라우저 아닌 로컬 도구·같은 출처 GET) 통과 */
function originAllowed(origin, hostHeader, allowedOrigins = []) {
  if (!origin) return true;
  let u;
  try { u = new URL(origin); } catch { return false; }
  if (allowListHas(allowedOrigins, u.origin)) return true;
  // 같은 출처: Origin 의 host === 요청 Host 헤더
  return Boolean(hostHeader) && u.host.toLowerCase() === String(hostHeader).toLowerCase();
}

function allowListHas(allowedOrigins, origin) {
  const list = Array.isArray(allowedOrigins) ? allowedOrigins : String(allowedOrigins || '').split(',');
  const want = String(origin || '').trim().toLowerCase();
  return list.some(o => String(o || '').trim().toLowerCase() === want && want !== '');
}

/** 원격(루프백 아닌) 요청인데 토큰이 없으면 막는다 */
function remoteAllowed({ remoteAddress, apiToken, providedToken }) {
  if (isLoopbackAddress(remoteAddress)) return true;
  const want = String(apiToken || '').trim();
  if (!want) return false; // 원격 노출 + 토큰 없음 → 거부(fail-closed)
  return safeEqual(providedToken, want);
}

function headerToken(headers) {
  const h = headers || {};
  const direct = h['x-api-token'];
  if (direct) return String(direct).trim();
  const auth = String(h['authorization'] || '');
  const m = /^bearer\s+(.+)$/i.exec(auth.trim());
  return m ? m[1].trim() : '';
}

/** 브랜드 id — 파일 이름에 그대로 들어가므로 영문·숫자·_·- 만 */
function isSafeBrandId(id) {
  return typeof id === 'string' && BRAND_ID_RE.test(id);
}

function isSafeJobId(id) {
  return typeof id === 'string' && JOB_ID_RE.test(id);
}

/**
 * 업로드 폴더 안의 파일만 돌려준다 (경로 탈출 차단).
 * @returns {string|null} 정규화된 절대 경로, 허용 밖이면 null
 */
function resolveUploadPath(filePath, uploadsDir) {
  if (typeof filePath !== 'string' || !filePath.trim()) return null;
  if (filePath.includes('\0')) return null;
  const root = path.resolve(uploadsDir || '');
  const resolved = path.resolve(filePath);
  const rel = path.relative(root, resolved);
  if (!rel || rel.startsWith('..') || path.isAbsolute(rel)) return null;
  const ext = path.extname(resolved).toLowerCase();
  if (!UPLOAD_EXTS.includes(ext)) return null;
  return resolved;
}

/** 결과 폴더가 outputs 밖이면 막는다 */
function resolveWithin(rootDir, candidate) {
  const root = path.resolve(rootDir || '');
  const resolved = path.resolve(candidate || '');
  const rel = path.relative(root, resolved);
  if (!rel || rel.startsWith('..') || path.isAbsolute(rel)) return null;
  return resolved;
}

/** 예측 불가한 작업 id — Math.random 대신 crypto 난수 */
function newJobId(prefix = 'job') {
  const p = String(prefix || 'job').replace(/[^A-Za-z0-9_-]/g, '') || 'job';
  return `${p}_${Date.now()}_${crypto.randomBytes(6).toString('hex')}`;
}

/** Content-Disposition 파일명에 안전한 문자열만 남긴다 (CRLF·따옴표 제거) */
function safeFileName(value, fallback = 'download') {
  const s = String(value || '').replace(/[^A-Za-z0-9_.-]/g, '');
  return s || fallback;
}

module.exports = {
  BRAND_ID_RE,
  JOB_ID_RE,
  UPLOAD_EXTS,
  isLoopbackAddress,
  resolveBindHost,
  safeEqual,
  originAllowed,
  remoteAllowed,
  headerToken,
  isSafeBrandId,
  isSafeJobId,
  resolveUploadPath,
  resolveWithin,
  newJobId,
  safeFileName,
};
