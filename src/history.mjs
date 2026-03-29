import fs from 'node:fs';
import path from 'node:path';

const FILENAME = 'history.jsonl';

export function readHistory(dir) {
  const file = path.join(dir, FILENAME);
  try {
    const content = fs.readFileSync(file, 'utf8');
    if (!content.trim()) return [];
    return content.trim().split('\n').reduce((acc, line) => {
      try {
        acc.push(JSON.parse(line));
      } catch {}
      return acc;
    }, []);
  } catch {
    return [];
  }
}

export function appendHistory(dir, record) {
  fs.mkdirSync(dir, { recursive: true });
  const file = path.join(dir, FILENAME);
  fs.appendFileSync(file, JSON.stringify(record) + '\n');
}
