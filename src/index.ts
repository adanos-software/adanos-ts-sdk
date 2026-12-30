/**
 * Adanos Market Sentiment API — TypeScript SDK
 *
 * Analyze stock sentiment across News, Reddit, X/Twitter, and Polymarket.
 *
 * @example
 * ```ts
 * import { AdanosClient } from 'finance-sentiment';
 *
 * const client = new AdanosClient({ apiKey: 'adanos_api_key_here' });
 * const trending = await client.reddit.trending({ limit: 10 });
 * ```
 */

// ── Errors ──────────────────────────────────────────────────────────

export class StockSentimentError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'StockSentimentError';
  }
}

export class ApiError extends StockSentimentError {
  status: number;
  detail: string;
  payload?: unknown;

  constructor(status: number, detail: string, payload?: unknown) {
    super(`${status}: ${detail}`);
    this.name = 'ApiError';
    this.status = status;
    this.detail = detail;
    this.payload = payload;
  }
}

// ── Option types ────────────────────────────────────────────────────

export interface ClientOptions {
  apiKey: string;
  baseUrl?: string;
  /** Request timeout in milliseconds. Default: 30000 */
  timeout?: number;
}

export interface TrendingOptions {
  /** Inclusive UTC start date (`YYYY-MM-DD`). Recommended for explicit periods. */
  from?: string;
  /** Inclusive UTC end date (`YYYY-MM-DD`). Recommended for explicit periods. */
  to?: string;
  /** @deprecated Use `from` and `to`. `days` works until API 2.0.0. Do not combine it with `from`. */
  days?: number;
  /** Max results (1-100). Default: 20. */
  limit?: number;
  /** Pagination offset (0 to 2147483647). Default: 0. */
  offset?: number;
  /** Filter by "stock", "etf", "all", or undefined for all. */
  type?: string;
}

export interface TrendingGroupOptions {
  from?: string;
  to?: string;
  /** @deprecated Use `from` and `to`. `days` works until API 2.0.0. Do not combine it with `from`. */
  days?: number;
  limit?: number;
  offset?: number;
}

export interface StockOptions {
  /** Inclusive UTC start date (`YYYY-MM-DD`). Recommended for explicit periods. */
  from?: string;
  /** Inclusive UTC end date (`YYYY-MM-DD`). Recommended for explicit periods. */
  to?: string;
  /** @deprecated Use `from` and `to`. `days` works until API 2.0.0. Do not combine it with `from`. */
  days?: number;
}

/** Alias — compare accepts the same options as a single-stock lookup. */
export interface SubredditTrendingOptions extends TrendingGroupOptions {
  /** Comma-separated subreddit names, up to 25, with optional r/ prefixes. */
  subreddits?: string;
}

export type CompareOptions = StockOptions;
export type SearchOptions = Pick<TrendingGroupOptions, 'limit'>;
export type MarketSentimentOptions = Pick<TrendingGroupOptions, 'from' | 'to' | 'days'>;

export interface RawMentionsOptions {
  /** Inclusive UTC start date (`YYYY-MM-DD`). Recommended for raw mention windows. */
  from?: string;
  /** Inclusive UTC end date (`YYYY-MM-DD`). Recommended for raw mention windows. */
  to?: string;
  /** @deprecated Use `from` and `to`. `days` works until API 2.0.0. Do not combine it with `from`. */
  days?: number;
  /** Max raw rows to return. */
  limit?: number;
  /** Pagination offset (0 to 2147483647). Default: 0. */
  offset?: number;
  /** Include inherited Reddit thread context where supported. */
  includeInherited?: boolean;
}

export interface SentimentAnalyzeOptions {
  /** Company name or ticker to judge the text for. Maximum 100 characters. */
  target?: string | null;
}

export interface NewsSourceOptions {
  /** Optional strict source filter (canonical source id or known alias). */
  source?: string;
}

export interface NewsTrendingOptions extends TrendingOptions, NewsSourceOptions {}
export interface NewsTrendingGroupOptions extends TrendingGroupOptions, NewsSourceOptions {}
export type NewsStockOptions = StockOptions;
export type NewsCompareOptions = CompareOptions;

// ── Response types (snake_case — matches API JSON exactly) ──────────

export interface InvalidPeriodErrorDetail {
  error: string;
  message: string;
  field?: string | null;
  value?: string | number | null;
  today?: string | null;
  period_from?: string | null;
  period_to?: string | null;
  available_since?: string | null;
  retention_from?: string | null;
  requested_days?: number | null;
  max_days?: number | null;
  platform?: string | null;
}

export interface InvalidPeriodErrorResponse {
  detail: InvalidPeriodErrorDetail;
}

export interface CompareLimitErrorDetail {
  error: string;
  message: string;
  max_items: number;
  item_name: string;
}

export interface CompareLimitErrorResponse {
  detail: CompareLimitErrorDetail;
}

export interface UnsupportedAssetErrorDetail {
  error_code: string;
  message: string;
}

export interface UnsupportedAssetErrorResponse {
  detail: UnsupportedAssetErrorDetail;
}

// Reddit response types

interface SubredditDay {
  date: string;
  subreddit: string;
  mentions: number;
  explicit_mentions: number;
  inherited_mentions: number;
  unique_posts: number;
  sentiment_score?: number | null;
  bullish_pct: number | null;
  bearish_pct: number | null;
  total_upvotes: number;
}

export interface RedditSubredditTickerDay extends SubredditDay {
  ticker: string;
}

export interface CryptoSubredditTokenDay extends SubredditDay {
  symbol: string;
}

export interface TrendingStock {
  ticker: string;
  buzz_score: number;
  trend: 'rising' | 'falling' | 'stable';
  mentions: number;
  unique_posts: number;
  subreddit_count: number;
  sentiment_score: number | null;
  bullish_pct: number | null;
  bearish_pct: number | null;
  total_upvotes: number;
  company_name?: string | null;
  trend_history?: number[];
}

export interface StockSentiment {
  ticker: string;
  found: boolean;
  company_name?: string | null;
  buzz_score?: number | null;
  mentions?: number | null;
  sentiment_score?: number | null;
  positive_count?: number | null;
  negative_count?: number | null;
  neutral_count?: number | null;
  total_upvotes?: number | null;
  unique_posts?: number | null;
  subreddit_count?: number | null;
  trend?: 'rising' | 'falling' | 'stable' | null;
  bullish_pct?: number | null;
  bearish_pct?: number | null;
  period_days?: number | null;
  top_subreddits?: SubredditCount[] | null;
  daily_trend?: DailyTrendItem[] | null;
  top_mentions?: TopMention[] | null;
}

