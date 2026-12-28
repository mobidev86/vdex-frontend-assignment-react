import type { BookLevel, Market, OrderBook, OrderDraft, Position, Side } from "../types";

export const MAINTENANCE_MARGIN_RATE = 0.005;

export function filterMarkets(markets: Market[], query: string): Market[] {
  const needle = query.trim().toLowerCase();
  if (!needle) return markets;
  return markets.filter(
    (market) =>
      market.symbol.toLowerCase().includes(needle) ||
      market.name.toLowerCase().includes(needle),
  );
}

export function sortBook(book: OrderBook): OrderBook {
  return {
    symbol: book.symbol,
    bids: [...book.bids].sort((a, b) => b.price - a.price),
    asks: [...book.asks].sort((a, b) => a.price - b.price),
  };
}

export function bookTop(book: OrderBook): {
  bestBid: number | null;
  bestAsk: number | null;
  spread: number | null;
} {
  const sorted = sortBook(book);
  const bestBid = sorted.bids[0]?.price ?? null;
  const bestAsk = sorted.asks[0]?.price ?? null;
  const spread = bestBid !== null && bestAsk !== null ? bestAsk - bestBid : null;
  return { bestBid, bestAsk, spread };
}

export function unrealizedPnl(position: Position, markPrice: number): number {
  if (position.side === "short") {
    return (position.entryPrice - markPrice) * position.size;
  }
  return (markPrice - position.entryPrice) * position.size;
}

export function positionNotional(position: Position, markPrice: number): number {
  return markPrice * position.size;
}

export function usedMargin(positions: Position[]): number {
  return positions.reduce((sum, position) => sum + position.margin, 0);
}

export function unrealizedPnlTotal(positions: Position[], markets: Market[]): number {
  return positions.reduce((sum, position) => {
    const market = markets.find((item) => item.symbol === position.symbol);
    if (!market) return sum;
    return sum + unrealizedPnl(position, market.markPrice);
  }, 0);
}

export function equity(collateral: number, positions: Position[], markets: Market[]): number {
  return collateral + unrealizedPnlTotal(positions, markets);
}

export function availableMargin(collateral: number, positions: Position[], markets: Market[]): number {
  return equity(collateral, positions, markets) - usedMargin(positions);
}

export function marginRatio(collateral: number, positions: Position[], markets: Market[]): number {
  const accountEquity = equity(collateral, positions, markets);
  if (accountEquity <= 0) return 0;
  return usedMargin(positions) / accountEquity;
}

export function liquidationPrice(position: Position): number {
  const { entryPrice, leverage, side } = position;
  if (side === "long") {
    return entryPrice * (1 - 1 / leverage + MAINTENANCE_MARGIN_RATE);
  }
  return entryPrice * (1 + 1 / leverage - MAINTENANCE_MARGIN_RATE);
}

export function applyMarkUpdate(markets: Market[], symbol: string, markPrice: number): Market[] {
  return markets.map((market) =>
    market.symbol === symbol ? { ...market, markPrice } : market,
  );
}

export function applyBookResponse(
  currentSymbol: string,
  response: OrderBook,
): OrderBook | null {
  return response.symbol === currentSymbol ? response : null;
}

export function validateOrder(
  draft: OrderDraft,
  market: Market | undefined,
  walletConnected: boolean,
): string | null {
  if (!walletConnected) return "Connect a wallet before placing an order";
  if (!market) return "Select a market";
  if (!Number.isFinite(draft.size) || draft.size <= 0) return "Size must be greater than 0";
  if (!Number.isFinite(draft.leverage) || draft.leverage < 1 || draft.leverage > market.maxLeverage) {
    return `Leverage must be between 1 and ${market.maxLeverage}`;
  }
  if (draft.type === "limit" && (draft.price === null || !Number.isFinite(draft.price))) {
    return "Enter a limit price";
  }
  return null;
}

export function signedPnlClass(pnl: number): string {
  if (pnl > 0) return "positive";
  if (pnl < 0) return "negative";
  return "";
}

export function cumulativeSize(levels: BookLevel[]): number[] {
  const totals: number[] = [];
  let running = 0;
  for (const level of levels) {
    running += level.size;
    totals.push(running);
  }
  return totals;
}

export function sideFromOrder(side: "buy" | "sell"): Side {
  return side === "buy" ? "long" : "short";
}
