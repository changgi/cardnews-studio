// tests/cardRender.test.js — server → lib/renderer 호출 시그니처 회귀 시험 (node --test)
'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');

// renderer.js 는 puppeteer 를 require 하므로 가짜 모듈로 바꿔 끼우고 호출 인자만 확인한다.
const fakeRenderer = {
  calls: [],
  renderAllCards: async () => [],
  renderSingleCard: async () => ({}),
};
const rendererPath = require.resolve('../lib/renderer');
require.cache[rendererPath] = {
  id: rendererPath, filename: rendererPath, loaded: true, exports: fakeRenderer,
};

const { buildRenderItems, renderCards, renderCard } = require('../lib/cardRender');

function sampleCards() {
  return [
    { type: 'cover', headline: '표지 제목', subheadline: '부제' },
    { type: 'content', headline: '본문 제목', body: '본문 내용' },
  ];
}

test('renderCards — renderer.renderAllCards(items, outputDir, opts) 순서로 호출한다', async () => {
  const cards = sampleCards();
  fakeRenderer.calls = [];
  fakeRenderer.renderAllCards = async (items, outputDir, opts) => {
    fakeRenderer.calls.push({ items, outputDir, opts });
    return items.map(it => ({ filename: it.filename, filePath: `/tmp/out/${it.filename}` }));
  };

  const results = await renderCards(cards, '/tmp/out', { colorTheme: 'minimal', designStyle: 'classic' });

  assert.equal(fakeRenderer.calls.length, 1);
  const [call] = fakeRenderer.calls;
  // 예전 결함: 두 번째 인자에 { colorTheme, designStyle, outputDir } 객체가 들어가 fs.mkdirSync 가 죽었다.
  assert.equal(call.outputDir, '/tmp/out');
  assert.ok(Array.isArray(call.items));
  assert.equal(call.items.length, 2);
  assert.ok(call.items.every(it => typeof it.html === 'string' && it.html.includes('<!DOCTYPE html>')));
  assert.deepEqual(call.items.map(it => it.filename), ['card_01.png', 'card_02.png']);
  assert.ok(call.items[0].html.includes('표지 제목'));
  assert.ok(call.items[1].html.includes('본문 내용'));
  assert.equal(results.length, 2);
  assert.equal(results[0].html, call.items[0].html);
  assert.equal(cards[0].filename, 'card_01.png');
});

test('renderCards — outputDir 가 문자열이 아니면 렌더러를 부르기 전에 TypeError', async () => {
  fakeRenderer.calls = [];
  await assert.rejects(
    () => renderCards(sampleCards(), { colorTheme: 'minimal' }, {}),
    TypeError,
  );
  assert.equal(fakeRenderer.calls.length, 0);
});

test('renderCard — renderer.renderSingleCard(html, outputDir, filename) 으로 호출한다', async () => {
  const card = { type: 'content', headline: '고친 카드' };
  fakeRenderer.calls = [];
  fakeRenderer.renderSingleCard = async (html, outputDir, filename) => {
    fakeRenderer.calls.push({ html, outputDir, filename });
    return { filename, filePath: `/tmp/out/${filename}` };
  };

  const result = await renderCard(card, '/tmp/out', 2, 5, { colorTheme: 'minimal', designStyle: 'classic' });

  const [call] = fakeRenderer.calls;
  assert.equal(typeof call.html, 'string');
  assert.ok(call.html.includes('고친 카드'));
  assert.ok(call.html.includes('<!DOCTYPE html>'));
  assert.equal(call.outputDir, '/tmp/out');
  assert.equal(call.filename, 'card_03.png');
  assert.equal(result.filename, 'card_03.png');
  assert.equal(result.html, call.html);
  assert.equal(card.filename, 'card_03.png');
});

test('renderCard — outputDir 가 문자열이 아니면 렌더러를 부르기 전에 TypeError', async () => {
  fakeRenderer.calls = [];
  await assert.rejects(
    () => renderCard(sampleCards()[0], { colorTheme: 'minimal' }, 0, 1, {}),
    TypeError,
  );
  assert.equal(fakeRenderer.calls.length, 0);
});

test('buildRenderItems — colorTheme·designStyle 이 HTML 테마에 반영된다', () => {
  const items = buildRenderItems(sampleCards(), { colorTheme: 'charcoal', designStyle: 'editorial' });
  assert.equal(items.length, 2);
  assert.ok(items.every(it => it.html.includes('#181820')));
  assert.ok(items.every(it => it.html.includes('Noto Serif KR')));
  assert.deepEqual(items.map(it => it.filename), ['card_01.png', 'card_02.png']);
});
