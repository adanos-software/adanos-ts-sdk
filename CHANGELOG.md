# Changelog

All notable changes to the Adanos TypeScript SDK will be documented in this file.

Format: [Keep a Changelog](https://keepachangelog.com/en/1.1.0/)
Versioning: [Semantic Versioning](https://semver.org/spec/v2.0.0.html)

## [Unreleased]

### Deprecated

- `days`. Use `from` and `to` instead. `days` works until API 2.0.0. Editors now show it as deprecated.

## [2.10.1] - 2026-12-30

### Fixed

- Response types now allow `buzz_score` to be `null` when a score is unavailable. A score of `0` remains a valid result.
- Comparison and market responses can omit `trend_history`, and market responses can omit `drivers`. X stock details can omit `found`.
- Polymarket search results can omit `aliases`, and Polymarket market sentiment can omit `unique_traders`.

### Upgrading

- With `strictNullChecks`, guard scores before arithmetic and use a fallback such as `market.drivers ?? []` when iterating. These type corrections may require changes in your code.
- On API 1.60.1, X, News and Polymarket can return one `GOOGL` row for `GOOG` and `GOOGL`. Match comparison rows by `ticker`.

## [2.10.0] - 2026-12-22

- Expose the optional `type` field on News and Polymarket stock detail.
- Cover country-qualified listings and canonical ticker responses on API 1.58.2.

## [2.9.0] - 2026-12-06

- Add daily subreddit history for Reddit Stocks and Reddit Crypto.
- Align nullable sentiment and health counters with API 1.57.0. With `strictNullChecks`, check affected response values for `null` before use.
- Expose X `unique_authors` and Reddit Crypto `active_symbols`. The deprecated Crypto `active_tickers` alias stays available.

## [2.8.1] - 2026-11-16

### Changed
- Align Polymarket documentation and typed compare responses with API `1.55.0`, including Graph company/ETF keys, required nullable `buzz_score`, and optional `trend_history`.
- Add HTTP and exported-type regressions for Graph keys, errors, and nullable metrics.

## [2.8.0] - 2026-10-13

### Added
- Added optional company `target` options to direct sentiment analysis and optional nullable `components.model_score`.
- Added contributor `mentions`, sentiment and buzz metrics, group `trend_history`, and Polymarket top-mention `buzz_score` to response types.

### Changed
- Updated defaults and website links for API `1.54.0` to `api.adanos.com` and `adanos.com`. Explicit `.org` and custom base URLs remain supported.
- Deprecated legacy sentiment components and contributor `count` aliases without removing them.

## [2.7.0] - 2026-08-09

### Added
- Synced typed response coverage with Adanos Market Sentiment API `1.49.0`, including Polymarket ticker `pulse`, daily bullish/bearish percentages, and structured compare/unsupported-asset errors.

### Changed
- Polymarket market-level `unique_traders` is nullable when retained wallet-level trades do not cover the requested window.
- X/Twitter trending `trend` now uses the documented `rising` / `falling` / `stable` union.
- Documented stable per-UTC-day `trend_history` semantics from API `1.48.1`.

## [2.6.0] - 2026-06-23

### Added
- Added `client.sentiment.analyze()` for `POST /sentiment/v1/analyze`.
- Added Polymarket `market_status` fields on stock detail `top_mentions[]` and raw mention rows.
- Added Polymarket `/stats` `open_markets_current`, `open_tickers_current`, `traded_markets_today`, and `traded_tickers_today`.

### Changed
- Synced typed client coverage with Adanos Market Sentiment API `1.44.0`.
- Removed X/Twitter `daily_trend[].avg_rank` and Polymarket `/stats.unique_tickers_today` from public response types.

## [2.5.0] - 2026-05-31

### Added
- Synced typed client coverage with Adanos Market Sentiment API `1.40.0`.
- Added exported `InvalidPeriodErrorResponse` types for structured 422 period-window errors.
- Added `XTopAuthor` and `XStockDetail.top_authors` for X/Twitter contributor metrics.

## [2.4.0] - 2026-05-25

### Changed
- Synced typed client coverage with Adanos Market Sentiment API `1.39.0`.
- Removed `from`, `to`, and `days` from all `search()` option types; search endpoints now accept only `limit` and return API-managed recent summary windows.
- Removed compacted search summary fields that API `1.38.0` no longer returns.
- Removed `is_validated` from X/Twitter trending and stock detail response types.

## [2.3.1] - 2026-05-21

### Fixed
- Format API 422 error details from object and validation-list payloads as readable `ApiError.detail` strings.
- Preserve raw API error responses on `ApiError.payload` for callers that need structured error metadata.

## [2.3.0] - 2026-05-21

### Added
- Synced typed client coverage with Adanos Market Sentiment API `1.37.0`.
- Added `from` / `to` period options across Reddit Stocks, Reddit Crypto, X/Twitter Stocks, News Stocks, Polymarket Stocks, and raw mention helpers.

### Changed
- Updated exported `/stats` response types for API `1.36.0` compact standardized stats payloads, including removed legacy stats fields and renamed platform-specific counters.
- Documented `days` as a legacy v1-compatible shorthand while keeping it supported.

## [2.2.0] - 2026-05-19

### Added
- Synced typed client coverage with Adanos Market Sentiment API `1.34.0`.
- Added `client.health()` for root API health.
- Added raw mention `offset` support across Reddit Stocks, News Stocks, X/Twitter Stocks, Polymarket Stocks, and Reddit Crypto.
- Added typed Polymarket `current_market_count` live active-market breadth fields.
- Added stricter X/Twitter compare/search, platform stats/health, and Reddit Crypto response types.

## [2.1.0] - 2026-04-29

### Added
- Added raw `mentions()` helpers for Reddit Stocks, News Stocks, X/Twitter Stocks, Polymarket Stocks, and Reddit Crypto.
- Added the Reddit Crypto namespace with trending, token, mentions, search, compare, market sentiment, stats, and health helpers.
- Added missing stock-platform `stats()` and `health()` helpers.

## [2.0.0] - 2026-04-20

### Breaking
- Removed response type fields for API aliases removed in API `1.25.0`: `total_mentions` on detail responses, `sentiment` on daily trend and compare responses, and `upvotes` on compare responses. Use `mentions`, `sentiment_score`, and `total_upvotes`.

## [1.3.0] - 2026-04-12

### Added
- Added `client.x.explain()` for the X/Twitter stock explanation endpoint.

## [1.2.0] - 2026-03-27

### Added
- Added `marketSentiment()` across Reddit, News, X, and Polymarket namespaces with typed service-level response objects.

### Changed
- Renamed package metadata and docs from `Adanos Finance Sentiment API` to `Adanos Market Sentiment API`.

## [1.1.0] - 2026-03-19

### Added
- Search methods now support `days` and `limit` across Reddit, News, X, Crypto, and Polymarket.
- Search result types now expose the compact `summary` object returned by the live API.

### Changed
- Compare response types now match the enriched `/compare` contract, including `trend`, `trend_history`, `sentiment_score`, and platform-specific activity fields.
- Detail response types now prefer canonical `mentions` and keep `total_mentions` only as a legacy alias where the API still exposes it.
- `daily_trend` types now expose canonical `sentiment_score` alongside the deprecated `sentiment` alias.

## [1.0.0] - 2026-03-16

### Added
- First public release of `finance-sentiment` as the standalone TypeScript SDK for the Adanos Finance Sentiment API.
- Standalone CI workflow for typecheck, tests, build, and package smoke install.
- Standalone npm publish workflow for release-driven publishing from this repository.

### Changed
- Renamed the npm package from `social-stock-sentiment` to `finance-sentiment`.
- Added `AdanosClient` as the primary public client entry point.
- Kept `StockSentimentClient` as a compatibility alias.
- Updated package metadata to point to the public repository, docs, and homepage.

### Migration
- Replace `npm install social-stock-sentiment` with `npm install finance-sentiment`.
- Replace `import { StockSentimentClient } from "social-stock-sentiment"` with `import { AdanosClient } from "finance-sentiment"`.
