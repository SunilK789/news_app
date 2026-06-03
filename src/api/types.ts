/**
 * The app's INTERNAL, provider-agnostic data contract.
 *
 * UI components and hooks ONLY ever consume `NormalizedArticle`.
 * Each provider returns its own raw shape; a provider-specific adapter maps
 * that raw shape into `NormalizedArticle`. This is what makes the
 * "paid switch" possible: swap the provider + adapter, UI stays untouched.
 */
export interface NormalizedArticle {
  /** Stable unique id (we hash the source URL when the API has no id). */
  id: string;
  title: string;
  description: string | null;
  /** Full article body when the provider supplies it; else null -> WebView fallback. */
  content: string | null;
  imageUrl: string | null;
  url: string;
  sourceName: string;
  /** ISO 8601 string. */
  publishedAt: string;
  /** Internal category id (see constants/categories.ts), if known. */
  category: string | null;
}

export interface FeedParams {
  /** Internal category id; provider adapter maps to its own taxonomy. */
  category?: string;
  /** ISO country code for region filtering. */
  country?: string;
  /** Free-text search. */
  query?: string;
  page: number;
  pageSize: number;
}

export interface FeedResult {
  articles: NormalizedArticle[];
  page: number;
  /** Whether another page is available (drives infinite scroll). */
  hasMore: boolean;
  totalAvailable?: number;
}

/**
 * Every news source implements this interface. Adding a premium enterprise
 * provider = create a new class implementing NewsProvider + register it.
 */
export interface NewsProvider {
  readonly id: string;
  /** Curated/personalized feed (top-headlines style). */
  getFeed(params: FeedParams): Promise<FeedResult>;
  /** Breaking/trending items for the hero carousel. */
  getTrending(params: Pick<FeedParams, 'country'>): Promise<NormalizedArticle[]>;
  /** Full-text search across all sources. */
  search(params: FeedParams): Promise<FeedResult>;
}
