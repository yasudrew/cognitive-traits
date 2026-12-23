import assert from 'node:assert/strict';
import { test } from 'node:test';
import { analyticsPathname, QUIZ_MILESTONES, track, withShareUtm } from '../src/lib/analytics.ts';

test('analytics routes do not include response or invitation codes', () => {
  assert.equal(analyticsPathname('/r/2abcdefghijklmno'), '/r/[code]');
  assert.equal(analyticsPathname('/en/r/2abcdefghijklmno/story'), '/en/r/[code]/story');
  assert.equal(analyticsPathname('/pair/2abcdefghijklmno'), '/pair/[a]');
  assert.equal(analyticsPathname('/en/pair/2abcdefghijklmno/2yyyyyyyyyyyyyyy'), '/en/pair/[a]/[b]');
  assert.equal(analyticsPathname('/articles/parents-guide'), '/articles/parents-guide');
  assert.equal(analyticsPathname('/en/quiz'), '/en/quiz');
});

test('quiz milestones are exactly the five intermediate checkpoints', () => {
  assert.deepEqual(QUIZ_MILESTONES, [5, 10, 15, 20, 25]);
});

test('new invite events carry only coarse context and progress', () => {
  const calls = [];
  globalThis.window = { gtag: (...args) => calls.push(args) };
  try {
    track({ name: 'quiz_start', quiz_context: 'invite' });
    track({ name: 'quiz_progress', answered: 10, quiz_context: 'invite' });
    track({ name: 'pair_invite_action', action: 'use_existing' });
    assert.deepEqual(calls, [
      ['event', 'quiz_start', { quiz_context: 'invite' }],
      ['event', 'quiz_progress', { answered: 10, quiz_context: 'invite' }],
      ['event', 'pair_invite_action', { action: 'use_existing' }],
    ]);
  } finally { delete globalThis.window; }
});

test('existing invite sharing retains campaign attribution', () => {
  const url = new URL(withShareUtm('https://example.com/pair/2abcdefghijklmno','copy','invite'));
  assert.equal(url.searchParams.get('utm_source'), 'copy');
  assert.equal(url.searchParams.get('utm_medium'), 'share');
  assert.equal(url.searchParams.get('utm_campaign'), 'invite');
});

test('analytics URL carries only campaign metadata, not responses', async () => {
  const { analyticsLocation } = await import('../src/lib/analytics.ts');
  const origin = 'https://example.com';
  assert.equal(analyticsLocation(origin + '/r/2abcdefghijklmno?x=secret&foo=secret&utm_source=note&utm_medium=social', origin), origin + '/r/[code]?utm_source=note&utm_medium=social');
  assert.equal(analyticsLocation(origin + '/quiz?pair=2abcdefghijklmno&utm_campaign=invite', origin), origin + '/quiz?utm_campaign=invite');
  assert.equal(analyticsLocation(origin + '/en/pair/2abcdefghijklmno/2yyyyyyyyyyyyyyy?utm_content=2abcdefghijklmno', origin), origin + '/en/pair/[a]/[b]');
  assert.equal(analyticsLocation('https://classroom.google.com/private/path?token=secret', origin), 'https://classroom.google.com/');
  assert.equal(analyticsLocation('javascript:alert(1)', origin), '');
});

test('custom events override private current URL and previous referrer', () => {
  const calls = [];
  globalThis.window = {
    location: { href: 'https://example.com/quiz?pair=2abcdefghijklmno&utm_campaign=invite', origin: 'https://example.com' },
    ctAnalyticsPage: { page_location: 'https://example.com/', page_referrer: 'https://classroom.google.com/' },
    gtag: (...args) => calls.push(args),
  };
  globalThis.document = { referrer: 'https://classroom.google.com/private' };
  try {
    track({ name: 'quiz_start', quiz_context: 'invite' });
    assert.deepEqual(calls[0], ['event', 'quiz_start', { quiz_context: 'invite', page_location: 'https://example.com/quiz?utm_campaign=invite', page_referrer: 'https://example.com/' }]);
  } finally { delete globalThis.window; delete globalThis.document; }
});

test('mini experience completion and quiz CTA send no answer or personal data', () => {
  const calls = [];
  globalThis.window = { gtag: (...args) => calls.push(args) };
  try {
    track({ name: 'mini_experience_complete' });
    track({ name: 'mini_experience_quiz_click' });
    track({ name: 'share', method: 'copy', context: 'mini_experience' });
    assert.deepEqual(calls, [
      ['event', 'mini_experience_complete', {}],
      ['event', 'mini_experience_quiz_click', {}],
      ['event', 'share', { method: 'copy', context: 'mini_experience' }],
    ]);
    assert.equal(withShareUtm('https://example.com/mini-experience', 'copy', 'mini_experience'),
      'https://example.com/mini-experience?utm_source=copy&utm_medium=share&utm_campaign=mini_experience');
  } finally { delete globalThis.window; }
});

test('classroom resource open events contain only event names', () => {
  const calls = [];
  globalThis.window = { gtag: (...args) => calls.push(args) };
  try {
    track({ name: 'worksheet_open' });
    track({ name: 'classroom_slides_open' });
    track({ name: 'classroom_qr_handout_open' });
    assert.deepEqual(calls, [
      ['event', 'worksheet_open', {}],
      ['event', 'classroom_slides_open', {}],
      ['event', 'classroom_qr_handout_open', {}],
    ]);
  } finally { delete globalThis.window; }
});

test('practice workbook opening sends only coarse context and no diagnostic or written answers', () => {
  const calls = [];
  globalThis.window = {
    location: { href: 'https://example.com/r/2abcdefghijklmno?x=secret', origin: 'https://example.com' },
    gtag: (...args) => calls.push(args),
  };
  globalThis.document = { referrer: 'https://example.com/pair/2abcdefghijklmno/2yyyyyyyyyyyyyyy' };
  try {
    track({ name: 'practice_workbook_open', context: 'result' });
    assert.deepEqual(calls[0], ['event', 'practice_workbook_open', { context: 'result', page_location: 'https://example.com/r/[code]', page_referrer: 'https://example.com/pair/[a]/[b]' }]);
  } finally { delete globalThis.window; delete globalThis.document; }
});

test('classroom PDF download event specifies only resource kind', () => {
  const calls = [];
  globalThis.window = { gtag: (...args) => calls.push(args) };
  try {
    track({ name: 'classroom_pdf_download', resource: 'worksheet' });
    assert.deepEqual(calls, [['event', 'classroom_pdf_download', { resource: 'worksheet' }]]);
  } finally { delete globalThis.window; }
});
