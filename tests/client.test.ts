import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import {
  AdanosClient,
  StockSentimentClient,
  ApiError,
  StockSentimentError,
} from '../src/index.js';

const BASE_URL = 'https://api.adanos.org';
const API_KEY = 'adanos_test_api_key';

// ── Mock data ───────────────────────────────────────────────────────

const TRENDING_STOCK = {
  ticker: 'TSLA', buzz_score: 85.0, trend: 'rising',
  mentions: 120, unique_posts: 80, subreddit_count: 5,
  sentiment_score: 0.6, bullish_pct: 65, bearish_pct: 15,
  total_upvotes: 5000,
};

const STOCK_SENTIMENT = {
  ticker: 'TSLA', found: true, mentions: 342,
  top_subreddits: [{ subreddit: 'stocks', mentions: 8, count: 8, sentiment_score: null, buzz_score: 12 }],
  daily_trend: [{
    date: '2026-03-05', mentions: 52, sentiment_score: 0.31, buzz_score: 42.8,
    bullish_pct: 62, bearish_pct: 18,
  }],
};

const SEARCH_RESPONSE = {
  query: 'Tesla', count: 1, period_days: 7,
  results: [{
    ticker: 'TSLA',
    name: 'Tesla Inc',
    summary: {
      mentions: 342,
      buzz_score: 87.5,
      trend: 'rising',
      sentiment_score: 0.23,
      bullish_pct: 45,
      bearish_pct: 18,
      unique_posts: 45,
      subreddit_count: 8,
      total_upvotes: 15234,
    },
  }],
};

const POLYMARKET_SEARCH_RESPONSE = {
  query: 'AAPL', count: 1, period_days: 7,
  results: [{
    ticker: 'AAPL',
    name: 'Apple Inc.',
    type: 'Stock',
    exchange: 'NASDAQ',
    sector: 'Technology',
    country: 'United States',
    aliases: ['Apple'],
    summary: {
      buzz_score: 71.4,
      trend: 'rising',
      trade_count: 12,
      market_count: 4,
      current_market_count: 2,
      unique_traders: 6,
      sentiment_score: 0.18,
      bullish_pct: 67,
      bearish_pct: 33,
      total_liquidity: 94750.0,
    },
  }],
};

const COMPARE_RESPONSE = {
  period_days: 7,
  stocks: [{
    ticker: 'TSLA',
    company_name: 'Tesla Inc.',
    buzz_score: 87.5,
    trend: 'rising',
    mentions: 342,
    unique_posts: 45,
    subreddit_count: 8,
    sentiment_score: 0.23,
    bullish_pct: 45,
    bearish_pct: 18,
    total_upvotes: 15234,
    trend_history: [45.2, 52.1, 48.7, 67.3, 72.1, 78.4, 87.5],
  }],
};

const REDDIT_MARKET_SENTIMENT = {
  buzz_score: 57.4,
  trend: 'stable',
  mentions: 3992,
  unique_posts: 418,
  subreddit_count: 21,
  total_upvotes: 15234,
  active_tickers: 1000,
  sentiment_score: 0.045,
  positive_count: 1440,
  negative_count: 998,
  neutral_count: 1554,
  bullish_pct: 36,
  bearish_pct: 25,
  trend_history: [49.8, 52.1, 50.7, 55.6, 58.3, 60.2, 57.4],
  drivers: [{ ticker: 'SPY', mentions: 129, buzz_score: 74.1, sentiment_score: 0.009 }],
};

const EXPLAIN_RESPONSE = {
  ticker: 'TSLA', explanation: 'Tesla is trending due to...',
  cached: false, generated_at: '2026-02-16T10:00:00Z',
  model: 'llama3.1:8b',
};

const X_TRENDING_STOCK = {
  ticker: 'NVDA', buzz_score: 90.0, trend: 'rising', mentions: 200,
};

const X_STOCK_DETAIL = {
  ticker: 'NVDA',
  found: true,
  mentions: 156,
  daily_trend: [{ date: '2026-03-05', mentions: 21, sentiment_score: 0.27, buzz_score: 56.1 }],
  top_authors: [{ author: 'marketwatcher', mentions: 24, sentiment_score: 0.41, buzz_score: 61.8, count: 24 }],
};

const TRENDING_SECTOR = {
  sector: 'Technology', buzz_score: 75.0, trend: 'rising',
  mentions: 500, unique_tickers: 20, subreddit_count: 8,
  sentiment_score: 0.5, bullish_pct: 60, bearish_pct: 20,
  total_upvotes: 15000, top_tickers: ['TSLA', 'AAPL', 'NVDA'],
};

const TRENDING_COUNTRY = {
  country: 'United States', buzz_score: 80.0, trend: 'stable',
  mentions: 800, unique_tickers: 30, subreddit_count: 10,
  sentiment_score: 0.4, bullish_pct: 55, bearish_pct: 25,
  total_upvotes: 20000, top_tickers: ['TSLA', 'AAPL'],
};

const NEWS_TRENDING_STOCK = {
  ticker: 'NVDA', buzz_score: 79.2, trend: 'rising',
  mentions: 309, source_count: 25,
  sentiment_score: 0.44, bullish_pct: 81, bearish_pct: 8,
  trend_history: [58.2, 62.1, 79.2],
};

const NEWS_STOCK_SENTIMENT = {
  ticker: 'NVDA',
  found: true,
  buzz_score: 79.2,
  mentions: 309,
  source_count: 25,
  daily_trend: [{ date: '2026-03-05', mentions: 41, sentiment_score: 0.58, buzz_score: 62.4 }],
  top_sources: [{ source: 'reuters', mentions: 22, count: 22, sentiment_score: 0.21, buzz_score: null }],
  top_mentions: [{
    text_snippet: 'NVIDIA beats earnings estimates.',
    sentiment_score: 0.72,
    sentiment_label: 'positive',
    source: 'reuters',
    created_utc: '2026-03-05T12:00:00+00:00',
  }],
};

const NEWS_COMPARE_RESPONSE = {
  period_days: 7,
  stocks: [{
    ticker: 'NVDA',
    company_name: 'NVIDIA Corporation',
    buzz_score: 79.2,
    trend: 'rising',
    mentions: 309,
    source_count: 25,
    sentiment_score: 0.44,
    bullish_pct: 81,
    bearish_pct: 8,
    trend_history: [58.2, 62.1, 79.2],
  }],
};

const NEWS_MARKET_SENTIMENT = {
  buzz_score: 53.8,
  trend: 'stable',
  mentions: 1298,
  unique_articles: 911,
  source_count: 44,
  active_tickers: 233,
  sentiment_score: 0.064,
  positive_count: 512,
  negative_count: 308,
  neutral_count: 478,
  bullish_pct: 39,
  bearish_pct: 24,
  trend_history: [49.1, 50.4, 48.7, 52.2, 55.1, 54.3, 53.8],
  drivers: [{ ticker: 'AAPL', mentions: 87, buzz_score: 69.7, sentiment_score: 0.22 }],
};

const NEWS_TRENDING_SECTOR = {
  sector: 'Technology',
  buzz_score: 63.5,
  trend: 'rising',
  mentions: 180,
  unique_tickers: 14,
  source_count: 9,
  sentiment_score: 0.28,
  bullish_pct: 62,
  bearish_pct: 14,
  top_tickers: ['NVDA', 'AAPL', 'MSFT'],
};