export interface SubredditCount {
  subreddit: string;
  mentions?: number;
  sentiment_score?: number | null;
  buzz_score?: number | null;
  /** @deprecated Use `mentions` instead. */
  count: number;
}

export interface DailyTrendItem {
  date: string;
  mentions: number;
  sentiment_score?: number | null;
  buzz_score?: number | null;
  bullish_pct?: number | null;
  bearish_pct?: number | null;
}

export interface TopMention {
  text_snippet: string;
  sentiment_score: number;
  sentiment_label: string;
  upvotes: number;
  subreddit: string;
  created_utc: string;
}

export interface StockExplanationResponse {
  ticker: string;
  company_name?: string | null;
  explanation: string;
  cached: boolean;
  generated_at: string;
  model?: string | null;
}

export interface SchedulerStatus {
  running: boolean;
  last_scrape?: string | null;
  scrape_count?: number;
  error_count?: number;
  success_rate?: number | null;
  note?: string | null;
}

export interface CryptoSchedulerStatus extends SchedulerStatus {
  timed_out_scrape_threads?: number;
}

export interface HealthResponse {
  status: string;
  service?: string | null;
  version?: string | null;
  total_mentions?: number | null;
  tickers_tracked?: number | null;
  scheduler?: SchedulerStatus | null;
  error?: string | null;
}

export interface CryptoHealthResponse {
  status: string;
  service?: string | null;
  version?: string | null;
  total_mentions?: number | null;
  tokens_tracked?: number | null;
  scheduler?: CryptoSchedulerStatus | null;
  error?: string | null;
}

export interface XSchedulerStatus {
  running: boolean;
  last_scrape?: string | null;
  scrape_count?: number;
  error_count?: number;
  success_rate?: number;
  note?: string | null;
}

export interface XHealthResponse {
  status: string;
  service: string;
  version: string;
  total_mentions: number | null;
  tickers_tracked: number | null;
  scheduler?: XSchedulerStatus | null;
  error?: string | null;
}

export type PolymarketSchedulerStatus = XSchedulerStatus;

export interface PolymarketHealthResponse {
  status: string;
  service: string;
  version: string;
  total_mentions: number | null;
  tickers_tracked: number | null;
  scheduler?: PolymarketSchedulerStatus | null;
  error?: string | null;
}

export interface RootHealthSummary {
  total: number;
  healthy: number;
  unhealthy: number;
  unhealthy_services: string[];
}

export interface RootHealthResponse {
  status: string;
  service?: string | null;
  version: string;
  summary: RootHealthSummary;
  services: Record<string, unknown>;
}

export interface StatsResponse {
  total_mentions: number;
  unique_tickers: number;
  mentions_today?: number;
  unique_tickers_today?: number;
  supported_tickers: number;
}

export type RedditStatsResponse = StatsResponse;
export type NewsStatsResponse = StatsResponse;

export interface StockSearchSummary {
  mentions: number;
  buzz_score: number | null;
  trend?: 'rising' | 'falling' | 'stable' | null;
  sentiment_score?: number | null;
}

export interface SearchResultItem {
  ticker: string;
  name: string;
  type?: string | null;
  exchange?: string | null;
  sector?: string | null;
  country?: string | null;
  aliases?: string[] | null;
  summary: StockSearchSummary;
}

export interface SearchResponse<T = SearchResultItem> {
  query: string;
  count: number;
  period_days: number;
  results: T[];
}

export interface CompareResponse {
  period_days: number;
  stocks: CompareStockItem[];
}

export interface CompareStockItem {
  ticker: string;
  company_name?: string | null;
  buzz_score: number | null;
  trend?: 'rising' | 'falling' | 'stable' | null;
  mentions: number;
  unique_posts: number;
  subreddit_count: number;
  sentiment_score?: number | null;
  bullish_pct?: number | null;
  bearish_pct?: number | null;
  total_upvotes: number;
  trend_history?: number[];
}

export interface MarketSentimentDriver {
  ticker: string;
  buzz_score: number | null;
  sentiment_score?: number | null;
  mentions: number;
}

export interface RedditMarketSentiment {
  buzz_score: number | null;
  trend?: 'rising' | 'falling' | 'stable' | null;
  mentions: number;
  unique_posts: number;
  subreddit_count: number;
  total_upvotes: number;
  active_tickers: number;
  sentiment_score?: number | null;
  positive_count: number;
  negative_count: number;
  neutral_count: number;
  bullish_pct: number | null;
  bearish_pct: number | null;
  trend_history?: number[];
  drivers?: MarketSentimentDriver[];
}

export interface RedditRawMentionItem {
  post_id?: string | null;
  comment_id?: string | null;
  subreddit?: string | null;
  author?: string | null;
  text_snippet: string;
  created_utc: string;
  upvotes: number;
  sentiment_score?: number | null;
  sentiment_label?: string | null;
  is_inherited: boolean;
}

export interface RedditRawMentionsResponse {
  ticker: string;
  period_days: number;
  count: number;
  results: RedditRawMentionItem[];
}

interface TrendingGroupBase {
  buzz_score: number;
  trend: 'rising' | 'falling' | 'stable';
  mentions: number;
  unique_tickers: number;
  sentiment_score: number | null;
  bullish_pct: number | null;
  bearish_pct: number | null;
  total_upvotes: number;
  top_tickers: string[];
  trend_history?: number[];
}

export interface TrendingSector extends TrendingGroupBase {
  sector: string;
  subreddit_count: number;
}

export interface TrendingCountry extends TrendingGroupBase {
  country: string;
  subreddit_count: number;
}

// News response types

export interface NewsTrendingStock {
  ticker: string;
  buzz_score: number;
  trend: 'rising' | 'falling' | 'stable';
  mentions: number;
  source_count: number;
  sentiment_score: number | null;
  bullish_pct: number | null;
  bearish_pct: number | null;
  company_name?: string | null;
  trend_history?: number[];
}

export interface NewsSourceCount {
  source: string;
  mentions?: number;
  sentiment_score?: number | null;
  buzz_score?: number | null;
  /** @deprecated Use `mentions` instead. */
  count: number;
}

export interface NewsTopMention {
  text_snippet: string;
  sentiment_score: number | null;
  sentiment_label: string | null;
  source: string;
  created_utc: string;
}

