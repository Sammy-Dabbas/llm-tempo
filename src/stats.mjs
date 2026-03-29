import path from 'node:path';
import os from 'node:os';
import { readHistory } from './history.mjs';
import { computeStats } from './estimate.mjs';

export function printStats() {
  const dir = path.join(os.homedir(), '.llm-tempo');
  const records = readHistory(dir);

  if (records.length === 0) {
    console.log('No task history yet. Use Claude Code to accumulate data.');
    return;
  }

  const types = {};
  for (const r of records) {
    if (!types[r.type]) types[r.type] = [];
    types[r.type].push(r.wall_seconds);
  }

  console.log(`\nllm-tempo stats (${records.length} total tasks)\n`);
  console.log('Type        Count   Median   p10      p90');
  console.log('----------- ------- -------- -------- --------');

  for (const [type, durations] of Object.entries(types).sort()) {
    const stats = computeStats(durations);
    const t = type.padEnd(11);
    const c = String(durations.length).padEnd(7);
    const m = `${stats.median}s`.padEnd(8);
    const p1 = `${stats.p10}s`.padEnd(8);
    const p9 = `${stats.p90}s`.padEnd(8);
    console.log(`${t} ${c} ${m} ${p1} ${p9}`);
  }
  console.log();
}
