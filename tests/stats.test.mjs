import test from 'node:test';
import assert from 'node:assert/strict';
import { assessFairness, computeStats, headsTimeline } from '../src/stats.ts';

const entries = (sides) => sides.map((side, index) => ({ side, at: index + 1 }));

test('empty history keeps the neutral stats and reports no insights', () => {
  const stats = computeStats([]);
  assert.equal(stats.headsPct, 0);
  assert.deepEqual(stats.current, { side: null, length: 0 });
  assert.equal(stats.bestHeads, 0);
  assert.equal(stats.bestTails, 0);
  assert.equal(stats.total, 0);
  assert.deepEqual(stats.timeline, []);
  assert.equal(stats.fairness.verdict, 'unknown');
});

test('existing stats stay unchanged for a mixed history', () => {
  const stats = computeStats(entries(['heads', 'heads', 'tails', 'heads']));
  assert.equal(stats.headsPct, 75);
  assert.deepEqual(stats.current, { side: 'heads', length: 2 });
  assert.equal(stats.bestHeads, 2);
  assert.equal(stats.bestTails, 1);
});

test('timeline is the cumulative heads percentage, oldest first', () => {
  assert.deepEqual(
    headsTimeline(entries(['tails', 'heads', 'heads', 'heads'])),
    [100, 100, 100, 75],
  );
  assert.deepEqual(headsTimeline([]), []);
});

test('fairness withholds a verdict below ten tosses', () => {
  assert.equal(assessFairness(entries(Array(9).fill('heads'))).verdict, 'unknown');
});

test('fairness flags bias and accepts an even sample', () => {
  assert.equal(assessFairness(entries(Array(20).fill('heads'))).verdict, 'heads-bias');
  assert.equal(assessFairness(entries(Array(20).fill('tails'))).verdict, 'tails-bias');
  assert.equal(
    assessFairness(entries([...Array(10).fill('heads'), ...Array(10).fill('tails')])).verdict,
    'balanced',
  );
});