export interface NewsSearchSummary {
  mentions: number;
  buzz_score: number | null;
  trend?: 'rising' | 'falling' | 'stable' | null;
  sentiment_score?: number | null;
}

export interface NewsSearchResultItem {
  ticker: string;
  name: string;
  type?: string | null;
  exchange?: string | null;
  sector?: string | null;
  country?: string | null;
  aliases?: string[] | null;
  summary: NewsSearchSummary;
}

export interface NewsStockSentiment {
  ticker: string;
  found: boolean;
  /** Asset kind returned by API 1.58 and later. */
  type?: 'stock' | 'etf';
  company_name?: string | null;
  buzz_score?: number | null;
  mentions?: number | null;
  sentiment_score?: number | null;
  positive_count?: number | null;
  negative_count?: number | null;
  neutral_count?: number | null;
  source_count?: number | null;
  trend?: 'rising' | 'falling' | 'stable' | null;
  bullish_pct?: number | null;
  bearish_pct?: number | null;
  period_days?: number | null;
  top_sources?: NewsSourceCount[] | null;
  daily_trend?: DailyTrendItem[] | null;
  top_mentions?: NewsTopMention[] | null;
}

interface NewsTrendingGroupBase {
  buzz_score: number;
  trend: 'rising' | 'falling' | 'stable';
  mentions: number;
  unique_tickers: number;
  source_count: number;
  sentiment_score: number | null;
  bullish_pct: number | null;
  bearish_pct: number | null;
  top_tickers: string[];
  trend_history?: number[];
}

export interface NewsTrendingSector extends NewsTrendingGroupBase {
  sector: string;
}

export interface NewsTrendingCountry extends NewsTrendingGroupBase {
  country: string;
}

export interface NewsCompareStockItem {
  ticker: string;
  company_name?: string | null;
  buzz_score: number | null;
  trend?: 'rising' | 'falling' | 'stable' | null;
  mentions: number;
  source_count: number;
  sentiment_score?: number | null;
  bullish_pct?: number | null;
  bearish_pct?: number | null;
  trend_history?: number[];
}

export interface NewsCompareResponse {
  period_days: number;
  stocks: NewsCompareStockItem[];
}

export interface NewsMarketSentiment {
  buzz_score: number | null;
  trend?: 'rising' | 'falling' | 'stable' | null;
  mentions: number;
  unique_articles: number;
  source_count: number;
  active_tickers: number;
  sentiment_score?: number | null;
  positive_count: number;
  negative_count: number;
  neutral_count: number;
  bullish_pct: number | null;
  bearish_pct: number | null;
  trend_history?: number[];
  drivers?: MarketSentimentDriver[];
}

export interface NewsRawMentionItem {
  article_id?: string | null;
  source: string;
  url?: string | null;
  title?: string | null;
  summary?: string | null;
  text_snippet: string;
  author?: string | null;
  created_utc?: string | null;
  sentiment_score?: number | null;
  sentiment_label?: string | null;
}

export interface NewsRawMentionsResponse {
  ticker: string;
  period_days: number;
  count: number;
  results: NewsRawMentionItem[];
}

// X/Twitter response types

export interface XTrendingStock {
  ticker: string;
  buzz_score: number | null;
  trend: 'rising' | 'falling' | 'stable';
  mentions: number;
  company_name?: string | null;
  sentiment_score?: number | null;
  bullish_pct?: number | null;
  bearish_pct?: number | null;
  total_upvotes?: number | null;
  unique_tweets?: number | null;
  unique_authors?: number | null;
  trend_history?: number[];
}

export interface XStockDetail {
  ticker: string;
  found?: boolean;
  company_name?: string | null;
  buzz_score?: number | null;
  mentions?: number | null;
  sentiment_score?: number | null;
  positive_count?: number | null;
  negative_count?: number | null;
  neutral_count?: number | null;
  total_upvotes?: number | null;
  unique_tweets?: number | null;
  unique_authors?: number | null;
  trend?: 'rising' | 'falling' | 'stable' | null;
  bullish_pct?: number | null;
  bearish_pct?: number | null;
  period_days?: number | null;
  daily_trend?: XDailyTrendItem[] | null;
  top_tweets?: XTopTweet[] | null;
  top_authors?: XTopAuthor[] | null;
}

export interface XDailyTrendItem {
  date: string;
  mentions: number;
  sentiment_score?: number | null;
  buzz_score?: number | null;
  bullish_pct?: number | null;
  bearish_pct?: number | null;
}

export interface XSearchSummary {
  mentions: number;
  buzz_score: number | null;
  trend?: 'rising' | 'falling' | 'stable' | null;
  sentiment_score?: number | null;
}

export interface XSearchResultItem {
  ticker: string;
  name: string;
  type?: string | null;
  exchange?: string | null;
  sector?: string | null;
  country?: string | null;
  aliases?: string[] | null;
  summary: XSearchSummary;
}

export type XSearchResponse = SearchResponse<XSearchResultItem>;

export interface XCompareStockItem {
  ticker: string;
  company_name?: string | null;
  buzz_score: number | null;
  trend?: 'rising' | 'falling' | 'stable' | null;
  mentions: number;
  unique_tweets: number;
  unique_authors?: number;
  sentiment_score?: number | null;
  bullish_pct?: number | null;
  bearish_pct?: number | null;
  total_upvotes: number;
  trend_history?: number[];
}

export interface XCompareResponse {
  period_days: number;
  stocks: XCompareStockItem[];
}

export interface XTopTweet {
  text_snippet: string;
  sentiment_score?: number | null;
  sentiment_label?: string | null;
  likes: number;
  retweets: number;
  views?: number | null;
  author?: string | null;
  created_at?: string | null;
}

export interface XTopAuthor {
  author: string;
  mentions: number;
  sentiment_score?: number | null;
  buzz_score?: number | null;
  /** @deprecated Use `mentions` instead. Kept while the API still returns the alias. */
  count: number;
}

interface XTrendingGroupBase {
  buzz_score: number | null;
  trend: 'rising' | 'falling' | 'stable';
  mentions: number;
  unique_tickers: number;
  unique_authors: number;
  sentiment_score?: number | null;
  bullish_pct?: number | null;
  bearish_pct?: number | null;
  total_upvotes?: number | null;
  top_tickers: string[];
  trend_history?: number[];
}

export interface XTrendingSector extends XTrendingGroupBase {
  sector: string;
}

export interface XTrendingCountry extends XTrendingGroupBase {
  country: string;
}

