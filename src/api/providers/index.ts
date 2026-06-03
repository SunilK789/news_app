import { config, ProviderId, shouldUseMockFallback } from '../config';
import { NewsProvider } from '../types';
import { GNewsProvider } from './gnews';
import { MockProvider } from './mock';

/**
 * PROVIDER REGISTRY — the single switchboard.
 *
 * To onboard a premium enterprise API later:
 *   1. Add `EnterpriseProvider` implementing NewsProvider (its own adapter).
 *   2. Register it below under its ProviderId.
 *   3. Set EXPO_PUBLIC_NEWS_PROVIDER=enterprise (+ baseURL/key in config.ts).
 * No screen, hook, or component changes required.
 */
const registry: Record<ProviderId, () => NewsProvider> = {
  gnews: () => new GNewsProvider(),
  mock: () => new MockProvider(),
  // enterprise: () => new EnterpriseProvider(),
  enterprise: () => new MockProvider(), // placeholder until the real one is added
};

let cached: NewsProvider | null = null;

/** Returns the active provider singleton, with graceful mock fallback. */
export const getNewsProvider = (): NewsProvider => {
  if (cached) return cached;
  const id: ProviderId = shouldUseMockFallback() ? 'mock' : config.activeProvider;
  cached = (registry[id] ?? registry.mock)();
  if (__DEV__) {
    // eslint-disable-next-line no-console
    console.log(`[news] active provider: ${cached.id}`);
  }
  return cached;
};

/** Test/util hook to force a provider reset (e.g. after config change). */
export const resetNewsProvider = (): void => {
  cached = null;
};