const NEWS_TRENDING_COUNTRY = {
  country: 'United States',
  buzz_score: 68.1,
  trend: 'stable',
  mentions: 260,
  unique_tickers: 21,
  source_count: 11,
  sentiment_score: 0.22,
  bullish_pct: 58,
  bearish_pct: 16,
  top_tickers: ['NVDA', 'AMZN', 'TSLA'],
};

const NEWS_STATS = {
  total_mentions: 1855,
  unique_tickers: 766,
  mentions_today: 91,
  unique_tickers_today: 34,
  supported_tickers: 11800,
};

const NEWS_HEALTH = {
  status: 'healthy',
  service: 'news-stocks',
  version: '1.20.0',
  total_mentions: 1855,
  tickers_tracked: 766,
};

const POLYMARKET_TRENDING_STOCK = {
  ticker: 'AAPL',
  buzz_score: 71.4,
  trend: 'rising',
  trade_count: 8,
  market_count: 4,
  current_market_count: 2,
  unique_traders: 6,
  bullish_pct: 67,
  bearish_pct: 33,
  total_liquidity: 94750.0,
};

const POLYMARKET_STOCK_DETAIL = {
  ticker: 'AAPL',
  found: true,
  current_market_count: 2,
  daily_trend: [{
    date: '2026-03-05', trade_count: 5, sentiment_score: 0.22, buzz_score: 64.1,
    bullish_pct: 64, bearish_pct: 21,
  }],
  top_mentions: [{
    condition_id: '0xabc',
    question: 'Will AAPL close above $220 this week?',
    market_type: 'close_above',
    buzz_score: 77.2,
    liquidity: 7905.52,
    volume_24h: 2408.43,
    active: true,
    market_status: 'tradable',
  }],
  pulse: {
    mood: 'mixed',
    confidence: 60,
    thin_data: false,
    why: ['opposing_market_signals'],
    warnings: ['high_average_spread'],
    evidence: { directional_coverage: 1, snapshot_at: '2026-06-24T06:25:53Z' },
  },
};

const POLYMARKET_COMPARE_RESPONSE = {
  period_days: 7,
  stocks: [{
    ticker: 'AAPL',
    buzz_score: 71.4,
    trend: 'rising',
    trade_count: 8,
    market_count: 4,
    current_market_count: 2,
    unique_traders: 6,
    sentiment_score: 0.18,
    bullish_pct: 67,
    bearish_pct: 33,
    total_liquidity: 94750.0,
    trend_history: [48.2, 51.0, 55.3, 61.1, 65.8, 69.2, 71.4],
  }],
};

const X_MARKET_SENTIMENT = {
  buzz_score: 56.2,
  trend: 'rising',
  mentions: 2847,
  unique_tweets: 913,
  unique_authors: 604,
  total_upvotes: 28471,
  active_tickers: 442,
  sentiment_score: 0.081,
  positive_count: 1198,
  negative_count: 741,
  neutral_count: 908,
  bullish_pct: 42,
  bearish_pct: 26,
  trend_history: [48.9, 50.7, 52.6, 54.4, 57.1, 58.3, 56.2],
  drivers: [{ ticker: 'TSLA', mentions: 156, buzz_score: 72.5, sentiment_score: 0.35 }],
};

const X_COMPARE_RESPONSE = {
  period_days: 7,
  stocks: [{
    ticker: 'NVDA',
    company_name: 'NVIDIA Corporation',
    buzz_score: 72.5,
    trend: 'rising',
    mentions: 156,
    unique_tweets: 42,
    sentiment_score: 0.35,
    bullish_pct: 45,
    bearish_pct: 12,
    total_upvotes: 2847,
    trend_history: [49.1, 54.2, 72.5],
  }],
};

const POLYMARKET_MARKET_SENTIMENT = {
  buzz_score: 58.4,
  trend: 'rising',
  trade_count: 512,
  market_count: 93,
  current_market_count: 64,
  unique_traders: 281,
  total_liquidity: 245000.0,
  active_tickers: 31,
  sentiment_score: 0.11,
  positive_count: 41,
  negative_count: 29,
  neutral_count: 23,
  bullish_pct: 44,
  bearish_pct: 31,
  trend_history: [52.1, 54.0, 56.8, 59.2, 61.0, 60.1, 58.4],
  drivers: [{ ticker: 'AAPL', trade_count: 52, buzz_score: 68.9, sentiment_score: 0.28 }],
};

const POLYMARKET_STATS = {
  total_trades: 512,
  total_markets: 93,
  unique_tickers: 31,
  open_markets_current: 47,
  open_tickers_current: 19,
  traded_markets_today: 11,
  traded_tickers_today: 5,
  trades_today: 14,
  supported_tickers: 11800,
};

const SENTIMENT_ANALYZE_RESPONSE = {
  text: 'TSLA looks like a short squeeze setup',
  sentiment_score: 0.78,
  sentiment_label: 'positive',
  components: {
    engine_version: '5.4',
    vader_compound: 0.34,
    roberta_score: 0.61,
    emoji_score: 0,
    phrase_adjustment: 0.21,
    phrase_matches: [{ phrase: 'short squeeze', score: 3.5 }],
    contextual_finance_matches: [],
  },
};

const CRYPTO_MARKET_SENTIMENT = {
  buzz_score: 61.2,
  trend: 'stable',
  mentions: 812,
  unique_posts: 210,
  subreddit_count: 8,
  total_upvotes: 9021,
  active_symbols: 54,
  active_tickers: 54,
  sentiment_score: 0.12,
  positive_count: 312,
  negative_count: 180,
  neutral_count: 320,
  bullish_pct: 38,
  bearish_pct: 22,
  trend_history: [55.4, 58.1, 61.2],
  drivers: [{ symbol: 'BTC', mentions: 91, buzz_score: 73.2, sentiment_score: 0.18 }],
};

const ROOT_HEALTH = {
  status: 'healthy',
  service: 'adanos-api',
  version: '1.34.0',
  summary: { total: 5, healthy: 5, unhealthy: 0, unhealthy_services: [] },
  services: { reddit: { status: 'healthy' } },
};

// ── Helpers ─────────────────────────────────────────────────────────

let fetchMock: ReturnType<typeof vi.fn>;
let lastRequest: { url: string; init: RequestInit } | null;
const originalFetch = globalThis.fetch;

function mockFetch(status: number, body: unknown) {
  fetchMock = vi.fn().mockImplementation(async (url: string, init: RequestInit) => {
    lastRequest = { url, init };
    return {
      ok: status >= 200 && status < 300,
      status,
      statusText: status === 200 ? 'OK' : 'Error',
      json: async () => body,
    };
  });
  globalThis.fetch = fetchMock;
}

function requestUrl(): URL {
  return new URL(lastRequest!.url);
}

function requestParams(): Record<string, string> {
  return Object.fromEntries(requestUrl().searchParams);
}

function requestHeaders(): Record<string, string> {
  return lastRequest!.init.headers as Record<string, string>;
}

function client(): AdanosClient {
  return new AdanosClient({ apiKey: API_KEY, baseUrl: BASE_URL });
}

beforeEach(() => {
  lastRequest = null;
});

afterEach(() => {
  globalThis.fetch = originalFetch;
  vi.restoreAllMocks();
});

// ── Auth ────────────────────────────────────────────────────────────