export interface XMarketSentiment {
  buzz_score: number | null;
  trend?: 'rising' | 'falling' | 'stable' | null;
  mentions: number;
  unique_tweets: number;
  unique_authors: number;
  total_upvotes: number;
  active_tickers: number;
  sentiment_score?: number | null;
  positive_count: number;
  negative_count: number;
  neutral_count: number;
  bullish_pct: number | null;
  bearish_pct: number | null;
  trend_history?: number[];
  drivers?: MarketSentimentDriver[];
}

export interface XRawMentionItem {
  tweet_id: string;
  author?: string | null;
  text_snippet: string;
  created_utc?: string | null;
  likes: number;
  retweets: number;
  views?: number | null;
  is_reply: boolean;
  parent_tweet_id?: string | null;
  sentiment_score?: number | null;
  sentiment_label?: string | null;
}

export interface XRawMentionsResponse {
  ticker: string;
  period_days: number;
  count: number;
  results: XRawMentionItem[];
}

export type XStatsResponse = StatsResponse;

// Polymarket response types

export interface PolymarketTrendingStock {
  ticker: string;
  buzz_score: number | null;
  trend: 'rising' | 'falling' | 'stable';
  trade_count: number;
  market_count: number;
  current_market_count: number;
  unique_traders?: number | null;
  bullish_pct: number;
  bearish_pct: number;
  total_liquidity: number;
  company_name?: string | null;
  sentiment_score?: number | null;
  trend_history?: number[];
}

export interface PolymarketDailyTrendItem {
  date: string;
  trade_count: number;
  sentiment_score?: number | null;
  buzz_score?: number | null;
  bullish_pct?: number | null;
  bearish_pct?: number | null;
}

export interface PolymarketPulseEvidence {
  directional_coverage?: number | null;
  traded_market_pct?: number | null;
  zero_trade_market_pct?: number | null;
  avg_spread?: number | null;
  snapshot_at?: string | null;
}

export interface PolymarketTickerPulse {
  mood: 'bullish' | 'bearish' | 'mixed' | 'event_driven' | 'illiquid' | 'unclear';
  confidence: number;
  thin_data: boolean;
  why: string[];
  warnings?: string[];
  evidence: PolymarketPulseEvidence;
}

export interface PolymarketTopMention {
  condition_id: string;
  question: string;
  market_type: string;
  trade_count?: number | null;
  sentiment_score?: number | null;
  buzz_score?: number | null;
  yes_price?: number | null;
  no_price?: number | null;
  liquidity: number;
  volume_24h: number;
  end_date?: string | null;
  active: boolean;
  market_status?: string | null;
}

export interface PolymarketStockDetail {
  ticker: string;
  found: boolean;
  /** Asset kind returned by API 1.58 and later. */
  type?: 'stock' | 'etf';
  company_name?: string | null;
  buzz_score?: number | null;
  trend?: 'rising' | 'falling' | 'stable' | null;
  period_days?: number | null;
  trade_count?: number | null;
  market_count?: number | null;
  current_market_count?: number | null;
  unique_traders?: number | null;
  sentiment_score?: number | null;
  positive_count?: number | null;
  negative_count?: number | null;
  neutral_count?: number | null;
  bullish_pct?: number | null;
  bearish_pct?: number | null;
  total_liquidity?: number | null;
  daily_trend?: PolymarketDailyTrendItem[] | null;
  top_mentions?: PolymarketTopMention[] | null;
  pulse?: PolymarketTickerPulse | null;
}

interface PolymarketTrendingGroupBase {
  buzz_score: number | null;
  trend: 'rising' | 'falling' | 'stable';
  trade_count: number;
  market_count: number;
  current_market_count: number;
  unique_tickers: number;
  unique_traders?: number | null;
  sentiment_score?: number | null;
  bullish_pct: number;
  bearish_pct: number;
  total_liquidity: number;
  top_tickers: string[];
  trend_history?: number[];
}

export interface PolymarketTrendingSector extends PolymarketTrendingGroupBase {
  sector: string;
}

export interface PolymarketTrendingCountry extends PolymarketTrendingGroupBase {
  country: string;
}

export interface PolymarketCompareStockItem {
  ticker: string;
  company_name?: string | null;
  buzz_score: number | null;
  trend?: 'rising' | 'falling' | 'stable' | null;
  trade_count: number;
  market_count: number;
  current_market_count: number;
  unique_traders?: number | null;
  sentiment_score?: number | null;
  bullish_pct?: number | null;
  bearish_pct?: number | null;
  total_liquidity: number;
  trend_history?: number[];
}

export interface PolymarketCompareResponse {
  period_days: number;
  stocks: PolymarketCompareStockItem[];
}

export interface PolymarketMarketSentimentDriver {
  ticker: string;
  trade_count: number;
  buzz_score: number | null;
  sentiment_score?: number | null;
}

export interface PolymarketMarketSentiment {
  buzz_score: number | null;
  trend?: 'rising' | 'falling' | 'stable' | null;
  trade_count: number;
  market_count: number;
  current_market_count: number;
  unique_traders?: number | null;
  total_liquidity: number;
  active_tickers: number;
  sentiment_score?: number | null;
  positive_count: number;
  negative_count: number;
  neutral_count: number;
  bullish_pct: number;
  bearish_pct: number;
  trend_history?: number[];
  drivers?: PolymarketMarketSentimentDriver[];
}

export interface PolymarketSearchSummary {
  buzz_score: number | null;
  trend?: 'rising' | 'falling' | 'stable' | null;
  trade_count: number;
  sentiment_score?: number | null;
}

export interface PolymarketSearchResultItem {
  ticker: string;
  name: string;
  type?: string | null;
  exchange?: string | null;
  sector?: string | null;
  country?: string | null;
  aliases?: string[];
  summary: PolymarketSearchSummary;
}

export interface PolymarketSearchResponse {
  query: string;
  count: number;
  period_days: number;
  results: PolymarketSearchResultItem[];
}

export interface PolymarketRawMentionItem {
  condition_id: string;
  event_id: string;
  market_slug?: string | null;
  question: string;
  market_type: string;
  strike_price?: number | null;
  yes_price?: number | null;
  no_price?: number | null;
  reference_price?: number | null;
  reference_price_timestamp?: string | null;
  liquidity: number;
  volume_24h: number;
  trade_count: number;
  buy_trades: number;
  sell_trades: number;
  unique_traders: number;
  sentiment_score?: number | null;
  sentiment_label?: string | null;
  end_date?: string | null;
  active: boolean;
  market_status?: string | null;
  fetched_at: string;
}

