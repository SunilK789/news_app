import { useInfiniteQuery } from '@tanstack/react-query';
import { newsRepository } from '../api/newsRepository';
import { FeedResult, NormalizedArticle } from '../api/types';
import { config } from '../api/config';
import { queryKeys } from './queryKeys';

interface UseNewsFeedArgs {
  category?: string;
  country?: string;
  pageSize?: number;
}

/**
 * Personalized, paginated feed. Powers pull-to-refresh + infinite scroll.
 * UI imports this hook only — it has no idea which API is behind it.
 */
export const useNewsFeed = ({ category, country, pageSize }: UseNewsFeedArgs) => {
  const resolvedCountry = country ?? config.defaultCountry;
  const size = pageSize ?? config.defaultPageSize;

  const query = useInfiniteQuery<FeedResult>({
    queryKey: queryKeys.feed(category, resolvedCountry),
    initialPageParam: 1,
    queryFn: ({ pageParam }) =>
      newsRepository.getFeed({
        category,
        country: resolvedCountry,
        page: pageParam as number,
        pageSize: size,
      }),
    getNextPageParam: (lastPage) => (lastPage.hasMore ? lastPage.page + 1 : undefined),
    staleTime: 1000 * 60 * 3, // 3 min — news doesn't change every second
  });

  // Flatten pages into one list for the FlatList.
  const articles: NormalizedArticle[] =
    query.data?.pages.flatMap((p) => p.articles) ?? [];

  return {
    articles,
    isLoading: query.isLoading,
    isRefreshing: query.isRefetching && !query.isFetchingNextPage,
    isFetchingNextPage: query.isFetchingNextPage,
    error: query.error as Error | null,
    refetch: query.refetch,
    fetchNextPage: query.fetchNextPage,
    hasNextPage: query.hasNextPage,
  };
};
