#!/usr/bin/env node

import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import { fileURLToPath } from 'node:url';
import { install, uninstall } from '../src/installers/claude-code.mjs';
import { printStats } from '../src/stats.mjs';

const HOME = os.homedir();
const TEMPO_DIR = path.join(HOME, '.llm-tempo');
const __dirname = path.dirname(fileURLToPath(import.meta.url));
const HOOKS_SOURCE = path.join(__dirname, '..', 'hooks');

const args = process.argv.slice(2);
const command = args[0];

if (command === 'stats') {
  printStats();
  process.exit(0);
}

if (command !== 'setup') {
  console.log('Usage:');
  console.log('  llm-tempo setup              Install hooks');
  console.log('  llm-tempo setup --uninstall   Remove hooks (keeps history)');
  console.log('  llm-tempo stats              Show task duration summary');
  process.exit(0);
}

if (args.includes('--uninstall')) {
  uninstall(HOME);
  console.log('Removed llm-tempo hooks from Claude Code settings.');
  console.log('History preserved at ~/.llm-tempo/history.jsonl');
  process.exit(0);
}

fs.mkdirSync(path.join(TEMPO_DIR, 'hooks'), { recursive: true });

const hookFiles = ['on-prompt.mjs', 'on-tool.mjs', 'on-stop.mjs'];
for (const file of hookFiles) {
  fs.copyFileSync(path.join(HOOKS_SOURCE, file), path.join(TEMPO_DIR, 'hooks', file));
}

const historyFile = path.join(TEMPO_DIR, 'history.jsonl');
if (!fs.existsSync(historyFile)) {
  fs.writeFileSync(historyFile, '');
}

install(HOME);

console.log('\nllm-tempo installed.\n');
console.log('Hooks added to ~/.claude/settings.json:');
console.log('  - UserPromptSubmit: classifies and estimates task duration');
console.log('  - PostToolUse: tracks tool call counts');
console.log('  - Stop: records completed task to history');
console.log(`\nHistory: ${historyFile}`);
console.log('Run "npx llm-tempo stats" to see your task duration summary.');
