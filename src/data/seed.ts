import type { Account, Market, OrderBook } from "../types";

export const MARKETS: Market[] = [
  {
    symbol: "BTC-USD",
    name: "Bitcoin",
    markPrice: 65000,
    indexPrice: 64980,
    fundingRate: 0.0001,
    maxLeverage: 50,
    tickSize: 0.5,
  },
  {
    symbol: "ETH-USD",
    name: "Ether",
    markPrice: 3500,
    indexPrice: 3498,
    fundingRate: -0.00005,
    maxLeverage: 40,
    tickSize: 0.05,
  },
  {
    symbol: "SOL-USD",
    name: "Solana",
    markPrice: 148.2,
    indexPrice: 148.1,
    fundingRate: 0.0002,
    maxLeverage: 20,
    tickSize: 0.01,
  },
  {
    symbol: "AAPL-USD",
    name: "Apple",
    markPrice: 228.4,
    indexPrice: 228.35,
    fundingRate: 0.00002,
    maxLeverage: 10,
    tickSize: 0.01,
  },
  {
    symbol: "EUR-USD",
    name: "Euro",
    markPrice: 1.0842,
    indexPrice: 1.0841,
    fundingRate: 0.00001,
    maxLeverage: 30,
    tickSize: 0.0001,
  },
];

export const BOOKS: Record<string, OrderBook> = {
  "BTC-USD": {
    symbol: "BTC-USD",
    bids: [
      { price: 64990, size: 1.2 },
      { price: 64980, size: 0.8 },
      { price: 64970, size: 2.4 },
    ],
    asks: [
      { price: 65010, size: 0.9 },
      { price: 65020, size: 1.5 },
      { price: 65040, size: 3.1 },
    ],
  },
  "ETH-USD": {
    symbol: "ETH-USD",
    bids: [
      { price: 3499.5, size: 8 },
      { price: 3498, size: 12 },
      { price: 3496, size: 20 },
    ],
    asks: [
      { price: 3501, size: 6 },
      { price: 3502.5, size: 9 },
      { price: 3505, size: 14 },
    ],
  },
  "SOL-USD": {
    symbol: "SOL-USD",
    bids: [
      { price: 148.1, size: 40 },
      { price: 147.9, size: 55 },
      { price: 147.5, size: 80 },
    ],
    asks: [
      { price: 148.3, size: 32 },
      { price: 148.6, size: 48 },
      { price: 149.0, size: 70 },
    ],
  },
  "AAPL-USD": {
    symbol: "AAPL-USD",
    bids: [
      { price: 228.35, size: 120 },
      { price: 228.2, size: 180 },
      { price: 228.05, size: 240 },
    ],
    asks: [
      { price: 228.45, size: 90 },
      { price: 228.6, size: 150 },
      { price: 228.8, size: 210 },
    ],
  },
  "EUR-USD": {
    symbol: "EUR-USD",
    bids: [
      { price: 1.0841, size: 100000 },
      { price: 1.084, size: 150000 },
      { price: 1.0838, size: 220000 },
    ],
    asks: [
      { price: 1.0843, size: 90000 },
      { price: 1.0845, size: 140000 },
      { price: 1.0848, size: 200000 },
    ],
  },
};

export const ACCOUNT: Account = {
  collateral: 10000,
  positions: [
    {
      id: "pos-btc",
      symbol: "BTC-USD",
      side: "long",
      size: 0.5,
      entryPrice: 64000,
      leverage: 10,
      margin: 3200,
    },
    {
      id: "pos-eth",
      symbol: "ETH-USD",
      side: "short",
      size: 2,
      entryPrice: 3400,
      leverage: 5,
      margin: 1360,
    },
  ],
};

export const MOCK_WALLET_ADDRESS = "0xA1b2C3d4E5f60718293a4b5c6d7e8f9012345678";
