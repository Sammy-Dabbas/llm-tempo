import fs from 'node:fs';
import path from 'node:path';

function readSettings(homeDir) {
  const file = path.join(homeDir, '.claude', 'settings.json');
  try {
    return JSON.parse(fs.readFileSync(file, 'utf8'));
  } catch {
    return {};
  }
}

function writeSettings(homeDir, settings) {
  const dir = path.join(homeDir, '.claude');
  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(path.join(dir, 'settings.json'), JSON.stringify(settings, null, 2) + '\n');
}

function hookEntry(hookPath) {
  return {
    matcher: '',
    hooks: [{ type: 'command', command: `node "${hookPath}"` }],
  };
}

function findTempoEntry(entries) {
  return entries.findIndex(e => e.hooks?.some(h => h.command?.includes('llm-tempo')));
}

const HOOK_TYPES = ['UserPromptSubmit', 'PostToolUse', 'Stop'];
const HOOK_FILES = {
  UserPromptSubmit: 'on-prompt.mjs',
  PostToolUse: 'on-tool.mjs',
  Stop: 'on-stop.mjs',
};

export function install(homeDir) {
  const settings = readSettings(homeDir);
  if (!settings.hooks) settings.hooks = {};

  for (const hookType of HOOK_TYPES) {
    if (!settings.hooks[hookType]) settings.hooks[hookType] = [];

    const hookPath = path.join(homeDir, '.llm-tempo', 'hooks', HOOK_FILES[hookType]);
    const entry = hookEntry(hookPath);

    const existing = findTempoEntry(settings.hooks[hookType]);
    if (existing >= 0) {
      settings.hooks[hookType][existing] = entry;
    } else {
      settings.hooks[hookType].push(entry);
    }
  }

  writeSettings(homeDir, settings);
}

export function uninstall(homeDir) {
  const settings = readSettings(homeDir);
  if (!settings.hooks) return;

  for (const hookType of HOOK_TYPES) {
    if (!settings.hooks[hookType]) continue;
    settings.hooks[hookType] = settings.hooks[hookType].filter(
      e => !e.hooks?.some(h => h.command?.includes('llm-tempo'))
    );
  }

  writeSettings(homeDir, settings);
}
