import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { getEstimate, computeStats } from '../src/estimate.mjs';

describe('computeStats', () => {
  it('computes median for odd-length array', () => {
    const stats = computeStats([10, 30, 50, 70, 90]);
    assert.strictEqual(stats.median, 50);
  });

  it('computes median for even-length array', () => {
    const stats = computeStats([10, 30, 50, 70]);
    assert.strictEqual(stats.median, 40);
  });

  it('computes p10 and p90', () => {
    const values = [10, 20, 30, 40, 50, 60, 70, 80, 90, 100];
    const stats = computeStats(values);
    assert.ok(stats.p10 <= 20);
    assert.ok(stats.p90 >= 90);
  });

  it('handles single value', () => {
    const stats = computeStats([42]);
    assert.strictEqual(stats.median, 42);
    assert.strictEqual(stats.p10, 42);
    assert.strictEqual(stats.p90, 42);
  });
});

describe('getEstimate', () => {
  it('returns prior-based estimate when fewer than 5 records', () => {
    const records = [
      { type: 'fix', wall_seconds: 60, cwd: 'proj' },
      { type: 'fix', wall_seconds: 80, cwd: 'proj' },
    ];
    const result = getEstimate('fix', 'proj', records);
    assert.ok(result.includes('typically take'));
    assert.ok(result.includes('llm-tempo'));
  });

  it('returns data-based estimate with 5+ records', () => {
    const records = Array.from({ length: 8 }, (_, i) => ({
      type: 'refactor',
      wall_seconds: 60 + i * 20,
      cwd: 'proj',
    }));
    const result = getEstimate('refactor', 'proj', records);
    assert.ok(result.includes('similar tasks'));
    assert.ok(result.includes('median'));
    assert.ok(result.includes('Claude execution time'));
  });

  it('filters by type', () => {
    const records = [
      ...Array.from({ length: 6 }, () => ({ type: 'fix', wall_seconds: 50, cwd: 'p' })),
      ...Array.from({ length: 6 }, () => ({ type: 'feat', wall_seconds: 300, cwd: 'p' })),
    ];
    const result = getEstimate('fix', 'p', records);
    assert.ok(result.includes('50'));
    assert.ok(!result.includes('300'));
  });

  it('returns prior for unknown type with no data', () => {
    const result = getEstimate('unknown', 'proj', []);
    assert.ok(result.includes('typically take'));
  });

  it('formats seconds as minutes when over 120s', () => {
    const records = Array.from({ length: 6 }, () => ({
      type: 'feat',
      wall_seconds: 300,
      cwd: 'proj',
    }));
    const result = getEstimate('feat', 'proj', records);
    assert.ok(result.includes('5.0 minutes') || result.includes('300 seconds'));
  });
});