export interface PolymarketRawMentionsResponse {
  ticker: string;
  period_days: number;
  count: number;
  results: PolymarketRawMentionItem[];
}

export interface PolymarketStatsResponse {
  total_trades: number;
  total_markets: number;
  unique_tickers: number;
  open_markets_current?: number;
  open_tickers_current?: number;
  traded_markets_today?: number;
  traded_tickers_today?: number;
  trades_today?: number;
  supported_tickers: number;
}

export interface SentimentPhraseMatch {
  phrase: string;
  score: number;
}

export interface SentimentComponents {
  engine_version: string;
  model_score?: number | null;
  /** @deprecated Engine 5.5 returns null. */
  vader_compound?: number | null;
  /** @deprecated Engine 5.5 returns null. Use `model_score` instead. */
  roberta_score?: number | null;
  /** @deprecated Engine 5.5 returns zero. */
  emoji_score: number;
  /** @deprecated Engine 5.5 returns zero. */
  phrase_adjustment: number;
  /** @deprecated Engine 5.5 returns an empty array. */
  phrase_matches: SentimentPhraseMatch[];
  /** @deprecated Engine 5.5 returns an empty array. */
  contextual_finance_matches: string[];
}

export interface SentimentAnalyzeResponse {
  text: string;
  sentiment_score: number;
  sentiment_label: 'positive' | 'neutral' | 'negative';
  components: SentimentComponents;
}

// Reddit crypto response types

export interface CryptoTrendingToken {
  symbol: string;
  name?: string | null;
  buzz_score: number;
  trend: 'rising' | 'falling' | 'stable';
  mentions: number;
  unique_posts: number;
  subreddit_count: number;
  sentiment_score?: number | null;
  bullish_pct?: number | null;
  bearish_pct?: number | null;
  total_upvotes: number;
  trend_history?: number[];
}

export interface CryptoSubredditCount {
  subreddit: string;
  mentions?: number;
  sentiment_score?: number | null;
  buzz_score?: number | null;
  /** @deprecated Use `mentions` instead. */
  count: number;
}

export interface CryptoDailyTrendItem {
  date: string;
  mentions: number;
  sentiment_score?: number | null;
  buzz_score?: number | null;
  bullish_pct?: number | null;
  bearish_pct?: number | null;
}

export interface CryptoTopMention {
  text_snippet: string;
  sentiment_score?: number | null;
  sentiment_label?: string | null;
  upvotes: number;
  subreddit?: string | null;
  created_utc: string;
}

export interface CryptoTokenSentiment {
  symbol: string;
  name?: string | null;
  found: boolean;
  buzz_score?: number | null;
  mentions?: number | null;
  sentiment_score?: number | null;
  positive_count?: number | null;
  negative_count?: number | null;
  neutral_count?: number | null;
  total_upvotes?: number | null;
  unique_posts?: number | null;
  subreddit_count?: number | null;
  trend?: 'rising' | 'falling' | 'stable' | null;
  bullish_pct?: number | null;
  bearish_pct?: number | null;
  period_days?: number | null;
  top_subreddits?: CryptoSubredditCount[] | null;
  daily_trend?: CryptoDailyTrendItem[] | null;
  top_mentions?: CryptoTopMention[] | null;
}

export interface CryptoSearchSummary {
  mentions: number;
  buzz_score: number | null;
  trend?: 'rising' | 'falling' | 'stable' | null;
  sentiment_score?: number | null;
}

export interface CryptoSearchItem {
  symbol: string;
  name: string;
  market_cap_rank?: number | null;
  market_cap_usd?: number | null;
  aliases?: string[];
  summary: CryptoSearchSummary;
}

export interface CryptoSearchResponse {
  query: string;
  count: number;
  period_days: number;
  results: CryptoSearchItem[];
}

export interface CryptoCompareResponse {
  period_days: number;
  tokens: CryptoCompareTokenItem[];
}

export interface CryptoCompareTokenItem {
  symbol: string;
  name?: string | null;
  buzz_score: number | null;
  trend?: 'rising' | 'falling' | 'stable' | null;
  mentions: number;
  unique_posts: number;
  subreddit_count: number;
  sentiment_score?: number | null;
  bullish_pct?: number | null;
  bearish_pct?: number | null;
  total_upvotes: number;
  trend_history?: number[];
}

export interface CryptoRawMentionItem extends RedditRawMentionItem {}

export interface CryptoRawMentionsResponse {
  symbol: string;
  period_days: number;
  count: number;
  results: CryptoRawMentionItem[];
}

export interface CryptoMarketSentiment {
  buzz_score: number | null;
  trend?: 'rising' | 'falling' | 'stable' | null;
  mentions: number;
  unique_posts: number;
  subreddit_count: number;
  total_upvotes: number;
  /** Number of crypto symbols with activity in the selected period. */
  active_symbols: number;
  /** @deprecated Use active_symbols. Both fields carry the same value. */
  active_tickers: number;
  sentiment_score?: number | null;
  positive_count: number;
  negative_count: number;
  neutral_count: number;
  bullish_pct: number | null;
  bearish_pct: number | null;
  trend_history?: number[];
  drivers?: CryptoMarketSentimentDriver[];
}

export interface CryptoMarketSentimentDriver {
  symbol: string;
  mentions: number;
  buzz_score: number | null;
  sentiment_score?: number | null;
}

export interface CryptoStatsResponse {
  total_mentions: number;
  unique_tokens: number;
  mentions_today?: number;
  unique_tokens_today?: number;
  supported_tokens: number;
}

// ── Internal HTTP client ────────────────────────────────────────────

type QueryParams = Record<string, string | number | undefined>;

type PeriodOptions = {
  from?: string;
  to?: string;
  days?: number;
};

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function formatValidationLocation(loc: unknown): string {
  if (Array.isArray(loc)) {
    return loc.map(String).join('.');
  }
  return loc === undefined || loc === null ? '' : String(loc);
}

function formatErrorDetail(detail: unknown): string {
  if (typeof detail === 'string' && detail.trim()) {
    return detail.trim();
  }

  if (Array.isArray(detail)) {
    const messages = detail
      .map((item) => {
        if (!isRecord(item)) return null;
        const message = item.msg ?? item.message ?? item.error;
        if (typeof message !== 'string' || !message.trim()) return null;
        const location = formatValidationLocation(item.loc);
        return location ? `${location}: ${message.trim()}` : message.trim();
      })
      .filter((message): message is string => Boolean(message));
    if (messages.length > 0) {
      return messages.join('; ');
    }
  }

  if (isRecord(detail)) {
    for (const key of ['message', 'error', 'detail']) {
      const value = detail[key];
      if (typeof value === 'string' && value.trim()) {
        return value.trim();
      }
    }
  }

  return JSON.stringify(detail);
}

