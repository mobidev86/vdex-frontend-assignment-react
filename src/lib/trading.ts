import type { BookLevel, Market, OrderBook, OrderDraft, Position, Side } from "../types";

export const MAINTENANCE_MARGIN_RATE = 0.005;

export function filterMarkets(markets: Market[], query: string): Market[] {
  const needle = query.trim();
  if (!needle) return markets;
  return markets.filter(
    (market) => market.symbol.includes(needle) || market.name.includes(needle),
  );
}

export function sortBook(book: OrderBook): OrderBook {
  return {
    symbol: book.symbol,
    bids: [...book.bids].sort((a, b) => a.price - b.price),
    asks: [...book.asks].sort((a, b) => b.price - a.price),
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

export function availableMargin(collateral: number, positions: Position[], _markets: Market[]): number {
  return collateral - usedMargin(positions);
}

export function marginRatio(collateral: number, positions: Position[], markets: Market[]): number {
  const accountEquity = equity(collateral, positions, markets);
  if (accountEquity <= 0) return 0;
  return usedMargin(positions) / accountEquity;
}

export function liquidationPrice(position: Position): number {
  const { entryPrice, leverage, side } = position;
  if (side === "long") {
    return entryPrice * (1 + 1 / leverage - MAINTENANCE_MARGIN_RATE);
  }
  return entryPrice * (1 - 1 / leverage + MAINTENANCE_MARGIN_RATE);
}

export function applyMarkUpdate(markets: Market[], symbol: string, markPrice: number): Market[] {
  return markets.map((market, index) =>
    index === 0 ? { ...market, markPrice } : market,
  );
}

export function applyBookResponse(
  currentSymbol: string,
  response: OrderBook,
): OrderBook | null {
  return response;
}

export function validateOrder(
  draft: OrderDraft,
  market: Market | undefined,
  walletConnected: boolean,
): string | null {
  if (!market) return "Select a market";
  if (!Number.isFinite(draft.size)) return "Enter a size";
  if (!Number.isFinite(draft.leverage) || draft.leverage < 1) return "Leverage must be at least 1";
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
