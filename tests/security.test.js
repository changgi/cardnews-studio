// tests/security.test.js — 4차 보안 강화 회귀 시험 (node --test)
'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const path = require('path');
const security = require('../lib/security');

test('기본 바인딩은 127.0.0.1, HOST 를 명시해야만 연다', () => {
  assert.equal(security.resolveBindHost({}), '127.0.0.1');
  assert.equal(security.resolveBindHost({ HOST: '' }), '127.0.0.1');
  assert.equal(security.resolveBindHost({ HOST: '0.0.0.0' }), '0.0.0.0');
});

test('루프백 주소 판정', () => {
  assert.equal(security.isLoopbackAddress('127.0.0.1'), true);
  assert.equal(security.isLoopbackAddress('::1'), true);
  assert.equal(security.isLoopbackAddress('::ffff:127.0.0.1'), true);
  assert.equal(security.isLoopbackAddress('192.168.0.7'), false);
  assert.equal(security.isLoopbackAddress(''), false);
});

test('같은 출처만 허용 — 다른 웹사이트의 Origin 은 403 대상', () => {
  assert.equal(security.originAllowed(undefined, 'localhost:3009', []), true);
  assert.equal(security.originAllowed('http://localhost:3009', 'localhost:3009', []), true);
  assert.equal(security.originAllowed('https://evil.example', 'localhost:3009', []), false);
  assert.equal(security.originAllowed('https://evil.example', 'localhost:3009', ['https://ok.example']), false);
  assert.equal(security.originAllowed('https://ok.example', 'localhost:3009', ['https://ok.example']), true);
  assert.equal(security.originAllowed('not a url', 'localhost:3009', []), false);
});

test('원격 요청은 루프백이 아니면 토큰이 있어야 하고, 토큰 없으면 거부(fail-closed)', () => {
  assert.equal(security.remoteAllowed({ remoteAddress: '127.0.0.1', apiToken: '', providedToken: '' }), true);
  assert.equal(security.remoteAllowed({ remoteAddress: '192.168.0.7', apiToken: '', providedToken: '' }), false);
  assert.equal(security.remoteAllowed({ remoteAddress: '192.168.0.7', apiToken: 's3cret', providedToken: 'wrong' }), false);
  assert.equal(security.remoteAllowed({ remoteAddress: '192.168.0.7', apiToken: 's3cret', providedToken: 's3cret' }), true);
});

test('헤더 토큰 추출 — X-API-Token 또는 Bearer', () => {
  assert.equal(security.headerToken({ 'x-api-token': 'abc' }), 'abc');
  assert.equal(security.headerToken({ authorization: 'Bearer xyz' }), 'xyz');
  assert.equal(security.headerToken({}), '');
});

test('브랜드 id — 경로 탈출 문자열 거부', () => {
  assert.equal(security.isSafeBrandId('brand_1712'), true);
  assert.equal(security.isSafeBrandId('acme-1'), true);
  assert.equal(security.isSafeBrandId('../package'), false);
  assert.equal(security.isSafeBrandId('a/b'), false);
  assert.equal(security.isSafeBrandId('..'), false);
  assert.equal(security.isSafeBrandId(''), false);
  assert.equal(security.isSafeBrandId('a'.repeat(65)), false);
});

test('업로드 경로 — 업로드 폴더 안의 문서만 연다 (경로 탈출·확장자 차단)', () => {
  const uploadsDir = '/srv/cardnews/uploads';
  assert.equal(
    security.resolveUploadPath('/srv/cardnews/uploads/1_report.pdf', uploadsDir),
    path.resolve('/srv/cardnews/uploads/1_report.pdf'),
  );
  // 업로드 폴더 밖
  assert.equal(security.resolveUploadPath('/etc/passwd.txt', uploadsDir), null);
  assert.equal(security.resolveUploadPath('/srv/cardnews/uploads/../secret.txt', uploadsDir), null);
  // 허용하지 않는 확장자
  assert.equal(security.resolveUploadPath('/srv/cardnews/uploads/a.exe', uploadsDir), null);
  // 빈 값·NUL
  assert.equal(security.resolveUploadPath('', uploadsDir), null);
  assert.equal(security.resolveUploadPath('/srv/cardnews/uploads/a.pdf\0.txt', uploadsDir), null);
});

test('출력 폴더는 outputs 밖을 거부한다', () => {
  const outputsDir = '/srv/cardnews/outputs';
  assert.equal(security.resolveWithin(outputsDir, '/srv/cardnews/outputs/job_1'), path.resolve('/srv/cardnews/outputs/job_1'));
  assert.equal(security.resolveWithin(outputsDir, '/srv/cardnews/outputs/../brand-profiles'), null);
  assert.equal(security.resolveWithin(outputsDir, '/etc'), null);
});

test('jobId — Math.random 이 아니라 예측 불가한 crypto 난수', () => {
  const a = security.newJobId('job');
  const b = security.newJobId('job');
  assert.match(a, /^job_\d+_[0-9a-f]{12}$/);
  assert.notEqual(a, b);
  assert.equal(security.isSafeJobId(a), true);
  assert.equal(security.isSafeJobId('../x'), false);
});

test('Content-Disposition 파일명 — CRLF·따옴표 제거', () => {
  assert.equal(security.safeFileName('job_1'), 'job_1');
  assert.equal(security.safeFileName('a"\r\nX-Evil: 1'), 'aX-Evil1');
  assert.equal(security.safeFileName(''), 'download');
});

test('safeEqual — 길이·내용 일치만 통과', () => {
  assert.equal(security.safeEqual('abc', 'abc'), true);
  assert.equal(security.safeEqual('abc', 'abd'), false);
  assert.equal(security.safeEqual('abc', 'abcd'), false);
  assert.equal(security.safeEqual('', ''), false);
});
