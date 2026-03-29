#!/usr/bin/env node

import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import crypto from 'node:crypto';

const TEMPO_DIR = path.join(os.homedir(), '.llm-tempo');
const HISTORY_FILE = path.join(TEMPO_DIR, 'history.jsonl');

let input = '';
process.stdin.on('data', d => input += d);
process.stdin.on('end', () => {
  try {
    const payload = JSON.parse(input);
    const sessionId = payload.session_id || 'default';

    const tmpFile = path.join(os.tmpdir(), `llm-tempo-${sessionId}.json`);
    if (!fs.existsSync(tmpFile)) return;

    const state = JSON.parse(fs.readFileSync(tmpFile, 'utf8'));
    const wallSeconds = Math.round((Date.now() - state.start) / 1000);

    const total = Object.values(state.tools).reduce((s, v) => s + v, 0);

    const record = {
      id: crypto.randomBytes(4).toString('hex'),
      timestamp: new Date().toISOString(),
      type: state.type,
      wall_seconds: wallSeconds,
      tool_calls: { ...state.tools, total },
      prompt_length: state.prompt_length,
      cwd: state.cwd,
    };

    fs.mkdirSync(TEMPO_DIR, { recursive: true });
    fs.appendFileSync(HISTORY_FILE, JSON.stringify(record) + '\n');
    fs.unlinkSync(tmpFile);
  } catch {}
});
