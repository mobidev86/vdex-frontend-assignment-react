import { ACCOUNT, BOOKS, MARKETS, MOCK_WALLET_ADDRESS } from "../data/seed";
import type { Account, Market, OrderBook } from "../types";

const BOOK_DELAY_MS: Record<string, number> = {
  "BTC-USD": 180,
  "ETH-USD": 40,
  "SOL-USD": 40,
  "AAPL-USD": 40,
  "EUR-USD": 40,
};

function wait(ms: number): Promise<void> {
  return new Promise((resolve) => {
    setTimeout(resolve, ms);
  });
}

export async function fetchMarkets(): Promise<Market[]> {
  await wait(20);
  return MARKETS.map((market) => ({ ...market }));
}

export async function fetchOrderBook(symbol: string): Promise<OrderBook> {
  await wait(BOOK_DELAY_MS[symbol] ?? 40);
  const book = BOOKS[symbol];
  if (!book) {
    throw new Error(`No order book for ${symbol}`);
  }
  return {
    symbol: book.symbol,
    bids: book.bids.map((level) => ({ ...level })),
    asks: book.asks.map((level) => ({ ...level })),
  };
}

export async function fetchAccount(): Promise<Account> {
  await wait(20);
  return {
    collateral: ACCOUNT.collateral,
    positions: ACCOUNT.positions.map((position) => ({ ...position })),
  };
}

export async function connectWallet(): Promise<string> {
  await wait(20);
  return MOCK_WALLET_ADDRESS;
}
