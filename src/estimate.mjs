import { DEFAULT_PRIORS, PRIOR_THRESHOLD } from './priors.mjs';

export function computeStats(values) {
  const sorted = [...values].sort((a, b) => a - b);
  const len = sorted.length;
  const median = len % 2 === 1
    ? sorted[Math.floor(len / 2)]
    : Math.round((sorted[len / 2 - 1] + sorted[len / 2]) / 2);
  const p10 = sorted[Math.max(0, Math.floor(len * 0.1))];
  const p90 = sorted[Math.min(len - 1, Math.floor(len * 0.9))];
  return { median, p10, p90 };
}

function formatDuration(seconds) {
  if (seconds >= 120) return `${(seconds / 60).toFixed(1)} minutes`;
  return `${seconds} seconds`;
}

export function getEstimate(type, cwd, records) {
  const matching = records.filter(r => r.type === type);

  if (matching.length < PRIOR_THRESHOLD) {
    const prior = DEFAULT_PRIORS[type] || DEFAULT_PRIORS.unknown;
    return `Task estimate: tasks of this type (${type}) typically take ${formatDuration(prior.low)}-${formatDuration(prior.high)} in Claude execution time. This estimate will improve as llm-tempo collects data.`;
  }

  const durations = matching.map(r => r.wall_seconds);
  const stats = computeStats(durations);

  return `Task estimate: based on ${matching.length} similar tasks (type=${type}), median duration is ${formatDuration(stats.median)} (range: ${formatDuration(stats.p10)}-${formatDuration(stats.p90)}). This is Claude execution time, not human time.`;
}
