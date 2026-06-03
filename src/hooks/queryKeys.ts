/** Centralized, typed query keys so caches invalidate predictably. */
export const queryKeys = {
  feed: (category: string | undefined, country: string) =>
    ['feed', category ?? 'all', country] as const,
  trending: (country: string) => ['trending', country] as const,
  search: (query: string, country: string) => ['search', query, country] as const,
};