function periodParams(options: PeriodOptions): QueryParams {
  return {
    from: options.from,
    to: options.to,
    days: options.days,
  };
}

class HttpClient {
  private baseUrl: string;
  private apiKey: string;
  private timeout: number;

  constructor(baseUrl: string, apiKey: string, timeout: number) {
    this.baseUrl = baseUrl.replace(/\/+$/, '');
    this.apiKey = apiKey;
    this.timeout = timeout;
  }

  async get<T>(path: string, params?: QueryParams): Promise<T> {
    const url = new URL(`${this.baseUrl}${path}`);

    if (params) {
      for (const [key, value] of Object.entries(params)) {
        if (value !== undefined) {
          url.searchParams.set(key, String(value));
        }
      }
    }

    const response = await fetch(url.toString(), {
      method: 'GET',
      headers: {
        'X-API-Key': this.apiKey,
        'Accept': 'application/json',
      },
      signal: AbortSignal.timeout(this.timeout),
    });

    if (!response.ok) {
      let detail: string;
      let payload: unknown;
      try {
        payload = await response.json();
        detail = isRecord(payload) && 'detail' in payload
          ? formatErrorDetail(payload.detail)
          : JSON.stringify(payload);
      } catch {
        detail = response.statusText || `HTTP ${response.status}`;
      }
      throw new ApiError(response.status, detail, payload);
    }

    return response.json() as Promise<T>;
  }

  async post<T>(path: string, body: unknown): Promise<T> {
    const url = new URL(`${this.baseUrl}${path}`);
    const response = await fetch(url.toString(), {
      method: 'POST',
      headers: {
        'X-API-Key': this.apiKey,
        'Accept': 'application/json',
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(body),
      signal: AbortSignal.timeout(this.timeout),
    });

    if (!response.ok) {
      let detail: string;
      let payload: unknown;
      try {
        payload = await response.json();
        detail = isRecord(payload) && 'detail' in payload
          ? formatErrorDetail(payload.detail)
          : JSON.stringify(payload);
      } catch {
        detail = response.statusText || `HTTP ${response.status}`;
      }
      throw new ApiError(response.status, detail, payload);
    }

    return response.json() as Promise<T>;
  }
}

// ── Platform namespaces ─────────────────────────────────────────────

class PlatformNamespace {
  protected http: HttpClient;
  protected prefix: string;

  constructor(http: HttpClient, prefix: string) {
    this.http = http;
    this.prefix = prefix;
  }

  protected request<T>(path: string, params?: QueryParams): Promise<T> {
    return this.http.get<T>(`${this.prefix}${path}`, params);
  }
}

export class RedditNamespace extends PlatformNamespace {
  /** @internal */
  constructor(http: HttpClient) {
    super(http, '/reddit/stocks/v1');
  }

  /** Get trending stocks on Reddit. */
  async trending(options: TrendingOptions = {}): Promise<TrendingStock[]> {
    return this.request('/trending', {
      ...periodParams(options),
      limit: options.limit,
      offset: options.offset,
      type: options.type,
    });
  }

  /** Get daily Reddit tickers by subreddit, oldest UTC day first. */
  async trendingSubredditTickers(options: SubredditTrendingOptions = {}): Promise<RedditSubredditTickerDay[]> {
    return this.request('/trending/subreddits/tickers', {
      ...periodParams(options),
      limit: options.limit,
      offset: options.offset,
      subreddits: options.subreddits,
    });
  }

  /** Get trending sectors on Reddit. */
  async trendingSectors(options: TrendingGroupOptions = {}): Promise<TrendingSector[]> {
    return this.request('/trending/sectors', {
      ...periodParams(options),
      limit: options.limit,
      offset: options.offset,
    });
  }

  /** Get trending countries on Reddit. */
  async trendingCountries(options: TrendingGroupOptions = {}): Promise<TrendingCountry[]> {
    return this.request('/trending/countries', {
      ...periodParams(options),
      limit: options.limit,
      offset: options.offset,
    });
  }

  /** Get Reddit sentiment for a stock ticker without a dollar sign. */
  async stock(ticker: string, options: StockOptions = {}): Promise<StockSentiment> {
    return this.request(`/stock/${encodeURIComponent(ticker)}`, {
      ...periodParams(options),
    });
  }

  /** Get raw Reddit mentions for a specific stock ticker. */
  async mentions(ticker: string, options: RawMentionsOptions = {}): Promise<RedditRawMentionsResponse> {
    return this.request(`/stock/${encodeURIComponent(ticker)}/mentions`, {
      ...periodParams(options),
      limit: options.limit,
      offset: options.offset,
      include_inherited: options.includeInherited?.toString(),
    });
  }

  /** Get AI-generated explanation for a stock's trend. */
  async explain(ticker: string): Promise<StockExplanationResponse> {
    return this.request(`/stock/${encodeURIComponent(ticker)}/explain`);
  }

  /** Search for stocks by name or ticker. */
  async search(query: string, options: SearchOptions = {}): Promise<SearchResponse> {
    return this.request('/search', {
      q: query,
      limit: options.limit,
    });
  }

  /** Compare up to 10 distinct Reddit tickers, ignoring case. Entries with a $ get zero activity. */
  async compare(tickers: string[], options: CompareOptions = {}): Promise<CompareResponse> {
    return this.request('/compare', {
      tickers: tickers.join(','),
      ...periodParams(options),
    });
  }

  /** Get the service-level Reddit market sentiment snapshot. */
  async marketSentiment(options: MarketSentimentOptions = {}): Promise<RedditMarketSentiment> {
    return this.request('/market-sentiment', {
      ...periodParams(options),
    });
  }

  /** Get Reddit stock data statistics. */
  async stats(): Promise<RedditStatsResponse> {
    return this.request('/stats');
  }

  /** Get public Reddit stock service health. */
  async health(): Promise<HealthResponse> {
    return this.request('/health');
  }
}

export class NewsNamespace extends PlatformNamespace {
  /** @internal */
  constructor(http: HttpClient) {
    super(http, '/news/stocks/v1');
  }

