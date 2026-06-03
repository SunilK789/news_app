import { AxiosInstance } from 'axios';
import { createHttpClient } from '../axiosClient';
import { getProviderConfig } from '../config';
import { FeedParams, FeedResult, NewsProvider, NormalizedArticle } from '../types';
import { hashString } from '../../utils/hash';

/* ------------------------------------------------------------------ */
/*  Raw GNews response shapes (what the wire actually returns)         */
/* ------------------------------------------------------------------ */
interface GNewsRawArticle {
  title: string;
  description: string | null;
  content: string | null;
  url: string;
  image: string | null;
  publishedAt: string;
  source: { name: string; url: string };
}
interface GNewsRawResponse {
  totalArticles: number;
  articles: GNewsRawArticle[];
}

/* ------------------------------------------------------------------ */
/*  THE ADAPTER — the only place that knows GNews' field names.        */
/*  Swap providers => write a new adapter like this. UI never changes. */
/* ------------------------------------------------------------------ */
const adaptArticle = (
  raw: GNewsRawArticle,
  category: string | null,
): NormalizedArticle => ({
  id: hashString(raw.url),
  title: raw.title,
  description: raw.description,
  // GNews truncates `content` with "... [chars]"; treat truncated bodies as
  // "not fully parsable" so the detail screen offers the WebView fallback.
  content: raw.content && !/\.\.\.\s*\[\d+\s+chars\]$/.test(raw.content) ? raw.content : null,
  imageUrl: raw.image,
  url: raw.url,
  sourceName: raw.source?.name ?? 'Unknown',
  publishedAt: raw.publishedAt,
  category,
});

const adaptResponse = (
  data: GNewsRawResponse,
  params: FeedParams,
): FeedResult => {
  const articles = (data.articles ?? []).map((a) =>
    adaptArticle(a, params.category ?? null),
  );
  const fetchedSoFar = params.page * params.pageSize;
  return {
    articles,
    page: params.page,
    totalAvailable: data.totalArticles,
    hasMore: fetchedSoFar < (data.totalArticles ?? 0) && articles.length === params.pageSize,
  };
};

/* ------------------------------------------------------------------ */
/*  Map internal category ids -> GNews "topic" taxonomy.              */
/* ------------------------------------------------------------------ */
const TOPIC_MAP: Record<string, string> = {
  general: 'breaking-news',
  world: 'world',
  nation: 'nation',
  business: 'business',
  technology: 'technology',
  entertainment: 'entertainment',
  sports: 'sports',
  science: 'science',
  health: 'health',
};

export class GNewsProvider implements NewsProvider {
  readonly id = 'gnews';
  private http: AxiosInstance;

  constructor() {
    const cfg = getProviderConfig('gnews');
    this.http = createHttpClient(cfg.baseURL, cfg.apiKey);
  }

  async getFeed(params: FeedParams): Promise<FeedResult> {
    const topic = params.category ? TOPIC_MAP[params.category] : undefined;
    const { data } = await this.http.get<GNewsRawResponse>('/top-headlines', {
      params: {
        topic: topic ?? 'breaking-news',
        country: params.country,
        lang: 'en',
        page: params.page,
        max: params.pageSize,
      },
    });
    return adaptResponse(data, params);
  }

  async getTrending(params: Pick<FeedParams, 'country'>): Promise<NormalizedArticle[]> {
    const { data } = await this.http.get<GNewsRawResponse>('/top-headlines', {
      params: {
        topic: 'breaking-news',
        country: params.country,
        lang: 'en',
        page: 1,
        max: 6,
      },
    });
    return (data.articles ?? []).map((a) => adaptArticle(a, 'general'));
  }

  async search(params: FeedParams): Promise<FeedResult> {
    const { data } = await this.http.get<GNewsRawResponse>('/search', {
      params: {
        q: params.query,
        country: params.country,
        lang: 'en',
        page: params.page,
        max: params.pageSize,
        sortby: 'publishedAt',
      },
    });
    return adaptResponse(data, params);
  }
}
