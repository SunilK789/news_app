import { getNewsProvider } from './providers';
import { FeedParams, FeedResult, NormalizedArticle } from './types';

/**
 * Repository facade. Hooks and the rest of the app talk to THIS, never to a
 * concrete provider. This indirection is the seam that makes the data source
 * fully swappable.
 */
export const newsRepository = {
  getFeed(params: FeedParams): Promise<FeedResult> {
    return getNewsProvider().getFeed(params);
  },
  getTrending(country?: string): Promise<NormalizedArticle[]> {
    return getNewsProvider().getTrending({ country });
  },
  search(params: FeedParams): Promise<FeedResult> {
    return getNewsProvider().search(params);
  },
};

export type NewsRepository = typeof newsRepository;
