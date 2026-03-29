export const DEFAULT_PRIORS = {
  fix:     { median: 75,  low: 45,  high: 120 },
  feat:    { median: 240, low: 120, high: 600 },
  refactor:{ median: 150, low: 90,  high: 300 },
  chore:   { median: 60,  low: 30,  high: 90 },
  docs:    { median: 45,  low: 30,  high: 90 },
  test:    { median: 90,  low: 60,  high: 180 },
  unknown: { median: 120, low: 45,  high: 300 },
};

export const PRIOR_THRESHOLD = 5;
