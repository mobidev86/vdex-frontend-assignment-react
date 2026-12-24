export type Side = "long" | "short";
export type OrderSide = "buy" | "sell";
export type OrderType = "limit" | "market";

export type Market = {
  symbol: string;
  name: string;
  markPrice: number;
  indexPrice: number;
  fundingRate: number;
  maxLeverage: number;
  tickSize: number;
};

export type BookLevel = {
  price: number;
  size: number;
};

export type OrderBook = {
  symbol: string;
  bids: BookLevel[];
  asks: BookLevel[];
};

export type Position = {
  id: string;
  symbol: string;
  side: Side;
  size: number;
  entryPrice: number;
  leverage: number;
  margin: number;
};

export type Account = {
  collateral: number;
  positions: Position[];
};

export type WalletState = {
  connected: boolean;
  address: string | null;
};

export type OrderDraft = {
  symbol: string;
  side: OrderSide;
  type: OrderType;
  size: number;
  price: number | null;
  leverage: number;
};
