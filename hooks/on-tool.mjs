#!/usr/bin/env node

import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';

let input = '';
process.stdin.on('data', d => input += d);
process.stdin.on('end', () => {
  try {
    const payload = JSON.parse(input);
    const sessionId = payload.session_id || 'default';
    const toolName = payload.tool_name || '';

    const tmpFile = path.join(os.tmpdir(), `llm-tempo-${sessionId}.json`);
    if (!fs.existsSync(tmpFile)) return;

    const state = JSON.parse(fs.readFileSync(tmpFile, 'utf8'));
    const key = ['Read', 'Edit', 'Write', 'Bash'].includes(toolName) ? toolName : null;
    if (key) state.tools[key]++;
    fs.writeFileSync(tmpFile, JSON.stringify(state));
  } catch {}
});
