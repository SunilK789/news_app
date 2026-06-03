/** "3h ago" style relative time, no external deps. */
export const timeAgo = (iso: string): string => {
  const then = new Date(iso).getTime();
  if (Number.isNaN(then)) return '';
  const secs = Math.max(1, Math.floor((Date.now() - then) / 1000));
  if (secs < 60) return 'just now';

  // [upperThreshold (exclusive), divisor, label]
  const steps: [number, number, string][] = [
    [3600, 60, 'm'],
    [86400, 3600, 'h'],
    [604800, 86400, 'd'],
    [2629800, 604800, 'w'],
    [31557600, 2629800, 'mo'],
    [Infinity, 31557600, 'y'],
  ];

  for (const [threshold, divisor, label] of steps) {
    if (secs < threshold) return `${Math.floor(secs / divisor)}${label} ago`;
  }
  return 'just now';
};
