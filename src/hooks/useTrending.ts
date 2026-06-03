import { useQuery } from '@tanstack/react-query';
import { newsRepository } from '../api/newsRepository';
import { NormalizedArticle } from '../api/types';
import { config } from '../api/config';
import { queryKeys } from './queryKeys';

/** Breaking/trending items for the hero carousel. */
export const useTrending = (country?: string) => {
  const resolvedCountry = country ?? config.defaultCountry;
  const query = useQuery<NormalizedArticle[]>({
    queryKey: queryKeys.trending(resolvedCountry),
    queryFn: () => newsRepository.getTrending(resolvedCountry),
    staleTime: 1000 * 60 * 2,
  });

  return {
    trending: query.data ?? [],
    isLoading: query.isLoading,
    error: query.error as Error | null,
    refetch: query.refetch,
  };
};
