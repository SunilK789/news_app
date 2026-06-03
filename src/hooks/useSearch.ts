import { useInfiniteQuery } from '@tanstack/react-query';
import { newsRepository } from '../api/newsRepository';
import { FeedResult, NormalizedArticle } from '../api/types';
import { config } from '../api/config';
import { queryKeys } from './queryKeys';

/** Debounced text search across all sources (Explore screen). */
export const useSearch = (query: string, country?: string) => {
  const resolvedCountry = country ?? config.defaultCountry;
  const trimmed = query.trim();

  const q = useInfiniteQuery<FeedResult>({
    queryKey: queryKeys.search(trimmed, resolvedCountry),
    enabled: trimmed.length > 1,
    initialPageParam: 1,
    queryFn: ({ pageParam }) =>
      newsRepository.search({
        query: trimmed,
        country: resolvedCountry,
        page: pageParam as number,
        pageSize: config.defaultPageSize,
      }),
    getNextPageParam: (lastPage) => (lastPage.hasMore ? lastPage.page + 1 : undefined),
    staleTime: 1000 * 60,
  });

  const articles: NormalizedArticle[] = q.data?.pages.flatMap((p) => p.articles) ?? [];

  return {
    results: articles,
    isLoading: q.isLoading && trimmed.length > 1,
    isFetchingNextPage: q.isFetchingNextPage,
    error: q.error as Error | null,
    fetchNextPage: q.fetchNextPage,
    hasNextPage: q.hasNextPage,
    hasQuery: trimmed.length > 1,
  };
};
