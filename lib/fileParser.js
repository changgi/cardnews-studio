// lib/fileParser.js v4 — PDF / DOCX / TXT 텍스트 추출 (완성판)
const fs   = require('fs');
const path = require('path');

// ── PDF 파싱 ──────────────────────────────────────────────────────────
async function parsePDF(filePath) {
  const pdfParse = require('pdf-parse');
  const buffer   = fs.readFileSync(filePath);
  const data     = await pdfParse(buffer);
  return {
    text:     cleanText(data.text),
    pages:    data.numpages,
    info:     data.info,
    filename: path.basename(filePath),
  };
}

// ── DOCX 파싱 ─────────────────────────────────────────────────────────
async function parseDOCX(filePath) {
  const mammoth  = require('mammoth');
  const result   = await mammoth.extractRawText({ path: filePath });
  return {
    text:     cleanText(result.value),
    pages:    null,
    info:     {},
    filename: path.basename(filePath),
  };
}

// ── TXT 파싱 ──────────────────────────────────────────────────────────
function parseTXT(filePath) {
  const raw = fs.readFileSync(filePath, 'utf8');
  return {
    text:     cleanText(raw),
    pages:    null,
    info:     {},
    filename: path.basename(filePath),
  };
}

// ── 텍스트 정제 ───────────────────────────────────────────────────────
function cleanText(raw) {
  return raw
    .replace(/\r\n/g, '\n')
    .replace(/\r/g, '\n')
    .replace(/\n{4,}/g, '\n\n\n')           // 과도한 빈 줄 제거
    .replace(/[ \t]{3,}/g, '  ')            // 과도한 공백 제거
    .replace(/[^\S\n]{2,}/g, ' ')           // 연속 공백 단일화
    .trim()
    .slice(0, 15000);                        // 최대 15,000자 (토큰 절약)
}

// ── 라우터: 확장자 → 파서 선택 ─────────────────────────────────────
async function parseFile(filePath) {
  const ext = path.extname(filePath).toLowerCase();
  switch (ext) {
    case '.pdf':  return await parsePDF(filePath);
    case '.docx': return await parseDOCX(filePath);
    case '.doc':  return await parseDOCX(filePath); // mammoth이 .doc도 지원
    case '.txt':
    case '.md':   return parseTXT(filePath);
    default:      throw new Error(`지원하지 않는 파일 형식: ${ext} (PDF, DOCX, TXT 지원)`);
  }
}

// ── 텍스트 요약 (너무 길 때) ──────────────────────────────────────────
function summarizeForPrompt(text, maxLen = 6000) {
  if (text.length <= maxLen) return text;
  // 앞 2/3 + 뒤 1/3 유지 (도입부·결론 중요)
  const frontLen = Math.floor(maxLen * 0.65);
  const backLen  = maxLen - frontLen - 50;
  return text.slice(0, frontLen) + '\n\n[...중략...]\n\n' + text.slice(-backLen);
}

module.exports = { parseFile, cleanText, summarizeForPrompt };