describe('Auth', () => {
  it('sends X-API-Key header', async () => {
    mockFetch(200, []);
    await client().reddit.trending();
    expect(requestHeaders()['X-API-Key']).toBe(API_KEY);
  });

  it('uses custom base URL', async () => {
    mockFetch(200, []);
    const c = new AdanosClient({ apiKey: API_KEY, baseUrl: 'https://custom.example.com' });
    await c.reddit.trending();
    expect(requestUrl().origin).toBe('https://custom.example.com');
  });

  it('strips trailing slash from base URL', async () => {
    mockFetch(200, []);
    const c = new AdanosClient({ apiKey: API_KEY, baseUrl: 'https://example.com/' });
    await c.reddit.trending();
    expect(requestUrl().pathname).toBe('/reddit/stocks/v1/trending');
  });

  it('sends Accept: application/json header', async () => {
    mockFetch(200, []);
    await client().reddit.trending();
    expect(requestHeaders()['Accept']).toBe('application/json');
  });

  it('uses default base URL when not specified', async () => {
    mockFetch(200, []);
    const c = new AdanosClient({ apiKey: API_KEY });
    await c.reddit.trending();
    expect(requestUrl().origin).toBe('https://api.adanos.com');
  });

  it('preserves an explicit .org base URL', async () => {
    mockFetch(200, []);
    await client().reddit.trending();
    expect(requestUrl().origin).toBe('https://api.adanos.org');
  });

  it('keeps StockSentimentClient as an alias', () => {
    expect(StockSentimentClient).toBe(AdanosClient);
  });

  it('fetches aggregate API health', async () => {
    mockFetch(200, ROOT_HEALTH);
    const result = await client().health();
    expect(requestUrl().pathname).toBe('/health');
    expect(result.summary.total).toBe(5);
  });
});

// ── Reddit trending ─────────────────────────────────────────────────

describe('Reddit trending', () => {
  it('returns trending stocks with default params', async () => {
    mockFetch(200, [TRENDING_STOCK]);
    const result = await client().reddit.trending();
    expect(result).toHaveLength(1);
    expect(result[0].ticker).toBe('TSLA');
    expect(result[0].buzz_score).toBe(85.0);
  });

  it('passes custom params', async () => {
    mockFetch(200, []);
    await client().reddit.trending({ days: 7, limit: 5, offset: 10, type: 'etf' });
    const params = requestParams();
    expect(params.days).toBe('7');
    expect(params.limit).toBe('5');
    expect(params.offset).toBe('10');
    expect(params.type).toBe('etf');
  });

  it('omits undefined params from query string', async () => {
    mockFetch(200, []);
    await client().reddit.trending({ days: 3 });
    const params = requestParams();
    expect(params.days).toBe('3');
    expect(params.limit).toBeUndefined();
    expect(params.offset).toBeUndefined();
    expect(params.type).toBeUndefined();
  });

  it('returns empty array', async () => {
    mockFetch(200, []);
    const result = await client().reddit.trending();
    expect(result).toEqual([]);
  });
});

describe('Reddit subreddit history', () => {
  it('passes the UTC date bounds, filter and pagination and preserves null sentiment', async () => {
    const row = {
      date: '2026-12-05', subreddit: 'stocks', ticker: 'AAPL', mentions: 2,
      explicit_mentions: 1, inherited_mentions: 1, unique_posts: 1,
      sentiment_score: null, bullish_pct: null, bearish_pct: null, total_upvotes: 4,
    };
    mockFetch(200, [row]);
    expect(await client().reddit.trendingSubredditTickers({
      from: '2026-12-05', to: '2026-12-05', subreddits: 'r/stocks,investing', limit: 1, offset: 0,
    })).toEqual([row]);
    expect(requestUrl().pathname).toBe('/reddit/stocks/v1/trending/subreddits/tickers');
    expect(requestParams()).toEqual({
      from: '2026-12-05', to: '2026-12-05', subreddits: 'r/stocks,investing', limit: '1', offset: '0',
    });
  });

  it('returns an empty crypto page without adding query parameters', async () => {
    mockFetch(200, []);
    expect(await client().crypto.trendingSubredditTokens()).toEqual([]);
    expect(requestUrl().pathname).toBe('/reddit/crypto/v1/trending/subreddits/tokens');
    expect(requestParams()).toEqual({});
  });
});

// ── Reddit stock ────────────────────────────────────────────────────

describe('Reddit stock', () => {
  it('returns stock sentiment', async () => {
    mockFetch(200, STOCK_SENTIMENT);
    const result = await client().reddit.stock('TSLA');
    expect(result.ticker).toBe('TSLA');
    expect(result.found).toBe(true);
    expect(result.mentions).toBe(342);
    expect('total_mentions' in result).toBe(false);
    expect(result.daily_trend?.[0].sentiment_score).toBe(0.31);
    expect(result.top_subreddits?.[0].mentions).toBe(8);
    expect(result.top_subreddits?.[0].sentiment_score).toBeNull();
    expect(result.top_subreddits?.[0].buzz_score).toBe(12);
    expect('sentiment' in (result.daily_trend?.[0] ?? {})).toBe(false);
    expect(requestUrl().pathname).toBe('/reddit/stocks/v1/stock/TSLA');
  });

  it('passes days param', async () => {
    mockFetch(200, { ...STOCK_SENTIMENT, ticker: 'AAPL' });
    await client().reddit.stock('AAPL', { days: 14 });
    expect(requestParams().days).toBe('14');
  });

  it('serializes explicit from/to period params', async () => {
    mockFetch(200, STOCK_SENTIMENT);
    await client().reddit.stock('TSLA', { from: '2026-05-01', to: '2026-05-07' });
    expect(requestParams().from).toBe('2026-05-01');
    expect(requestParams().to).toBe('2026-05-07');
    expect(requestParams().days).toBeUndefined();
  });

  it('encodes ticker in URL path', async () => {
    mockFetch(200, { ticker: 'BRK.B', found: true });
    await client().reddit.stock('BRK.B');
    expect(requestUrl().pathname).toBe('/reddit/stocks/v1/stock/BRK.B');
  });
});

describe('Period params', () => {
  it('serializes from/to across platform methods', async () => {
    const period = { from: '2026-05-01', to: '2026-05-07' };

    mockFetch(200, []);
    await client().news.trending(period);
    expect(requestParams().from).toBe('2026-05-01');
    expect(requestParams().to).toBe('2026-05-07');

    mockFetch(200, []);
    await client().x.trendingSectors(period);
    expect(requestParams().from).toBe('2026-05-01');
    expect(requestParams().to).toBe('2026-05-07');

    mockFetch(200, POLYMARKET_MARKET_SENTIMENT);
    await client().polymarket.marketSentiment(period);
    expect(requestParams().from).toBe('2026-05-01');
    expect(requestParams().to).toBe('2026-05-07');

    mockFetch(200, []);
    await client().crypto.trending(period);
    expect(requestParams().from).toBe('2026-05-01');
    expect(requestParams().to).toBe('2026-05-07');
  });

  it('keeps legacy days serialization for raw mentions', async () => {
    mockFetch(200, { ticker: 'NVDA', period_days: 7, count: 0, results: [] });
    await client().x.mentions('NVDA', { days: 7, limit: 5 });
    expect(requestParams().days).toBe('7');
    expect(requestParams().from).toBeUndefined();
    expect(requestParams().to).toBeUndefined();
  });
});

// ── Reddit explain ──────────────────────────────────────────────────

describe('Reddit explain', () => {
  it('returns explanation', async () => {
    mockFetch(200, EXPLAIN_RESPONSE);
    const result = await client().reddit.explain('TSLA');
    expect(result.explanation).toBe('Tesla is trending due to...');
    expect(requestUrl().pathname).toBe('/reddit/stocks/v1/stock/TSLA/explain');
  });
});

