/** Tiny deterministic string hash (djb2) for stable article ids from URLs. */
export const hashString = (input: string): string => {
  let hash = 5381;
  for (let i = 0; i < input.length; i++) {
    hash = (hash * 33) ^ input.charCodeAt(i);
  }
  // >>> 0 forces unsigned 32-bit.
  return (hash >>> 0).toString(36);
};
