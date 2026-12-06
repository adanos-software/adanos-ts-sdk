import type {
  CryptoMarketSentiment, CryptoTrendingToken, NewsTopMention, NewsTrendingSector,
  TrendingStock, XCompareStockItem, XHealthResponse, XStockDetail, XTrendingStock,
} from '../src/index.js';

const unrated: [
  TrendingStock['bullish_pct'], CryptoTrendingToken['sentiment_score'],
  NewsTrendingSector['bearish_pct'], NewsTopMention['sentiment_label'],
  XHealthResponse['total_mentions'],
] = [null, null, null, null, null];
const counts: [
  CryptoMarketSentiment['active_symbols'], XTrendingStock['unique_authors'],
  XStockDetail['unique_authors'], XCompareStockItem['unique_authors'],
] = [4, 3, null, 0];
void unrated;
void counts;
