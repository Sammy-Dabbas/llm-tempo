const PATTERNS = [
  { type: 'fix',      regex: /\b(fix|bug|error|crash|broken|issue|debug)\b/i },
  { type: 'feat',     regex: /\b(create|implement|build|new|feature)\b/i },
  { type: 'refactor', regex: /\b(refactor|rename|move|restructure|clean\s*up|reorganize)\b/i },
  { type: 'test',     regex: /\b(tests?|spec|coverage|assert|verify)\b/i },
  { type: 'docs',     regex: /\b(doc|readme|comment|explain|document|description)\b/i },
  { type: 'chore',    regex: /\b(update|upgrade|install|config|dependency|bump)\b/i },
];

export function classifyTask(prompt) {
  const text = prompt.slice(0, 200);
  for (const { type, regex } of PATTERNS) {
    if (regex.test(text)) return type;
  }
  return 'unknown';
}
