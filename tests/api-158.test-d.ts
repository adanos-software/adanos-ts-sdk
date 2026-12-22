import type { NewsStockSentiment, PolymarketStockDetail } from '../src/index.js';

const assetTypes: [NewsStockSentiment['type'], PolymarketStockDetail['type']] = ['stock', 'etf'];
const legacyDetails: [NewsStockSentiment, PolymarketStockDetail] = [
  { ticker: 'SAP', found: false },
  { ticker: 'SPY', found: false },
];
void assetTypes;
void legacyDetails;