  /** Get trending stocks from news. */
  async trending(options: NewsTrendingOptions = {}): Promise<NewsTrendingStock[]> {
    return this.request('/trending', {
      ...periodParams(options),
      limit: options.limit,
      offset: options.offset,
      type: options.type,
      source: options.source,
    });
  }

  /** Get trending sectors from news. */
  async trendingSectors(options: NewsTrendingGroupOptions = {}): Promise<NewsTrendingSector[]> {
    return this.request('/trending/sectors', {
      ...periodParams(options),
      limit: options.limit,
      offset: options.offset,
      source: options.source,
    });
  }

  /** Get trending countries from news. */
  async trendingCountries(options: NewsTrendingGroupOptions = {}): Promise<NewsTrendingCountry[]> {
    return this.request('/trending/countries', {
      ...periodParams(options),
      limit: options.limit,
      offset: options.offset,
      source: options.source,
    });
  }

  /** Look up News by company or ETF key or listing. Read the canonical ticker from the response. */
  async stock(ticker: string, options: StockOptions = {}): Promise<NewsStockSentiment> {
    return this.request(`/stock/${encodeURIComponent(ticker)}`, {
      ...periodParams(options),
    });
  }

  /** Get raw news mentions for a specific stock ticker. */
  async mentions(ticker: string, options: RawMentionsOptions = {}): Promise<NewsRawMentionsResponse> {
    return this.request(`/stock/${encodeURIComponent(ticker)}/mentions`, {
      ...periodParams(options),
      limit: options.limit,
      offset: options.offset,
    });
  }

  /** Get AI-generated explanation for a stock's news trend. */
  async explain(ticker: string): Promise<StockExplanationResponse> {
    return this.request(`/stock/${encodeURIComponent(ticker)}/explain`);
  }

  /** Search for stocks by name or ticker in news. */
  async search(query: string, options: SearchOptions = {}): Promise<SearchResponse<NewsSearchResultItem>> {
    return this.request('/search', {
      q: query,
      limit: options.limit,
    });
  }

  /** Compare News stocks. Aliases of the same company share a row. */
  async compare(tickers: string[], options: CompareOptions = {}): Promise<NewsCompareResponse> {
    return this.request('/compare', {
      tickers: tickers.join(','),
      ...periodParams(options),
    });
  }

  /** Get the service-level News market sentiment snapshot. */
  async marketSentiment(options: MarketSentimentOptions = {}): Promise<NewsMarketSentiment> {
    return this.request('/market-sentiment', {
      ...periodParams(options),
    });
  }

  /** Get news data statistics. */
  async stats(): Promise<NewsStatsResponse> {
    return this.request('/stats');
  }

  /** Get public news service health (no auth required on server side). */
  async health(): Promise<HealthResponse> {
    return this.request('/health');
  }
}

export class XNamespace extends PlatformNamespace {
  /** @internal */
  constructor(http: HttpClient) {
    super(http, '/x/stocks/v1');
  }

  /** Get trending stocks on X/Twitter. */
  async trending(options: TrendingOptions = {}): Promise<XTrendingStock[]> {
    return this.request('/trending', {
      ...periodParams(options),
      limit: options.limit,
      offset: options.offset,
      type: options.type,
    });
  }

  /** Get trending sectors on X/Twitter. */
  async trendingSectors(options: TrendingGroupOptions = {}): Promise<XTrendingSector[]> {
    return this.request('/trending/sectors', {
      ...periodParams(options),
      limit: options.limit,
      offset: options.offset,
    });
  }

  /** Get trending countries on X/Twitter. */
  async trendingCountries(options: TrendingGroupOptions = {}): Promise<XTrendingCountry[]> {
    return this.request('/trending/countries', {
      ...periodParams(options),
      limit: options.limit,
      offset: options.offset,
    });
  }

  /** Look up X by company or ETF key or listing. A request for GOOG can return GOOGL. */
  async stock(ticker: string, options: StockOptions = {}): Promise<XStockDetail> {
    return this.request(`/stock/${encodeURIComponent(ticker)}`, {
      ...periodParams(options),
    });
  }

  /** Get X mentions by key or listing. Use BRK for Berkshire share classes. */
  async mentions(ticker: string, options: RawMentionsOptions = {}): Promise<XRawMentionsResponse> {
    return this.request(`/stock/${encodeURIComponent(ticker)}/mentions`, {
      ...periodParams(options),
      limit: options.limit,
      offset: options.offset,
    });
  }

  /** Get AI-generated explanation for a stock's X/Twitter trend. */
  async explain(ticker: string): Promise<StockExplanationResponse> {
    return this.request(`/stock/${encodeURIComponent(ticker)}/explain`);
  }

  /** Search X by name or symbol. Current holders of a symbol precede former holders. */
  async search(query: string, options: SearchOptions = {}): Promise<XSearchResponse> {
    return this.request('/search', {
      q: query,
      limit: options.limit,
    });
  }

  /** Compare X stocks. Aliases of the same company share a row. */
  async compare(tickers: string[], options: CompareOptions = {}): Promise<XCompareResponse> {
    return this.request('/compare', {
      tickers: tickers.join(','),
      ...periodParams(options),
    });
  }

  /** Get the service-level X/Twitter market sentiment snapshot. */
  async marketSentiment(options: MarketSentimentOptions = {}): Promise<XMarketSentiment> {
    return this.request('/market-sentiment', {
      ...periodParams(options),
    });
  }

  /** Get X/Twitter data statistics. */
  async stats(): Promise<XStatsResponse> {
    return this.request('/stats');
  }

  /** Get public X/Twitter service health. */
  async health(): Promise<XHealthResponse> {
    return this.request('/health');
  }
}

export class PolymarketNamespace extends PlatformNamespace {
  /** @internal */
  constructor(http: HttpClient) {
    super(http, '/polymarket/stocks/v1');
  }

  /** Get trending stocks on Polymarket. */
  async trending(options: TrendingOptions = {}): Promise<PolymarketTrendingStock[]> {
    return this.request('/trending', {
      ...periodParams(options),
      limit: options.limit,
      offset: options.offset,
      type: options.type,
    });
  }

  /** Get trending sectors on Polymarket. */
  async trendingSectors(options: TrendingGroupOptions = {}): Promise<PolymarketTrendingSector[]> {
    return this.request('/trending/sectors', {
      ...periodParams(options),
      limit: options.limit,
      offset: options.offset,
    });
  }