// ── Reddit search ───────────────────────────────────────────────────

describe('Reddit search', () => {
  it('searches and passes query params', async () => {
    mockFetch(200, SEARCH_RESPONSE);
    const result = await client().reddit.search('Tesla', { limit: 5 });
    expect(requestParams().q).toBe('Tesla');
    expect(requestParams().days).toBeUndefined();
    expect(requestParams().limit).toBe('5');
    expect(result.count).toBe(1);
    expect(result.period_days).toBe(7);
    expect(result.results[0].ticker).toBe('TSLA');
    expect(result.results[0].summary.mentions).toBe(342);
  });
});

// ── Reddit compare ──────────────────────────────────────────────────

describe('Reddit compare', () => {
  it('joins tickers with comma', async () => {
    mockFetch(200, COMPARE_RESPONSE);
    const result = await client().reddit.compare(['TSLA', 'AAPL'], { days: 7 });
    expect(requestParams().tickers).toBe('TSLA,AAPL');
    expect(requestParams().days).toBe('7');
    expect(result.stocks[0].total_upvotes).toBe(15234);
    expect(result.stocks[0].trend_history.at(-1)).toBe(87.5);
    expect('sentiment' in result.stocks[0]).toBe(false);
    expect('upvotes' in result.stocks[0]).toBe(false);
  });
});

describe('Reddit market sentiment', () => {
  it('returns service-level market sentiment', async () => {
    mockFetch(200, REDDIT_MARKET_SENTIMENT);
    const result = await client().reddit.marketSentiment({ days: 7 });
    expect(requestUrl().pathname).toBe('/reddit/stocks/v1/market-sentiment');
    expect(requestParams().days).toBe('7');
    expect(result.drivers[0].ticker).toBe('SPY');
  });
});

describe('Reddit raw mentions', () => {
  it('fetches raw mentions and forwards inherited context flag', async () => {
    mockFetch(200, {
      ticker: 'TSLA',
      period_days: 7,
      count: 1,
      results: [{ text_snippet: 'TSLA looks strong', created_utc: '2026-03-20T18:42:10Z', upvotes: 8, is_inherited: false }],
    });
    const result = await client().reddit.mentions('TSLA', { days: 7, limit: 10, offset: 20, includeInherited: true });
    expect(requestUrl().pathname).toBe('/reddit/stocks/v1/stock/TSLA/mentions');
    expect(requestParams().days).toBe('7');
    expect(requestParams().limit).toBe('10');
    expect(requestParams().offset).toBe('20');
    expect(requestParams().include_inherited).toBe('true');
    expect(result.results[0].text_snippet).toBe('TSLA looks strong');
  });
});

// ── Reddit trending sectors ─────────────────────────────────────────

describe('Reddit trending sectors', () => {
  it('returns sectors', async () => {
    mockFetch(200, [TRENDING_SECTOR]);
    const result = await client().reddit.trendingSectors({ days: 7 });
    expect(result).toHaveLength(1);
    expect(result[0].sector).toBe('Technology');
  });

  it('passes params', async () => {
    mockFetch(200, []);
    await client().reddit.trendingSectors({ days: 3, limit: 5, offset: 2 });
    const params = requestParams();
    expect(params.days).toBe('3');
    expect(params.limit).toBe('5');
    expect(params.offset).toBe('2');
  });
});

// ── Reddit trending countries ───────────────────────────────────────

describe('Reddit trending countries', () => {
  it('returns countries', async () => {
    mockFetch(200, [TRENDING_COUNTRY]);
    const result = await client().reddit.trendingCountries();
    expect(result[0].country).toBe('United States');
  });
});

// ── News endpoints ──────────────────────────────────────────────────

describe('News trending', () => {
  it('returns trending stocks with source_count', async () => {
    mockFetch(200, [NEWS_TRENDING_STOCK]);
    const result = await client().news.trending({ days: 7, source: 'reuters' });
    expect(result).toHaveLength(1);
    expect(result[0].source_count).toBe(25);
    expect(requestParams().source).toBe('reuters');
    expect(requestUrl().pathname).toBe('/news/stocks/v1/trending');
  });
});

describe('News stock', () => {
  it('returns stock sentiment with top_sources and source-based mentions', async () => {
    mockFetch(200, NEWS_STOCK_SENTIMENT);
    const result = await client().news.stock('NVDA', { days: 7 });
    expect(result.found).toBe(true);
    expect(result.mentions).toBe(309);
    expect('total_mentions' in result).toBe(false);
    expect(result.source_count).toBe(25);
    expect(result.daily_trend?.[0].sentiment_score).toBe(0.58);
    expect('sentiment' in (result.daily_trend?.[0] ?? {})).toBe(false);
    expect(result.top_sources?.[0].source).toBe('reuters');
    expect(result.top_sources?.[0].mentions).toBe(22);
    expect(result.top_sources?.[0].sentiment_score).toBe(0.21);
    expect(result.top_sources?.[0].buzz_score).toBeNull();
    expect(result.top_mentions?.[0].source).toBe('reuters');
    expect(requestUrl().pathname).toBe('/news/stocks/v1/stock/NVDA');
    expect(requestParams().days).toBe('7');
    expect(requestParams().source).toBeUndefined();
  });
});

describe('News exchange ticker', () => {
  it('preserves exchange-qualified company tickers', async () => {
    mockFetch(200, { ticker: 'ABX.DE', found: true });
    const result = await client().news.stock('ABX.DE');
    expect(requestUrl().pathname).toBe('/news/stocks/v1/stock/ABX.DE');
    expect(result.ticker).toBe('ABX.DE');
  });
});

describe('News raw mentions', () => {
  it('fetches raw news mentions', async () => {
    mockFetch(200, {
      ticker: 'NVDA',
      period_days: 7,
      count: 1,
      results: [{ source: 'reuters', text_snippet: 'NVIDIA demand update' }],
    });
    const result = await client().news.mentions('NVDA', { days: 7, limit: 5, offset: 10 });
    expect(requestUrl().pathname).toBe('/news/stocks/v1/stock/NVDA/mentions');
    expect(requestParams().days).toBe('7');
    expect(requestParams().limit).toBe('5');
    expect(requestParams().offset).toBe('10');
    expect(result.results[0].source).toBe('reuters');
  });
});

describe('News compare', () => {
  it('returns news compare response with source_count', async () => {
    mockFetch(200, NEWS_COMPARE_RESPONSE);
    const result = await client().news.compare(['NVDA', 'AAPL'], { days: 7 });
    expect(result.stocks[0].source_count).toBe(25);
    expect(result.stocks[0].sentiment_score).toBe(0.44);
    expect(result.stocks[0].trend_history.at(-1)).toBe(79.2);
    expect('sentiment' in result.stocks[0]).toBe(false);
    expect(requestUrl().pathname).toBe('/news/stocks/v1/compare');
    expect(requestParams().tickers).toBe('NVDA,AAPL');
    expect(requestParams().days).toBe('7');
    expect(requestParams().source).toBeUndefined();
  });
});

