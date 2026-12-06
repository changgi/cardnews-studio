// lib/renderer.js v3
const puppeteer = require('puppeteer');
const path = require('path');
const fs   = require('fs');

let browser = null;

async function getBrowser() {
  if (browser) {
    try { await browser.version(); return browser; } catch { browser = null; }
  }
  browser = await puppeteer.launch({
    headless: 'new',
    args: ['--no-sandbox','--disable-setuid-sandbox','--disable-dev-shm-usage','--disable-gpu',
           '--font-render-hinting=none','--disable-web-security','--allow-running-insecure-content'],
    defaultViewport: null,
  });
  return browser;
}

async function htmlToPng(html, { width = 1080, height = 1350, scale = 2 } = {}) {
  const b    = await getBrowser();
  const page = await b.newPage();
  try {
    await page.setViewport({ width, height, deviceScaleFactor: scale });
    await page.setContent(html, { waitUntil: ['networkidle0', 'domcontentloaded'], timeout: 50000 });
    await page.evaluate(() => document.fonts.ready);
    await new Promise(r => setTimeout(r, 600));
    return await page.screenshot({ type: 'png', clip: { x:0, y:0, width, height }, omitBackground: false });
  } finally {
    await page.close().catch(() => {});
  }
}

async function renderAllCards(cards, outputDir, { concurrency = 3, onProgress } = {}) {
  fs.mkdirSync(outputDir, { recursive: true });
  const results = [];
  for (let i = 0; i < cards.length; i += concurrency) {
    const chunk = cards.slice(i, i + concurrency);
    const res = await Promise.all(chunk.map(async ({ html, filename }, ci) => {
      const buf = await htmlToPng(html);
      const fp  = path.join(outputDir, filename);
      fs.writeFileSync(fp, buf);
      if (onProgress) onProgress(i + ci + 1, cards.length, filename);
      return { filename, filePath: fp };
    }));
    results.push(...res);
  }
  return results;
}

// 단일 카드 재렌더 (재생성용)
async function renderSingleCard(html, outputDir, filename) {
  fs.mkdirSync(outputDir, { recursive: true });
  const buf = await htmlToPng(html);
  const fp  = path.join(outputDir, filename);
  fs.writeFileSync(fp, buf);
  return { filename, filePath: fp };
}

async function closeBrowser() {
  if (browser) { await browser.close().catch(() => {}); browser = null; }
}

process.on('exit',   () => { if (browser) browser.close().catch(() => {}); });
process.on('SIGINT', async () => { await closeBrowser(); process.exit(0); });

module.exports = { htmlToPng, renderAllCards, renderSingleCard, closeBrowser };
