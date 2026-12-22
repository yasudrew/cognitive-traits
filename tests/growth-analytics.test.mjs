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