describe('News explain/search', () => {
  it('does not send a source param for explain', async () => {
    mockFetch(200, EXPLAIN_RESPONSE);
    await client().news.explain('NVDA');
    expect(requestUrl().pathname).toBe('/news/stocks/v1/stock/NVDA/explain');
    expect(Object.keys(requestParams())).toHaveLength(0);
  });

  it('does not send a source param for search and forwards search options', async () => {
    mockFetch(200, {
      query: 'NVIDIA',
      count: 1,
      period_days: 7,
      results: [{
        ticker: 'NVDA',
        name: 'NVIDIA Corporation',
        summary: {
          mentions: 309,
          buzz_score: 79.2,
          trend: 'rising',
          sentiment_score: 0.44,
        },
      }],
    });
    const result = await client().news.search('NVIDIA', { limit: 10 });
    expect(requestUrl().pathname).toBe('/news/stocks/v1/search');
    expect(requestParams().q).toBe('NVIDIA');
    expect(requestParams().days).toBeUndefined();
    expect(requestParams().limit).toBe('10');
    expect(requestParams().source).toBeUndefined();
    expect(result.results[0].summary.mentions).toBe(309);
  });
});

describe('News trending sectors/countries', () => {
  it('returns sectors and forwards source filter', async () => {
    mockFetch(200, [NEWS_TRENDING_SECTOR]);
    const result = await client().news.trendingSectors({ days: 3, source: 'reuters' });
    expect(result).toHaveLength(1);
    expect(result[0].source_count).toBe(9);
    expect(requestUrl().pathname).toBe('/news/stocks/v1/trending/sectors');
    expect(requestParams().days).toBe('3');
    expect(requestParams().source).toBe('reuters');
  });

  it('returns countries and forwards source filter', async () => {
    mockFetch(200, [NEWS_TRENDING_COUNTRY]);
    const result = await client().news.trendingCountries({ source: 'reuters' });
    expect(result).toHaveLength(1);
    expect(result[0].country).toBe('United States');
    expect(requestUrl().pathname).toBe('/news/stocks/v1/trending/countries');
    expect(requestParams().source).toBe('reuters');
  });
});

describe('News stats/health', () => {
  it('does not send a source param for stats', async () => {
    mockFetch(200, NEWS_STATS);
    const result = await client().news.stats();
    expect(result.total_mentions).toBe(1855);
    expect(requestUrl().pathname).toBe('/news/stocks/v1/stats');
    expect(Object.keys(requestParams())).toHaveLength(0);
  });

  it('uses public news health endpoint', async () => {
    mockFetch(200, NEWS_HEALTH);
    const result = await client().news.health();
    expect(result.status).toBe('healthy');
    expect(requestUrl().pathname).toBe('/news/stocks/v1/health');
    expect(requestUrl().search).toBe('');
  });
});

describe('News market sentiment', () => {
  it('returns service-level market sentiment', async () => {
    mockFetch(200, NEWS_MARKET_SENTIMENT);
    const result = await client().news.marketSentiment({ days: 3 });
    expect(requestUrl().pathname).toBe('/news/stocks/v1/market-sentiment');
    expect(requestParams().days).toBe('3');
    expect(result.source_count).toBe(44);
  });
});

// ── X trending ──────────────────────────────────────────────────────

describe('X trending', () => {
  it('returns trending stocks', async () => {
    mockFetch(200, [X_TRENDING_STOCK]);
    const result = await client().x.trending();
    expect(result).toHaveLength(1);
    expect(result[0].ticker).toBe('NVDA');
    expect('is_validated' in result[0]).toBe(false);
  });

  it('passes type param', async () => {
    mockFetch(200, []);
    await client().x.trending({ type: 'stock' });
    expect(requestParams().type).toBe('stock');
  });

  it('uses correct URL prefix', async () => {
    mockFetch(200, []);
    await client().x.trending();
    expect(requestUrl().pathname).toBe('/x/stocks/v1/trending');
  });
});

// ── X stock ─────────────────────────────────────────────────────────

describe('X stock', () => {
  it('keeps the requested listing and reads the returned company key', async () => {
    mockFetch(200, { ticker: 'GOOGL', found: false });
    expect(await client().x.stock('GOOG')).toEqual({ ticker: 'GOOGL', found: false });
    expect(requestUrl().pathname).toBe('/x/stocks/v1/stock/GOOG');
  });

  it.each(['BRK.B', 'BRK-B'])('preserves the error for share class %s', async (ticker) => {
    mockFetch(422, { detail: [{ loc: ['path', 'ticker'], msg: 'Invalid ticker' }] });
    await expect(client().x.stock(ticker)).rejects.toMatchObject({ status: 422 });
    expect(requestUrl().pathname).toBe(`/x/stocks/v1/stock/${ticker}`);
  });

  it('returns stock detail', async () => {
    mockFetch(200, X_STOCK_DETAIL);
    const result = await client().x.stock('NVDA');
    expect(result.ticker).toBe('NVDA');
    expect(result.mentions).toBe(156);
    expect('total_mentions' in result).toBe(false);
    expect('is_validated' in result).toBe(false);
    expect(result.daily_trend?.[0].sentiment_score).toBe(0.27);
    expect(result.top_authors?.[0].author).toBe('marketwatcher');
    expect(result.top_authors?.[0].count).toBe(24);
    expect('sentiment' in (result.daily_trend?.[0] ?? {})).toBe(false);
    expect(requestUrl().pathname).toBe('/x/stocks/v1/stock/NVDA');
  });
});

describe('X raw mentions', () => {
  it('fetches raw tweet mentions', async () => {
    mockFetch(200, {
      ticker: 'NVDA',
      period_days: 7,
      count: 1,
      results: [{ tweet_id: '1', text_snippet: '$NVDA', likes: 9, retweets: 1, is_reply: false }],
    });
    const result = await client().x.mentions('NVDA', { days: 7, limit: 5, offset: 10 });
    expect(requestUrl().pathname).toBe('/x/stocks/v1/stock/NVDA/mentions');
    expect(requestParams().limit).toBe('5');
    expect(requestParams().offset).toBe('10');
    expect(result.results[0].tweet_id).toBe('1');
  });
});

// ── X explain ───────────────────────────────────────────────────────

describe('X explain', () => {
  it('returns explanation without query params', async () => {
    mockFetch(200, EXPLAIN_RESPONSE);
    const result = await client().x.explain('NVDA');
    expect(result.explanation).toBe(EXPLAIN_RESPONSE.explanation);
    expect(requestUrl().pathname).toBe('/x/stocks/v1/stock/NVDA/explain');
    expect(Object.keys(requestParams())).toHaveLength(0);
  });

  it('encodes a cashtag and preserves the validation error', async () => {
    const payload = { detail: [{ loc: ['path', 'ticker'], msg: 'Invalid ticker', type: 'string_pattern_mismatch' }] };
    mockFetch(422, payload);
    await expect(client().x.explain('$GME')).rejects.toMatchObject({ status: 422, payload });
    expect(requestUrl().pathname).toBe('/x/stocks/v1/stock/%24GME/explain');
  });
});

// ── X search ────────────────────────────────────────────────────────

describe('X search', () => {
  it('distinguishes a failed lookup from an empty search', async () => {
    const payload = { detail: 'X identity lookup unavailable' };
    mockFetch(503, payload);
    await expect(client().x.search('BK')).rejects.toMatchObject({ status: 503, payload });
    expect(requestParams().q).toBe('BK');
  });

  it('searches stocks with summary payload', async () => {
    mockFetch(200, {
      query: 'NVDA',
      count: 1,
      period_days: 7,
      results: [{
        ticker: 'NVDA',
        name: 'NVIDIA Corporation',
        summary: {
          mentions: 156,
          buzz_score: 72.5,
          trend: 'rising',
          sentiment_score: 0.35,
        },
      }],
    });
    const result = await client().x.search('NVDA', { limit: 3 });
    expect(requestParams().q).toBe('NVDA');
    expect(requestParams().days).toBeUndefined();
    expect(requestParams().limit).toBe('3');
    expect(result.results[0].summary.mentions).toBe(156);
  });
});

