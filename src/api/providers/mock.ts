import { FeedParams, FeedResult, NewsProvider, NormalizedArticle } from '../types';
import { hashString } from '../../utils/hash';
import { CATEGORIES } from '../../constants/categories';

/**
 * Zero-config provider so the app runs with NO API key. Generates deterministic
 * placeholder articles. Implements the exact same NewsProvider contract as the
 * real source, proving the UI is fully decoupled from any live API.
 */
const HEADLINES = [
  'Markets rally as central banks signal a softer stance on rates',
  'Breakthrough battery tech promises week-long phone charge',
  'Underdogs stun champions in last-second cup final upset',
  'New climate accord sets ambitious 2030 emissions targets',
  'Quantum chip startup raises record Series B funding round',
  'Streaming wars heat up with surprise studio mega-merger',
  'Researchers map protein linked to faster cell repair',
  'City unveils car-free downtown plan to cut congestion',
  'AI tutor pilot shows measurable gains in early reading',
  'Coastal towns brace as record tides reshape the shoreline',
  'Indie film sweeps festival with a shoestring budget',
  'Health agency updates guidance on daily screen time',
];

const TOPICS = ['Wire', 'Daily', 'Tribune', 'Post', 'Chronicle', 'Herald'];

const makeArticle = (i: number, category: string | null): NormalizedArticle => {
  const title = HEADLINES[i % HEADLINES.length]!;
  const url = `https://example.com/mock/${category ?? 'general'}/${i}`;
  return {
    id: hashString(url),
    title,
    description:
      'This is sample content served by the offline mock provider so you can explore the UI without an API key. Add a GNews key to see live news.',
    content:
      'Full mock body paragraph one.\n\nThe mock provider implements the same NewsProvider interface as GNews, so every screen, hook, and component behaves identically against real data. Swap the active provider in src/api/config.ts to go live.\n\nParagraph three wraps up this placeholder article.',
    imageUrl: `https://picsum.photos/seed/${hashString(url)}/800/500`,
    url,
    sourceName: `Pulse ${TOPICS[i % TOPICS.length]}`,
    publishedAt: new Date(Date.now() - i * 36e5).toISOString(),
    category,
  };
};

const buildPage = (params: FeedParams): FeedResult => {
  const start = (params.page - 1) * params.pageSize;
  const articles = Array.from({ length: params.pageSize }, (_, k) =>
    makeArticle(start + k, params.category ?? null),
  );
  return {
    articles,
    page: params.page,
    totalAvailable: 60,
    hasMore: start + params.pageSize < 60, // 6 pages of mock data
  };
};

const delay = <T,>(value: T, ms = 600): Promise<T> =>
  new Promise((res) => setTimeout(() => res(value), ms));

export class MockProvider implements NewsProvider {
  readonly id = 'mock';

  async getFeed(params: FeedParams): Promise<FeedResult> {
    return delay(buildPage(params));
  }

  async getTrending(): Promise<NormalizedArticle[]> {
    const cats = CATEGORIES.slice(0, 6);
    return delay(cats.map((c, i) => makeArticle(i, c.id)));
  }

  async search(params: FeedParams): Promise<FeedResult> {
    const page = buildPage(params);
    const q = (params.query ?? '').trim();
    if (q) {
      page.articles = page.articles.map((a, i) => ({
        ...a,
        title: `${q[0]?.toUpperCase()}${q.slice(1)}: ${HEADLINES[i % HEADLINES.length]}`,
      }));
    }
    return delay(page);
  }
}
