# finance-sentiment

[![npm version](https://img.shields.io/npm/v/finance-sentiment.svg)](https://www.npmjs.com/package/finance-sentiment)

`finance-sentiment` is the public TypeScript SDK for the [Adanos Market Sentiment API](https://adanos.com/docs).

It gives you typed access to:
- Reddit stock sentiment
- News sentiment and source-filtered rankings
- X/Twitter stock sentiment
- Polymarket stock activity and market attention
- Reddit crypto token sentiment
- Direct finance text sentiment analysis

Links:
- Source: https://github.com/adanos-software/adanos-ts-sdk
- npm: https://www.npmjs.com/package/finance-sentiment
- API docs: https://adanos.com/docs
- Homepage: https://adanos.com

Package and import:
- npm package: `finance-sentiment`
- Primary client: `AdanosClient`
- Compatibility alias: `StockSentimentClient`

## Install

```bash
npm install finance-sentiment
```

## Quick Start

```typescript
import { AdanosClient } from "finance-sentiment";

const client = new AdanosClient({ apiKey: "adanos_api_key_here" });

const trending = await client.reddit.trending({ limit: 10 });
const tsla = await client.reddit.stock("TSLA");
const explanation = await client.reddit.explain("TSLA");
const health = await client.health();
const direct = await client.sentiment.analyze("TSLA looks like a short squeeze setup");

console.log(trending[0].ticker);
console.log(tsla.buzz_score);
console.log(explanation.explanation);
console.log(health.summary.healthy);
console.log(direct.sentiment_label);
```

## Reddit subreddit history

Each result represents one asset in one subreddit on one UTC day. Pass up to 25 comma-separated subreddit names. Use `limit` and `offset` to page through rows ordered by date, subreddit and asset. History before the first available UTC day returns HTTP 422.

```typescript
const options = { from: "2026-12-05", to: "2026-12-05", subreddits: "wallstreetbets", limit: 10 };
const stocks = await client.reddit.trendingSubredditTickers(options);
const tokens = await client.crypto.trendingSubredditTokens({ ...options, subreddits: "cryptocurrency" });
```

## API 1.60.1 compatibility

X, News and Polymarket now use the same ticker for a company. A listing such as `GOOG` can return `GOOGL`. Use the response's `ticker` for later requests. Search also finds former symbols such as `BK` for `BNY` and lists the current holder first. News and Polymarket stock details also include `type` (`stock` or `etf`).

- Use `BRK` for Berkshire on these three services. Share classes such as `BRK.B` return HTTP 422. Reddit Stocks still accepts share classes.
- Listings work with or without a [country suffix](https://adanos.com/ticker-database/country-suffixes/), for example `SAP.DE`. Unknown or ambiguous symbols return 404 on detail and mentions. A temporary lookup failure returns 503.
- Compare allows ten distinct spellings, ignoring case. `GOOG` and `goog` count once. `GOOG` and `GOOGL` count twice and share one result. Match rows by ticker.
- Send `TSLA` or `BTC` without a `$`. The SDK passes symbols through. A `$` anywhere in a ticker or token path returns 422. Compare gives that entry a zero-activity row. Search still ignores `$`.

If you stored X tickers before API 1.60, search by company name to refresh them. For example, Airbus now uses `AIR.PA`. Refresh saved X history after the recount. Market Buzz now estimates the rest of the current UTC day from comparable weekdays or weekend days.

With strict null checks, check `buzz_score` for `null` before doing arithmetic. A score of zero is a value. Compare and market responses can omit `trend_history`, and market responses can omit `drivers`.

## API 1.57.0 behavior

API 1.57.0 reports Buzz independently of sentiment. Compare Buzz within the same API version. Stored daily values can still use the earlier formula. Trending without qualifying rows returns an empty list. A null sentiment score or share means the API has no rating for that result. News can also return null scores and labels for individual mentions. Health counters can be null. X exposes `unique_authors` on trending, detail and compare. On Reddit Crypto `/market-sentiment`, read `active_symbols` for the number of active symbols. The deprecated `active_tickers` alias stays in the response with the same value.

Search accepts 1 to 100 characters and matches single characters against exact symbols only. The maximum pagination offset is 2,147,483,647. Raw mentions return HTTP 404 for unsupported Reddit or X assets. For temporary lookup failures, handle HTTP 503.

## What You Can Do

- Rank trending stocks across Reddit, News, X, and Polymarket
- Track Reddit crypto token sentiment and raw mention rows
- Pull service-level market sentiment snapshots across every stock namespace
- Check aggregate API health and per-service health/statistics
- Pull detailed ticker reports for a configurable lookback window
- Search and compare tickers across datasets
- Generate AI-written explanations for Reddit, X and News stock trends
- Use the same client shape across all supported stock datasets

## Namespaces

- `client.reddit.*` for Reddit Stocks
- `client.news.*` for News Stocks
- `client.x.*` for X/Twitter Stocks
- `client.polymarket.*` for Polymarket Stocks
- `client.crypto.*` for Reddit Crypto
- `client.redditCrypto.*` is an alias for `client.crypto.*`
- `client.sentiment.*` for direct finance text sentiment
- `client.health()` for aggregate API health

## Examples

### Reddit Stocks

```typescript
import { AdanosClient } from "finance-sentiment";

const client = new AdanosClient({ apiKey: "adanos_api_key_here" });

const trending = await client.reddit.trending({ limit: 10 });
const sectors = await client.reddit.trendingSectors({ limit: 10 });
const countries = await client.reddit.trendingCountries({ limit: 10 });
const tsla = await client.reddit.stock("TSLA");
const explanation = await client.reddit.explain("TSLA");
const results = await client.reddit.search("Tesla", { limit: 10 });
const comparison = await client.reddit.compare(["TSLA", "AAPL", "MSFT"]);
const market = await client.reddit.marketSentiment();
```

### News

```typescript
import { AdanosClient } from "finance-sentiment";

const client = new AdanosClient({ apiKey: "adanos_api_key_here" });

const trending = await client.news.trending({ source: "reuters" });
const sectors = await client.news.trendingSectors({ source: "reuters" });
const countries = await client.news.trendingCountries({ source: "reuters" });
const nvda = await client.news.stock("NVDA");
const explanation = await client.news.explain("NVDA");
const results = await client.news.search("Nvidia", { limit: 10 });
const comparison = await client.news.compare(["NVDA", "AAPL"]);
const market = await client.news.marketSentiment();
const stats = await client.news.stats();
const health = await client.news.health();
```

### X/Twitter

```typescript
import { AdanosClient } from "finance-sentiment";

const client = new AdanosClient({ apiKey: "adanos_api_key_here" });

const trending = await client.x.trending({ limit: 20 });
const sectors = await client.x.trendingSectors({ limit: 10 });
const countries = await client.x.trendingCountries({ limit: 10 });
const nvda = await client.x.stock("NVDA");
const explanation = await client.x.explain("NVDA");
const results = await client.x.search("Nvidia", { limit: 10 });
const comparison = await client.x.compare(["NVDA", "AMD"]);
const market = await client.x.marketSentiment();
const stats = await client.x.stats();
const health = await client.x.health();
```

### Polymarket

```typescript
import { AdanosClient } from "finance-sentiment";

const client = new AdanosClient({ apiKey: "adanos_api_key_here" });

const trending = await client.polymarket.trending({ limit: 20, type: "stock" });
const sectors = await client.polymarket.trendingSectors({ limit: 10 });
const countries = await client.polymarket.trendingCountries({ limit: 10 });
const aapl = await client.polymarket.stock("AAPL");
const results = await client.polymarket.search("Apple", { limit: 10 });
const comparison = await client.polymarket.compare(["AAPL", "TSLA"]);
const market = await client.polymarket.marketSentiment();
const stats = await client.polymarket.stats();
const health = await client.polymarket.health();
```

### Reddit Crypto

```typescript
import { AdanosClient } from "finance-sentiment";

const client = new AdanosClient({ apiKey: "adanos_api_key_here" });

const trending = await client.crypto.trending({ limit: 20 });
const btc = await client.crypto.token("BTC");
const mentions = await client.crypto.mentions("BTC", { from: "2026-05-01", to: "2026-05-07", limit: 10, offset: 10 });
const results = await client.crypto.search("bitcoin", { limit: 10 });
const comparison = await client.crypto.compare(["BTC", "ETH"]);
const market = await client.crypto.marketSentiment();
const stats = await client.crypto.stats();
const health = await client.crypto.health();
```

Polymarket keeps separate keys for ETFs. A `null` comparison score means the score is unavailable. Raw `strike_price` is `null` for company-value or reported-figure thresholds, such as market capitalization or capex.

Polymarket semantics:
- `buzz_score` is activity-first and optimized for current market attention
- `total_liquidity` is a windowed signal over the selected period
- `current_market_count` is the live-only active-market breadth; `market_count` remains the selected-window breadth
- `unique_traders` can be `null` when retained wallet-level trades do not fully cover the requested window
- `pulse` on `stock()` provides a compact current interpretation; use its evidence and warnings as data-quality context
- `top_mentions` on `stock()` are representative sentiment evidence, with directional markets prioritized

Across platforms, each `trend_history` value represents its own UTC calendar day. The final value for a live window describes the current partial UTC day and is not expected to equal the top-level period `buzz_score`.

## Available Methods

### `client`

| Method | Description |
|--------|-------------|
| `health()` | Aggregate API health across all public market sentiment services |

### `client.reddit.*`

| Method | Description |
|--------|-------------|
| `trending({ from, to, days, limit, offset, type })` | Trending stocks by buzz score |
| `trendingSectors({ from, to, days, limit, offset })` | Trending sectors |
| `trendingCountries({ from, to, days, limit, offset })` | Trending countries |
| `stock(ticker, { from, to, days })` | Detailed sentiment for a ticker |
| `mentions(ticker, { from, to, days, limit, offset, includeInherited })` | Raw Reddit mention rows |
| `explain(ticker)` | AI-generated trend explanation |
| `search(query, { limit })` | Search stocks by name or ticker with API-managed recent summaries |
| `compare(tickers, { from, to, days })` | Compare up to 10 distinct ticker spellings |
| `marketSentiment({ from, to, days })` | Service-level Reddit market sentiment snapshot |
| `stats()` | Dataset statistics |
| `health()` | Public service health |

Period options: use `from` and `to` as `YYYY-MM-DD` inclusive UTC dates for reproducible windows. `days` remains available as a legacy shorthand for v1 compatibility. The API returns `422` if `from`, `to`, and `days` are all sent together. Responses keep `period_days`; retain requested dates client-side if you need them later. Search endpoints are the exception: they accept only `limit` and use the API-managed recent summary window.

### `client.news.*`

| Method | Description |
|--------|-------------|
| `trending({ from, to, days, limit, offset, type, source })` | Trending stocks from news |
| `trendingSectors({ from, to, days, limit, offset, source })` | Trending sectors from news |
| `trendingCountries({ from, to, days, limit, offset, source })` | Trending countries from news |
| `stock(ticker, { from, to, days })` | Detailed news sentiment for a ticker |
| `mentions(ticker, { from, to, days, limit, offset })` | Raw news mention rows |
| `explain(ticker)` | AI-generated explanation from news context |
| `search(query, { limit })` | Search stocks in the news dataset with API-managed recent summaries |
| `compare(tickers, { from, to, days })` | Compare up to 10 distinct ticker spellings in news |
| `marketSentiment({ from, to, days })` | Service-level News market sentiment snapshot |
| `stats()` | News dataset statistics |
| `health()` | Public news service health |

### `client.x.*`

| Method | Description |
|--------|-------------|
| `trending({ from, to, days, limit, offset, type })` | Trending stocks on X/Twitter |
| `trendingSectors({ from, to, days, limit, offset })` | Trending sectors |
| `trendingCountries({ from, to, days, limit, offset })` | Trending countries |
| `stock(ticker, { from, to, days })` | Detailed X/Twitter sentiment |
| `mentions(ticker, { from, to, days, limit, offset })` | Raw X/Twitter mention rows |
| `explain(ticker)` | AI-generated explanation from X/Twitter context |
| `search(query, { limit })` | Search stocks with API-managed recent summaries |
| `compare(tickers, { from, to, days })` | Compare stocks |
| `marketSentiment({ from, to, days })` | Service-level X/Twitter market sentiment snapshot |
| `stats()` | Dataset statistics |
| `health()` | Public service health |

### `client.polymarket.*`

| Method | Description |
|--------|-------------|
| `trending({ from, to, days, limit, offset, type })` | Trending stocks on Polymarket with activity-first buzz and windowed liquidity |
| `trendingSectors({ from, to, days, limit, offset })` | Trending sectors |
| `trendingCountries({ from, to, days, limit, offset })` | Trending countries |
| `stock(ticker, { from, to, days })` | Detailed Polymarket activity, sentiment, and relevance-sorted market questions |
| `mentions(ticker, { from, to, days, limit, offset })` | Raw Polymarket market snapshots |
| `search(query, { limit })` | Search stocks with API-managed recent summaries |
| `compare(tickers, { from, to, days })` | Compare stocks with windowed Polymarket activity signals |
| `marketSentiment({ from, to, days })` | Service-level Polymarket market sentiment snapshot |
| `stats()` | Dataset statistics |
| `health()` | Public service health |

### `client.crypto.*`

| Method | Description |
|--------|-------------|
| `trending({ from, to, days, limit, offset })` | Trending Reddit crypto tokens |
| `token(symbol, { from, to, days })` | Detailed token sentiment and buzz |
| `mentions(symbol, { from, to, days, limit, offset, includeInherited })` | Raw Reddit crypto mention rows |
| `search(query, { limit })` | Search tokens by symbol or name with API-managed recent summaries and market cap metadata |
| `compare(symbols, { from, to, days })` | Compare multiple tokens |
| `marketSentiment({ from, to, days })` | Service-level Reddit Crypto market sentiment snapshot |
| `stats()` | Dataset statistics |
| `health()` | Public service health |

### `client.sentiment.*`

| Method | Description |
|--------|-------------|
| `analyze(text, { target })` | Analyze financial text, optionally for a company name or ticker. Requires a Professional account. |

`target` is optional and nullable, with a maximum length of 100 characters. The company should appear in the text. A company name works best.

```typescript
const result = await client.sentiment.analyze(
  "Goldman Sachs cuts Apple price target",
  { target: "Apple" },
);
console.log(result.components.model_score);
```

`components.model_score` is optional and nullable. It contains the raw model score. `sentiment_score` uses the shared sentiment scale. The legacy component fields remain available and are deprecated.

## Error Handling

All non-2xx responses throw an `ApiError`:

```typescript
import { AdanosClient, ApiError } from "finance-sentiment";

const client = new AdanosClient({ apiKey: "adanos_api_key_here" });

try {
  await client.reddit.trending();
} catch (error) {
  if (error instanceof ApiError) {
    console.error(`API error ${error.status}: ${error.detail}`);
  }
}
```

## Authentication and Configuration

Get your API key at [adanos.com](https://adanos.com).

```typescript
import { AdanosClient } from "finance-sentiment";

const client = new AdanosClient({
  apiKey: "adanos_api_key_here",
  baseUrl: "https://api.adanos.com",
  timeout: 60_000,
});
```

The default host is `https://api.adanos.com`. You can keep an explicit `https://api.adanos.org` base URL or a custom gateway URL. Endpoint paths and authentication stay the same.

News stock methods accept a single company ticker, including an exchange suffix such as `ABX.DE`. A valid unknown ticker returns HTTP 404. Compare preserves zero-mention company rows. Metadata such as exchange or sector can be empty. Raw `created_utc` timestamps are UTC strings ending in `Z`. Reddit Crypto upvote totals can be negative.

Contributor metrics expose `mentions`, nullable `sentiment_score`, and nullable `buzz_score`. The `count` alias remains available and is deprecated. Sector and country results expose daily `trend_history`. Polymarket top mentions expose nullable `buzz_score`.

## Rate Limits

| Tier | Monthly Requests | Burst Limit |
|------|------------------|-------------|
| Free | 250 | 100/min |
| Hobby | 250,000 | 1000/min |
| Professional | 2,500,000 | 1000/min |

Successful protected responses include rate-limit headers.

## Requirements

- Node.js `>=18`
- ESM and CJS consumers supported
- Works in Bun and modern runtimes with `fetch`

## Migration from `social-stock-sentiment`

Version `1.0.0` starts the new `finance-sentiment` package line and promotes `AdanosClient` as the primary public client name.

Old:

```bash
npm install social-stock-sentiment
```

```typescript
import { StockSentimentClient } from "social-stock-sentiment";
```

New:

```bash
npm install finance-sentiment
```

```typescript
import { AdanosClient } from "finance-sentiment";
```

`StockSentimentClient` remains available as a compatibility alias.

## License

MIT

MIT