// ── X compare ───────────────────────────────────────────────────────

describe('X compare', () => {
  it('keeps one canonical row for aliases and a separate invalid entry', async () => {
    const counts = { mentions: 0, unique_tweets: 0, total_upvotes: 0 };
    const stocks = [
      { ticker: 'GOOGL', buzz_score: null, ...counts },
      { ticker: 'MS$F', buzz_score: 0, ...counts },
    ];
    mockFetch(200, { period_days: 1, stocks });
    const result = await client().x.compare(['GOOG', 'GOOGL', 'MS$F']);
    expect(requestParams().tickers).toBe('GOOG,GOOGL,MS$F');
    expect(result.stocks).toEqual(stocks);
  });

  it('joins tickers', async () => {
    mockFetch(200, X_COMPARE_RESPONSE);
    const result = await client().x.compare(['NVDA', 'AMD']);
    expect(requestParams().tickers).toBe('NVDA,AMD');
    expect(result.stocks[0].unique_tweets).toBe(42);
    expect(result.stocks[0].trend_history?.at(-1)).toBe(72.5);
    expect('unique_posts' in result.stocks[0]).toBe(false);
  });

  it('passes days param', async () => {
    mockFetch(200, X_COMPARE_RESPONSE);
    await client().x.compare(['NVDA', 'AMD'], { days: 14 });
    expect(requestParams().days).toBe('14');
  });
});

describe('X market sentiment', () => {
  it('returns service-level market sentiment', async () => {
    mockFetch(200, X_MARKET_SENTIMENT);
    const result = await client().x.marketSentiment();
    expect(requestUrl().pathname).toBe('/x/stocks/v1/market-sentiment');
    expect(requestParams().days).toBeUndefined();
    expect(result.unique_authors).toBe(604);
  });
});

describe('X stats/health', () => {
  it('returns X-specific stats payload', async () => {
    mockFetch(200, {
      total_mentions: 2847,
      unique_tickers: 442,
      mentions_today: 91,
      unique_tickers_today: 34,
      supported_tickers: 11800,
    });
    const result = await client().x.stats();
    expect(requestUrl().pathname).toBe('/x/stocks/v1/stats');
    expect(result.total_mentions).toBe(2847);
    expect('total_appearances' in result).toBe(false);
    expect('last_fetch' in result).toBe(false);
  });

  it('returns X-specific health payload', async () => {
    mockFetch(200, {
      status: 'healthy',
      service: 'x-stocks',
      version: '1.34.0',
      total_mentions: 2847,
      tickers_tracked: 442,
    });
    const result = await client().x.health();
    expect(requestUrl().pathname).toBe('/x/stocks/v1/health');
    expect(result.tickers_tracked).toBe(442);
  });
});

// ── X trending sectors / countries ──────────────────────────────────

describe('X trending sectors', () => {
  it('uses correct path', async () => {
    mockFetch(200, []);
    await client().x.trendingSectors({ days: 7 });
    expect(requestUrl().pathname).toBe('/x/stocks/v1/trending/sectors');
  });
});

describe('X trending countries', () => {
  it('uses correct path', async () => {
    mockFetch(200, []);
    await client().x.trendingCountries();
    expect(requestUrl().pathname).toBe('/x/stocks/v1/trending/countries');
  });
});

// ── Polymarket trending ─────────────────────────────────────────────

describe('Polymarket trending', () => {
  it('returns trending stocks', async () => {
    mockFetch(200, [POLYMARKET_TRENDING_STOCK]);
    const result = await client().polymarket.trending();
    expect(result).toHaveLength(1);
    expect(result[0].ticker).toBe('AAPL');
    expect(result[0].trade_count).toBe(8);
    expect(result[0].market_count).toBe(4);
    expect(result[0].current_market_count).toBe(2);
    expect(result[0].unique_traders).toBe(6);
  });

  it('passes type param', async () => {
    mockFetch(200, []);
    await client().polymarket.trending({ type: 'etf' });
    expect(requestParams().type).toBe('etf');
  });

  it('uses correct URL prefix', async () => {
    mockFetch(200, []);
    await client().polymarket.trending();
    expect(requestUrl().pathname).toBe('/polymarket/stocks/v1/trending');
  });
});

// ── Polymarket stock/search/compare ────────────────────────────────

describe('Polymarket stock', () => {
  it('returns stock detail', async () => {
    mockFetch(200, POLYMARKET_STOCK_DETAIL);
    const result = await client().polymarket.stock('AAPL');
    expect(result.ticker).toBe('AAPL');
    expect(result.current_market_count).toBe(2);
    expect(result.daily_trend?.[0].sentiment_score).toBe(0.22);
    expect(result.daily_trend?.[0].bullish_pct).toBe(64);
    expect(result.top_mentions?.[0].market_status).toBe('tradable');
    expect(result.top_mentions?.[0].buzz_score).toBe(77.2);
    expect(result.pulse?.mood).toBe('mixed');
    expect(requestUrl().pathname).toBe('/polymarket/stocks/v1/stock/AAPL');
  });
});

describe('Polymarket raw mentions', () => {
  it('fetches raw market snapshots', async () => {
    mockFetch(200, {
      ticker: 'AAPL',
      period_days: 7,
      count: 1,
      results: [{
        condition_id: '0xabc',
        event_id: '123',
        question: 'AAPL up?',
        market_type: 'up_down',
        liquidity: 100,
        volume_24h: 20,
        trade_count: 2,
        buy_trades: 1,
        sell_trades: 1,
        unique_traders: 2,
        active: true,
        market_status: 'open',
        fetched_at: '2026-04-20T15:00:00Z',
      }],
    });
    const result = await client().polymarket.mentions('AAPL', { days: 7, limit: 5, offset: 10 });
    expect(requestUrl().pathname).toBe('/polymarket/stocks/v1/stock/AAPL/mentions');
    expect(requestParams().limit).toBe('5');
    expect(requestParams().offset).toBe('10');
    expect(result.results[0].condition_id).toBe('0xabc');
    expect(result.results[0].market_status).toBe('open');
  });
});

describe('Polymarket search', () => {
  it('searches stocks with summary payload', async () => {
    mockFetch(200, POLYMARKET_SEARCH_RESPONSE);
    const result = await client().polymarket.search('AAPL', { limit: 4 });
    expect(requestParams().q).toBe('AAPL');
    expect(requestParams().days).toBeUndefined();
    expect(requestParams().limit).toBe('4');
    expect(result.count).toBe(1);
    expect(result.results[0].summary.trade_count).toBe(12);
  });
});

describe('Polymarket compare', () => {
  it('joins tickers', async () => {
    mockFetch(200, POLYMARKET_COMPARE_RESPONSE);
    const result = await client().polymarket.compare(['AAPL', 'TSLA']);
    expect(requestParams().tickers).toBe('AAPL,TSLA');
    expect(result.stocks[0].trade_count).toBe(8);
    expect(result.stocks[0].market_count).toBe(4);
    expect(result.stocks[0].current_market_count).toBe(2);
    expect(result.stocks[0].trend_history?.at(-1)).toBe(71.4);
    expect('sentiment' in result.stocks[0]).toBe(false);
  });
});

