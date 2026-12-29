import { expectTypeOf, test } from 'vitest';
import type {
  CompareStockItem, CryptoCompareTokenItem, CryptoMarketSentiment, CryptoSearchSummary,
  NewsCompareStockItem, NewsMarketSentiment, NewsSearchSummary, PolymarketMarketSentiment,
  PolymarketSearchResultItem, PolymarketSearchSummary, PolymarketTrendingSector,
  RedditMarketSentiment, StockSearchSummary, XCompareStockItem, XMarketSentiment,
  XSearchSummary, XStockDetail, XTrendingStock,
} from '../src/index.js';

test('compare rows can have an unavailable score and no history', () => {
  const reddit: CompareStockItem = {
    ticker: 'MS$F', buzz_score: null, mentions: 0, unique_posts: 0, subreddit_count: 0, total_upvotes: 0,
  };
  const news: NewsCompareStockItem = { ticker: 'GOOGL', buzz_score: null, mentions: 0, source_count: 0 };
  expectTypeOf(reddit.buzz_score).toEqualTypeOf<number | null>();
  expectTypeOf(news.buzz_score).toEqualTypeOf<number | null>();
  expectTypeOf<XCompareStockItem['buzz_score']>().toEqualTypeOf<number | null>();
  expectTypeOf<CryptoCompareTokenItem['buzz_score']>().toEqualTypeOf<number | null>();
});

test('nullable attention scores and optional listing aliases match the API', () => {
  expectTypeOf<StockSearchSummary['buzz_score']>().toEqualTypeOf<number | null>();
  expectTypeOf<NewsSearchSummary['buzz_score']>().toEqualTypeOf<number | null>();
  expectTypeOf<XSearchSummary['buzz_score']>().toEqualTypeOf<number | null>();
  expectTypeOf<PolymarketSearchSummary['buzz_score']>().toEqualTypeOf<number | null>();
  expectTypeOf<CryptoSearchSummary['buzz_score']>().toEqualTypeOf<number | null>();
  expectTypeOf<RedditMarketSentiment['buzz_score']>().toEqualTypeOf<number | null>();
  expectTypeOf<NewsMarketSentiment['buzz_score']>().toEqualTypeOf<number | null>();
  expectTypeOf<XMarketSentiment['buzz_score']>().toEqualTypeOf<number | null>();
  expectTypeOf<PolymarketMarketSentiment['buzz_score']>().toEqualTypeOf<number | null>();
  expectTypeOf<CryptoMarketSentiment['buzz_score']>().toEqualTypeOf<number | null>();
  expectTypeOf<XTrendingStock['buzz_score']>().toEqualTypeOf<number | null>();
  expectTypeOf<PolymarketTrendingSector['buzz_score']>().toEqualTypeOf<number | null>();
  expectTypeOf<XStockDetail['found']>().toEqualTypeOf<boolean | undefined>();
  expectTypeOf<XMarketSentiment['trend_history']>().toEqualTypeOf<number[] | undefined>();
  expectTypeOf<PolymarketSearchResultItem['aliases']>().toEqualTypeOf<string[] | undefined>();
});
