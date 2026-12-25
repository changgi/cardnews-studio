// lib/cardRender.js — 카드 데이터를 HTML 로 만들고 renderer 의 시그니처에 맞춰 넘긴다
// renderer.renderAllCards(cards, outputDir, opts) · renderer.renderSingleCard(html, outputDir, filename)
'use strict';

const { generateCardHTML } = require('./cardTemplate');
const renderer = require('./renderer');

function defaultFilename(index) {
  return `card_${String(index + 1).padStart(2, '0')}.png`;
}

function resolveOptions(card, opts = {}) {
  return {
    colorTheme: opts.colorTheme || card?.colorTheme || 'minimal',
    designStyle: opts.designStyle || card?.designStyle || 'classic',
    seriesTitle: opts.seriesTitle || '카드뉴스',
    brand: opts.brand || '',
  };
}

function buildCardHtml(card, index, total, opts = {}) {
  const { colorTheme, designStyle, seriesTitle, brand } = resolveOptions(card, opts);
  return generateCardHTML(card, index, total, colorTheme, seriesTitle, brand, designStyle);
}

function buildRenderItems(cards, opts = {}) {
  return cards.map((card, index) => ({
    html: buildCardHtml(card, index, cards.length, opts),
    filename: card?.filename || defaultFilename(index),
  }));
}

// server 의 카드 배열 → renderer.renderAllCards(cards, outputDir, opts)
async function renderCards(cards, outputDir, opts = {}) {
  if (typeof outputDir !== 'string' || !outputDir) {
    throw new TypeError('renderCards(cards, outputDir, opts): outputDir 는 문자열 경로여야 합니다');
  }
  const items = buildRenderItems(cards, opts);
  const rendererOpts = { ...(opts.rendererOpts || {}) };
  if (opts.concurrency != null) rendererOpts.concurrency = opts.concurrency;
  if (opts.onProgress) rendererOpts.onProgress = opts.onProgress;

  const results = await renderer.renderAllCards(items, outputDir, rendererOpts);
  results.forEach((result, index) => {
    cards[index].filename = result.filename;
  });
  return results.map((result, index) => ({ ...result, html: items[index].html }));
}

// 단일 카드 → renderer.renderSingleCard(html, outputDir, filename)
async function renderCard(card, outputDir, index, total, opts = {}) {
  if (typeof outputDir !== 'string' || !outputDir) {
    throw new TypeError('renderCard(card, outputDir, index, total, opts): outputDir 는 문자열 경로여야 합니다');
  }
  const html = buildCardHtml(card, index, total, opts);
  const filename = card?.filename || defaultFilename(index);
  const result = await renderer.renderSingleCard(html, outputDir, filename);
  card.filename = result.filename;
  return { ...result, html };
}

module.exports = { buildCardHtml, buildRenderItems, renderCards, renderCard, defaultFilename };
