import { describe, it, beforeEach, afterEach } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import { readHistory, appendHistory } from '../src/history.mjs';

describe('history', () => {
  let tmpDir;

  beforeEach(() => {
    tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'llm-tempo-test-'));
  });

  afterEach(() => {
    fs.rmSync(tmpDir, { recursive: true, force: true });
  });

  it('returns empty array when file does not exist', () => {
    const records = readHistory(tmpDir);
    assert.deepStrictEqual(records, []);
  });

  it('returns empty array for empty file', () => {
    fs.writeFileSync(path.join(tmpDir, 'history.jsonl'), '');
    const records = readHistory(tmpDir);
    assert.deepStrictEqual(records, []);
  });

  it('appends a record and reads it back', () => {
    const record = { id: 'abc', type: 'fix', wall_seconds: 60, timestamp: '2026-03-29T00:00:00Z' };
    appendHistory(tmpDir, record);
    const records = readHistory(tmpDir);
    assert.strictEqual(records.length, 1);
    assert.strictEqual(records[0].id, 'abc');
    assert.strictEqual(records[0].type, 'fix');
  });

  it('appends multiple records', () => {
    appendHistory(tmpDir, { id: '1', type: 'fix', wall_seconds: 30 });
    appendHistory(tmpDir, { id: '2', type: 'feat', wall_seconds: 120 });
    appendHistory(tmpDir, { id: '3', type: 'fix', wall_seconds: 90 });
    const records = readHistory(tmpDir);
    assert.strictEqual(records.length, 3);
  });

  it('skips malformed lines', () => {
    const file = path.join(tmpDir, 'history.jsonl');
    fs.writeFileSync(file, '{"id":"1","type":"fix","wall_seconds":30}\nnot json\n{"id":"2","type":"feat","wall_seconds":60}\n');
    const records = readHistory(tmpDir);
    assert.strictEqual(records.length, 2);
  });

  it('creates directory if it does not exist', () => {
    const nested = path.join(tmpDir, 'sub');
    appendHistory(nested, { id: '1', type: 'fix', wall_seconds: 30 });
    assert.ok(fs.existsSync(path.join(nested, 'history.jsonl')));
  });
});
