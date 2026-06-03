import Constants from 'expo-constants';

/**
 * Single source of truth for provider configuration.
 *
 * Resolution order: EXPO_PUBLIC_* env vars (preferred, works in EAS builds)
 * -> app.json `expo.extra` fallback (handy for quick local testing).
 *
 * THE PAID SWITCH lives here: change `activeProvider` (or the env var) and the
 * matching baseURL/apiKey. Nothing in the UI layer references these directly.
 */
const extra = (Constants.expoConfig?.extra ?? {}) as Record<string, string>;

export type ProviderId = 'gnews' | 'mock' | 'enterprise';

export const config = {
  activeProvider: (process.env.EXPO_PUBLIC_NEWS_PROVIDER ??
    extra.newsProvider ??
    'mock') as ProviderId,

  providers: {
    gnews: {
      baseURL: 'https://gnews.io/api/v4',
      apiKey: process.env.EXPO_PUBLIC_GNEWS_API_KEY ?? extra.gnewsApiKey ?? '',
    },
    // Placeholder for the future premium source. Fill in and flip
    // activeProvider to 'enterprise' to migrate — no UI changes needed.
    enterprise: {
      baseURL: process.env.EXPO_PUBLIC_ENTERPRISE_BASE_URL ?? '',
      apiKey: process.env.EXPO_PUBLIC_ENTERPRISE_API_KEY ?? '',
    },
    mock: {
      baseURL: '',
      apiKey: '',
    },
  },

  defaultCountry: 'us',
  defaultPageSize: 10,
} as const;

export const getProviderConfig = (id: ProviderId) => config.providers[id];

/** True when GNews is selected but no key is set -> auto fall back to mock data. */
export const shouldUseMockFallback = (): boolean =>
  config.activeProvider === 'gnews' && !config.providers.gnews.apiKey;