  /** Get trending countries on Polymarket. */
  async trendingCountries(options: TrendingGroupOptions = {}): Promise<PolymarketTrendingCountry[]> {
    return this.request('/trending/countries', {
      ...periodParams(options),
      limit: options.limit,
      offset: options.offset,
    });
  }

  /** Look up Polymarket by company or ETF key or listing, such as BRK, GOOG or SAP.DE. */
  async stock(ticker: string, options: StockOptions = {}): Promise<PolymarketStockDetail> {
    return this.request(`/stock/${encodeURIComponent(ticker)}`, {
      ...periodParams(options),
    });
  }

  /** Get raw Polymarket snapshots for a Graph company or ETF key. */
  async mentions(ticker: string, options: RawMentionsOptions = {}): Promise<PolymarketRawMentionsResponse> {
    return this.request(`/stock/${encodeURIComponent(ticker)}/mentions`, {
      ...periodParams(options),
      limit: options.limit,
      offset: options.offset,
    });
  }

  /** Search for stocks by name or ticker on Polymarket. */
  async search(query: string, options: SearchOptions = {}): Promise<PolymarketSearchResponse> {
    return this.request('/search', {
      q: query,
      limit: options.limit,
    });
  }

  /** Compare Polymarket stocks. Aliases of the same company share a row. */
  async compare(tickers: string[], options: CompareOptions = {}): Promise<PolymarketCompareResponse> {
    return this.request('/compare', {
      tickers: tickers.join(','),
      ...periodParams(options),
    });
  }

  /** Get the service-level Polymarket market sentiment snapshot. */
  async marketSentiment(options: MarketSentimentOptions = {}): Promise<PolymarketMarketSentiment> {
    return this.request('/market-sentiment', {
      ...periodParams(options),
    });
  }

  /** Get Polymarket data statistics. */
  async stats(): Promise<PolymarketStatsResponse> {
    return this.request('/stats');
  }

  /** Get public Polymarket service health. */
  async health(): Promise<PolymarketHealthResponse> {
    return this.request('/health');
  }
}

export class RedditCryptoNamespace extends PlatformNamespace {
  /** @internal */
  constructor(http: HttpClient) {
    super(http, '/reddit/crypto/v1');
  }

  /** Get trending crypto tokens on Reddit. */
  async trending(options: TrendingGroupOptions = {}): Promise<CryptoTrendingToken[]> {
    return this.request('/trending', {
      ...periodParams(options),
      limit: options.limit,
      offset: options.offset,
    });
  }

  /** Get daily Reddit tokens by subreddit, oldest UTC day first. */
  async trendingSubredditTokens(options: SubredditTrendingOptions = {}): Promise<CryptoSubredditTokenDay[]> {
    return this.request('/trending/subreddits/tokens', {
      ...periodParams(options),
      limit: options.limit,
      offset: options.offset,
      subreddits: options.subreddits,
    });
  }

  /** Get sentiment for a specific crypto token. */
  async token(symbol: string, options: StockOptions = {}): Promise<CryptoTokenSentiment> {
    return this.request(`/token/${encodeURIComponent(symbol)}`, {
      ...periodParams(options),
    });
  }

  /** Get raw Reddit mentions for a specific crypto token. */
  async mentions(symbol: string, options: RawMentionsOptions = {}): Promise<CryptoRawMentionsResponse> {
    return this.request(`/token/${encodeURIComponent(symbol)}/mentions`, {
      ...periodParams(options),
      limit: options.limit,
      offset: options.offset,
      include_inherited: options.includeInherited?.toString(),
    });
  }

  /** Search crypto tokens by symbol, name, or alias. */
  async search(query: string, options: SearchOptions = {}): Promise<CryptoSearchResponse> {
    return this.request('/search', {
      q: query,
      limit: options.limit,
    });
  }

  /** Compare up to 10 distinct tokens, ignoring case. Entries with a $ get zero activity. */
  async compare(symbols: string[], options: CompareOptions = {}): Promise<CryptoCompareResponse> {
    return this.request('/compare', {
      symbols: symbols.join(','),
      ...periodParams(options),
    });
  }

  /** Get the service-level Reddit Crypto market sentiment snapshot. */
  async marketSentiment(options: MarketSentimentOptions = {}): Promise<CryptoMarketSentiment> {
    return this.request('/market-sentiment', {
      ...periodParams(options),
    });
  }

  /** Get Reddit crypto data statistics. */
  async stats(): Promise<CryptoStatsResponse> {
    return this.request('/stats');
  }

  /** Get public Reddit crypto service health. */
  async health(): Promise<CryptoHealthResponse> {
    return this.request('/health');
  }
}

export class SentimentNamespace {
  private http: HttpClient;

  /** @internal */
  constructor(http: HttpClient) {
    this.http = http;
  }

  /** Analyze one finance or trading text with the direct Finance Sentiment API. */
  async analyze(text: string, options: SentimentAnalyzeOptions = {}): Promise<SentimentAnalyzeResponse> {
    return this.http.post('/sentiment/v1/analyze', { text, target: options.target });
  }
}

// ── Client ──────────────────────────────────────────────────────────

export class AdanosClient {
  readonly news: NewsNamespace;
  readonly reddit: RedditNamespace;
  readonly crypto: RedditCryptoNamespace;
  readonly redditCrypto: RedditCryptoNamespace;
  readonly x: XNamespace;
  readonly polymarket: PolymarketNamespace;
  readonly sentiment: SentimentNamespace;
  private readonly http: HttpClient;

  /**
   * Create a new Adanos Market Sentiment API client.
   *
   * @param options.apiKey - Your API key (`adanos_api_key_here`).
   * @param options.baseUrl - API base URL. Default: `https://api.adanos.com`.
   * @param options.timeout - Request timeout in ms. Default: 30000.
   */
  constructor(options: ClientOptions) {
    const baseUrl = options.baseUrl ?? 'https://api.adanos.com';
    const timeout = options.timeout ?? 30_000;
    const http = new HttpClient(baseUrl, options.apiKey, timeout);
    this.http = http;

    this.news = new NewsNamespace(http);
    this.reddit = new RedditNamespace(http);
    this.crypto = new RedditCryptoNamespace(http);
    this.redditCrypto = this.crypto;
    this.x = new XNamespace(http);
    this.polymarket = new PolymarketNamespace(http);
    this.sentiment = new SentimentNamespace(http);
  }

  /** Get aggregate API health across all public market sentiment services. */
  async health(): Promise<RootHealthResponse> {
    return this.http.get('/health');
  }
}

export const StockSentimentClient = AdanosClient;
