import { describe, expect, it } from "vitest";
import { ACCOUNT, BOOKS, MARKETS } from "../data/seed";
import { formatFunding } from "./format";
import {
  applyBookResponse,
  applyMarkUpdate,
  availableMargin,
  bookTop,
  equity,
  filterMarkets,
  liquidationPrice,
  unrealizedPnl,
  validateOrder,
} from "./trading";

describe("trading desk rules", () => {
  it("matches market search without regard to case", () => {
    const matches = filterMarkets(MARKETS, "btc");
    expect(matches.map((market) => market.symbol)).toEqual(["BTC-USD"]);
  });

  it("puts the best bid and best ask at the top of the book", () => {
    const top = bookTop(BOOKS["BTC-USD"]);
    expect(top.bestBid).toBe(64990);
    expect(top.bestAsk).toBe(65010);
    expect(top.spread).toBe(20);
  });

  it("computes short unrealized PnL with the short formula", () => {
    const short = ACCOUNT.positions.find((position) => position.symbol === "ETH-USD")!;
    expect(unrealizedPnl(short, 3500)).toBe(-200);
  });

  it("includes unrealized PnL in available margin", () => {
    expect(equity(ACCOUNT.collateral, ACCOUNT.positions, MARKETS)).toBe(10300);
    expect(availableMargin(ACCOUNT.collateral, ACCOUNT.positions, MARKETS)).toBe(5740);
  });

  it("formats a decimal funding rate as a percent", () => {
    expect(formatFunding(0.0001)).toBe("0.0100%");
    expect(formatFunding(-0.00005)).toBe("-0.0050%");
  });

  it("places long liquidation below entry and short liquidation above entry", () => {
    const long = ACCOUNT.positions.find((position) => position.symbol === "BTC-USD")!;
    const short = ACCOUNT.positions.find((position) => position.symbol === "ETH-USD")!;
    expect(liquidationPrice(long)).toBeCloseTo(57920, 6);
    expect(liquidationPrice(short)).toBeCloseTo(4063, 6);
  });

  it("updates the mark price of the selected market", () => {
    const next = applyMarkUpdate(MARKETS, "ETH-USD", 3510);
    expect(next.find((market) => market.symbol === "ETH-USD")?.markPrice).toBe(3510);
    expect(next.find((market) => market.symbol === "BTC-USD")?.markPrice).toBe(65000);
  });

  it("drops an order book response for a market that is no longer selected", () => {
    expect(applyBookResponse("ETH-USD", BOOKS["BTC-USD"])).toBeNull();
    expect(applyBookResponse("ETH-USD", BOOKS["ETH-USD"])?.symbol).toBe("ETH-USD");
  });

  it("rejects an order with a non-positive size, excess leverage, or no wallet", () => {
    const market = MARKETS[0];
    const base = {
      symbol: "BTC-USD",
      side: "buy" as const,
      type: "limit" as const,
      size: 0.1,
      price: 65000,
      leverage: 5,
    };
    expect(validateOrder({ ...base, size: 0 }, market, true)).toMatch(/size/i);
    expect(validateOrder({ ...base, leverage: 80 }, market, true)).toMatch(/leverage/i);
    expect(validateOrder(base, market, false)).toMatch(/wallet/i);
    expect(validateOrder(base, market, true)).toBeNull();
  });
});
