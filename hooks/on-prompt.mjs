#!/usr/bin/env node

import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';

const TEMPO_DIR = path.join(os.homedir(), '.llm-tempo');
const HISTORY_FILE = path.join(TEMPO_DIR, 'history.jsonl');
const PRIOR_THRESHOLD = 5;

const DEFAULT_PRIORS = {
  fix:     { median: 75,  low: 45,  high: 120 },
  feat:    { median: 240, low: 120, high: 600 },
  refactor:{ median: 150, low: 90,  high: 300 },
  chore:   { median: 60,  low: 30,  high: 90 },
  docs:    { median: 45,  low: 30,  high: 90 },
  test:    { median: 90,  low: 60,  high: 180 },
  unknown: { median: 120, low: 45,  high: 300 },
};

const PATTERNS = [
  { type: 'fix',      regex: /\b(fix|bug|error|crash|broken|issue|debug)\b/i },
  { type: 'feat',     regex: /\b(create|implement|build|new|feature)\b/i },
  { type: 'refactor', regex: /\b(refactor|rename|move|restructure|clean\s*up|reorganize)\b/i },
  { type: 'test',     regex: /\b(tests?|spec|coverage|assert|verify)\b/i },
  { type: 'docs',     regex: /\b(doc|readme|comment|explain|document|description)\b/i },
  { type: 'chore',    regex: /\b(update|upgrade|install|config|dependency|bump)\b/i },
];

function classify(prompt) {
  const text = prompt.slice(0, 200);
  for (const { type, regex } of PATTERNS) {
    if (regex.test(text)) return type;
  }
  return 'unknown';
}

function readHistory() {
  try {
    const content = fs.readFileSync(HISTORY_FILE, 'utf8');
    if (!content.trim()) return [];
    return content.trim().split('\n').reduce((acc, line) => {
      try { acc.push(JSON.parse(line)); } catch {}
      return acc;
    }, []);
  } catch { return []; }
}

function formatDuration(seconds) {
  if (seconds >= 120) return `${(seconds / 60).toFixed(1)} minutes`;
  return `${seconds} seconds`;
}

function computeStats(values) {
  const sorted = [...values].sort((a, b) => a - b);
  const len = sorted.length;
  const median = len % 2 === 1
    ? sorted[Math.floor(len / 2)]
    : Math.round((sorted[len / 2 - 1] + sorted[len / 2]) / 2);
  const p10 = sorted[Math.max(0, Math.floor(len * 0.1))];
  const p90 = sorted[Math.min(len - 1, Math.floor(len * 0.9))];
  return { median, p10, p90 };
}

let input = '';
process.stdin.on('data', d => input += d);
process.stdin.on('end', () => {
  try {
    const payload = JSON.parse(input);
    const prompt = payload.prompt || payload.message || '';
    const sessionId = payload.session_id || 'default';
    const cwd = path.basename(process.cwd());

    const type = classify(prompt);
    const records = readHistory();
    const matching = records.filter(r => r.type === type);

    let estimate;
    if (matching.length >= PRIOR_THRESHOLD) {
      const stats = computeStats(matching.map(r => r.wall_seconds));
      estimate = `Task estimate: based on ${matching.length} similar tasks (type=${type}), median duration is ${formatDuration(stats.median)} (range: ${formatDuration(stats.p10)}-${formatDuration(stats.p90)}). This is Claude execution time, not human time.`;
    } else {
      const prior = DEFAULT_PRIORS[type] || DEFAULT_PRIORS.unknown;
      estimate = `Task estimate: tasks of this type (${type}) typically take ${formatDuration(prior.low)}-${formatDuration(prior.high)} in Claude execution time. This estimate will improve as llm-tempo collects data.`;
    }

    process.stdout.write(estimate);

    const tmpFile = path.join(os.tmpdir(), `llm-tempo-${sessionId}.json`);
    const state = {
      start: Date.now(),
      type,
      prompt_length: prompt.length,
      cwd,
      tools: { Read: 0, Edit: 0, Write: 0, Bash: 0 },
    };
    fs.writeFileSync(tmpFile, JSON.stringify(state));
  } catch {}
});
