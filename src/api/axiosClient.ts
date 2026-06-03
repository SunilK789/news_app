import axios, { AxiosInstance } from 'axios';

/**
 * Factory for a configured Axios instance per provider.
 * Interceptors give every provider consistent timeout + error normalization.
 */
export const createHttpClient = (baseURL: string, apiKey?: string): AxiosInstance => {
  const client = axios.create({
    baseURL,
    timeout: 12000,
    headers: { Accept: 'application/json' },
  });

  client.interceptors.request.use((cfg) => {
    if (apiKey) {
      // GNews uses ?apikey=; many premium APIs use a Bearer header instead.
      cfg.params = { ...(cfg.params ?? {}), apikey: apiKey };
    }
    return cfg;
  });

  client.interceptors.response.use(
    (res) => res,
    (error) => {
      const status = error?.response?.status;
      const message =
        error?.response?.data?.errors?.[0] ??
        error?.response?.data?.message ??
        error?.message ??
        'Network request failed';
      return Promise.reject(new ApiError(message, status));
    },
  );

  return client;
};

export class ApiError extends Error {
  status?: number;
  constructor(message: string, status?: number) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
  }
}