describe('Polymarket market sentiment', () => {
  it('returns service-level market sentiment', async () => {
    mockFetch(200, POLYMARKET_MARKET_SENTIMENT);
    const result = await client().polymarket.marketSentiment({ days: 2 });
    expect(requestUrl().pathname).toBe('/polymarket/stocks/v1/market-sentiment');
    expect(requestParams().days).toBe('2');
    expect(result.current_market_count).toBe(64);
    expect(result.drivers[0].trade_count).toBe(52);
  });
});

describe('Polymarket stats/health', () => {
  it('returns Polymarket-specific stats payload', async () => {
    mockFetch(200, POLYMARKET_STATS);
    const result = await client().polymarket.stats();
    expect(requestUrl().pathname).toBe('/polymarket/stocks/v1/stats');
    expect(result.total_trades).toBe(512);
    expect(result.total_markets).toBe(93);
    expect(result.open_markets_current).toBe(47);
    expect(result.open_tickers_current).toBe(19);
    expect(result.traded_markets_today).toBe(11);
    expect(result.traded_tickers_today).toBe(5);
    expect(result.trades_today).toBe(14);
    expect('tickers' in result).toBe(false);
    expect('unique_tickers_today' in result).toBe(false);
  });

  it('returns Polymarket-specific health payload', async () => {
    mockFetch(200, {
      status: 'healthy',
      service: 'polymarket-stocks',
      version: '1.34.0',
      total_mentions: 512,
      tickers_tracked: 31,
    });
    const result = await client().polymarket.health();
    expect(requestUrl().pathname).toBe('/polymarket/stocks/v1/health');
    expect(result.service).toBe('polymarket-stocks');
  });
});

describe('Direct sentiment', () => {
  it('posts text to the sentiment analyze endpoint', async () => {
    mockFetch(200, SENTIMENT_ANALYZE_RESPONSE);
    const result = await client().sentiment.analyze('TSLA looks like a short squeeze setup');
    expect(requestUrl().pathname).toBe('/sentiment/v1/analyze');
    expect(fetchMock).toHaveBeenCalledWith(
      'https://api.adanos.org/sentiment/v1/analyze',
      expect.objectContaining({
        method: 'POST',
        body: JSON.stringify({ text: 'TSLA looks like a short squeeze setup' }),
      }),
    );
    expect(result.sentiment_label).toBe('positive');
    expect(result.components.phrase_matches[0].phrase).toBe('short squeeze');
  });

  it.each(['Apple', null])('posts an explicit target %s', async (target) => {
    mockFetch(200, SENTIMENT_ANALYZE_RESPONSE);
    await client().sentiment.analyze('Goldman Sachs cuts Apple price target', { target });
    expect(lastRequest?.init.body).toBe(JSON.stringify({
      text: 'Goldman Sachs cuts Apple price target', target,
    }));
  });

  it.each([0.8, null, undefined])('preserves optional model score %s', async (modelScore) => {
    mockFetch(200, {
      ...SENTIMENT_ANALYZE_RESPONSE,
      components: {
        engine_version: '5.5',
        ...(modelScore === undefined ? {} : { model_score: modelScore }),
        vader_compound: null,
        roberta_score: null,
        emoji_score: 0,
        phrase_adjustment: 0,
        phrase_matches: [],
        contextual_finance_matches: [],
      },
    });
    const result = await client().sentiment.analyze('Apple beats estimates');
    expect(result.components.model_score).toBe(modelScore);
    expect(result.components.vader_compound).toBeNull();
    expect(result.components.phrase_matches).toEqual([]);
    expect(Object.hasOwn(result.components, 'model_score')).toBe(modelScore !== undefined);
  });

  it('preserves custom baseUrl path prefixes', async () => {
    mockFetch(200, SENTIMENT_ANALYZE_RESPONSE);
    const proxiedClient = new AdanosClient({
      apiKey: API_KEY,
      baseUrl: 'https://gateway.example.com/adanos',
    });

    await proxiedClient.sentiment.analyze('TSLA looks like a short squeeze setup');

    expect(requestUrl().href).toBe('https://gateway.example.com/adanos/sentiment/v1/analyze');
  });
});

describe('Reddit crypto', () => {
  it('fetches crypto token details', async () => {
    mockFetch(200, {
      symbol: 'BTC',
      found: true,
      mentions: 321,
      total_upvotes: -4,
      top_subreddits: [{ subreddit: 'cryptocurrency', mentions: 8, count: 8, sentiment_score: null, buzz_score: 12 }],
      top_mentions: [{
        text_snippet: 'BTC range',
        sentiment_score: null,
        sentiment_label: null,
        upvotes: 4,
        subreddit: null,
        created_utc: '2026-03-20T18:42:10Z',
      }],
    });
    const result = await client().crypto.token('BTC', { days: 7 });
    expect(requestUrl().pathname).toBe('/reddit/crypto/v1/token/BTC');
    expect(requestParams().days).toBe('7');
    expect(result.symbol).toBe('BTC');
    expect(result.total_upvotes).toBe(-4);
    expect(result.top_subreddits?.[0].mentions).toBe(8);
    expect(result.top_subreddits?.[0].sentiment_score).toBeNull();
    expect(result.top_subreddits?.[0].buzz_score).toBe(12);
    expect(result.top_mentions?.[0].created_utc).toBe('2026-03-20T18:42:10Z');
    expect(result.top_mentions?.[0].subreddit).toBeNull();
  });

  it('fetches raw crypto mentions', async () => {
    mockFetch(200, {
      symbol: 'BTC',
      period_days: 7,
      count: 1,
      results: [{ text_snippet: 'BTC range', created_utc: '2026-03-20T18:42:10Z', upvotes: 4, is_inherited: false }],
    });
    const result = await client().redditCrypto.mentions('BTC', { days: 7, limit: 10, offset: 20, includeInherited: true });
    expect(requestUrl().pathname).toBe('/reddit/crypto/v1/token/BTC/mentions');
    expect(requestParams().offset).toBe('20');
    expect(requestParams().include_inherited).toBe('true');
    expect(result.results[0].text_snippet).toBe('BTC range');
  });

  it('searches crypto tokens with market cap metadata', async () => {
    mockFetch(200, {
      query: 'bitcoin',
      count: 1,
      period_days: 7,
      results: [{
        symbol: 'BTC',
        name: 'Bitcoin',
        market_cap_rank: 1,
        market_cap_usd: 1200000000000,
        aliases: ['XBT'],
        summary: {
          mentions: 321,
          buzz_score: 73.2,
          trend: 'rising',
          sentiment_score: 0.18,
          bullish_pct: 45,
          bearish_pct: 12,
          unique_posts: 89,
          subreddit_count: 6,
          total_upvotes: 4200,
        },
      }],
    });
    const result = await client().crypto.search('bitcoin', { limit: 3 });
    expect(requestUrl().pathname).toBe('/reddit/crypto/v1/search');
    expect(requestParams().q).toBe('bitcoin');
    expect(requestParams().days).toBeUndefined();
    expect(result.results[0].market_cap_rank).toBe(1);
    expect(result.results[0].summary.mentions).toBe(321);
  });

  it('returns active_symbols and keeps the equal active_tickers alias', async () => {
    mockFetch(200, CRYPTO_MARKET_SENTIMENT);
    const result = await client().crypto.marketSentiment({ days: 7 });
    expect(requestUrl().pathname).toBe('/reddit/crypto/v1/market-sentiment');
    expect(result.active_symbols).toBe(54);
    expect(result.active_tickers).toBe(result.active_symbols);
    expect(result.drivers[0].symbol).toBe('BTC');
  });

  it('compares crypto symbols and exposes stats', async () => {
    mockFetch(200, {
      period_days: 7,
      tokens: [{
        symbol: 'BTC',
        name: 'Bitcoin',
        buzz_score: 73.2,
        trend: 'rising',
        mentions: 321,
        unique_posts: 89,
        subreddit_count: 6,
        sentiment_score: 0.18,
        bullish_pct: 45,
        bearish_pct: 12,
        total_upvotes: 4200,
        trend_history: [61.4, 73.2],
      }],
    });
    await client().crypto.compare(['BTC', 'ETH'], { days: 7 });
    expect(requestUrl().pathname).toBe('/reddit/crypto/v1/compare');
    expect(requestParams().symbols).toBe('BTC,ETH');

    mockFetch(200, {
      total_mentions: 1,
      unique_tokens: 1,
      mentions_today: 1,
      unique_tokens_today: 1,
      supported_tokens: 10,
    });
    const stats = await client().crypto.stats();
    expect(requestUrl().pathname).toBe('/reddit/crypto/v1/stats');
    expect(stats.mentions_today).toBe(1);
    expect('tokens' in stats).toBe(false);
  });

  it('returns crypto-specific health payload', async () => {
    mockFetch(200, {
      status: 'healthy',
      service: 'reddit-crypto',
      version: '1.34.0',
      total_mentions: 812,
      tokens_tracked: 54,
      scheduler: { running: true, timed_out_scrape_threads: 0 },
    });
    const result = await client().crypto.health();
    expect(requestUrl().pathname).toBe('/reddit/crypto/v1/health');
    expect(result.tokens_tracked).toBe(54);
    expect(result.scheduler?.timed_out_scrape_threads).toBe(0);
  });
});

// ── Error handling ──────────────────────────────────────────────────

describe('Errors', () => {
  it('throws ApiError on 401 with status and detail', async () => {
    mockFetch(401, { detail: 'Invalid API key' });
    const err = await client().reddit.trending().catch((e) => e) as ApiError;
    expect(err).toBeInstanceOf(ApiError);
    expect(err).toBeInstanceOf(StockSentimentError);
    expect(err.status).toBe(401);
    expect(err.detail).toBe('Invalid API key');
    expect(err.message).toBe('401: Invalid API key');
  });

  it('throws ApiError on 429', async () => {
    mockFetch(429, { detail: 'Rate limit exceeded' });
    const err = await client().reddit.trending().catch((e) => e) as ApiError;
    expect(err.status).toBe(429);
    expect(err.detail).toBe('Rate limit exceeded');
  });

  it('throws ApiError on 500', async () => {
    mockFetch(500, { detail: 'Internal Server Error' });
    const err = await client().reddit.trending().catch((e) => e) as ApiError;
    expect(err.status).toBe(500);
  });

  it('handles non-JSON error responses', async () => {
    globalThis.fetch = vi.fn().mockResolvedValue({
      ok: false,
      status: 502,
      statusText: 'Bad Gateway',
      json: async () => { throw new Error('not json'); },
    });
    const err = await client().reddit.trending().catch((e) => e) as ApiError;
    expect(err.detail).toBe('Bad Gateway');
  });

  it('falls back to JSON.stringify when detail field is absent', async () => {
    mockFetch(400, { error: 'Bad request', code: 123 });
    const err = await client().reddit.trending().catch((e) => e) as ApiError;
    expect(err.status).toBe(400);
    expect(err.detail).toBe('{"error":"Bad request","code":123}');
    expect(err.payload).toEqual({ error: 'Bad request', code: 123 });
  });

  it('formats structured error details and preserves the raw payload', async () => {
    mockFetch(422, { detail: { error: 'Invalid period', message: 'Use either from or days, not both.' } });
    const err = await client().reddit.trending().catch((e) => e) as ApiError;
    expect(err.status).toBe(422);
    expect(err.detail).toBe('Use either from or days, not both.');
    expect(err.message).toBe('422: Use either from or days, not both.');
    expect(err.payload).toEqual({ detail: { error: 'Invalid period', message: 'Use either from or days, not both.' } });
  });

  it('exports the structured API 1.49 error contracts', () => {
    const invalidPeriod: import('../src/index.js').InvalidPeriodErrorResponse = {
      detail: {
        error: 'data_unavailable',
        message: 'Requested period predates public data.',
        field: 'from',
        value: '2020-01-01',
        available_since: '2025-01-01',
      },
    };
    const compareLimit: import('../src/index.js').CompareLimitErrorResponse = {
      detail: { error: 'too_many_tickers', message: 'Too many tickers.', max_items: 10, item_name: 'ticker' },
    };
    const unsupported: import('../src/index.js').UnsupportedAssetErrorResponse = {
      detail: { error_code: 'unsupported_ticker', message: 'Unsupported ticker.' },
    };

    expect(invalidPeriod.detail.available_since).toBe('2025-01-01');
    expect(compareLimit.detail.max_items).toBe(10);
    expect(unsupported.detail.error_code).toBe('unsupported_ticker');
  });

  it('formats validation error lists', async () => {
    mockFetch(422, {
      detail: [
        {
          loc: ['query', 'from'],
          msg: 'Input should be a valid date',
          type: 'date_from_datetime_parsing',
        },
      ],
    });
    const err = await client().reddit.trending().catch((e) => e) as ApiError;
    expect(err.status).toBe(422);
    expect(err.detail).toBe('query.from: Input should be a valid date');
  });

  it('propagates network errors as-is (not ApiError)', async () => {
    globalThis.fetch = vi.fn().mockRejectedValue(new TypeError('Failed to fetch'));
    await expect(client().reddit.trending()).rejects.toThrow(TypeError);
    await expect(client().reddit.trending()).rejects.toThrow('Failed to fetch');
  });

  it('passes AbortSignal with timeout to fetch', async () => {
    mockFetch(200, []);
    await client().reddit.trending();
    const signal = lastRequest!.init.signal;
    expect(signal).toBeDefined();
  });
});

// ── Edge cases ──────────────────────────────────────────────────────

describe('Edge cases', () => {
  it('encodes special characters in ticker URL', async () => {
    mockFetch(200, { ticker: 'BRK B', found: true });
    await client().reddit.stock('BRK B');
    expect(lastRequest!.url).toContain('/stock/BRK%20B');
  });

  it('sends empty tickers param for empty compare array', async () => {
    mockFetch(200, COMPARE_RESPONSE);
    await client().reddit.compare([]);
    expect(requestParams().tickers).toBe('');
  });

  it('compare with single ticker has no trailing comma', async () => {
    mockFetch(200, COMPARE_RESPONSE);
    await client().reddit.compare(['TSLA']);
    expect(requestParams().tickers).toBe('TSLA');
  });
});

describe('Grouped trend history', () => {
  const platforms: Array<'reddit' | 'news' | 'x' | 'polymarket'> = ['reddit', 'news', 'x', 'polymarket'];
  it.each(platforms)('preserves %s sector and country UTC-day history', async (platform) => {
    mockFetch(200, [{ sector: 'Technology', trend_history: [1, 2, 3] }]);
    const sectors = await client()[platform].trendingSectors();
    expect(sectors[0].trend_history).toEqual([1, 2, 3]);
    mockFetch(200, [{ country: 'Germany', trend_history: [4, 5, 6] }]);
    const countries = await client()[platform].trendingCountries();
    expect(countries[0].trend_history).toEqual([4, 5, 6]);
  });
});
