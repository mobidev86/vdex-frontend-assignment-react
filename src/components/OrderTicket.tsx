import type { Market, OrderSide, OrderType } from "../types";

type Props = {
  market: Market | null;
  side: OrderSide;
  type: OrderType;
  size: string;
  price: string;
  leverage: string;
  error: string | null;
  notice: string | null;
  onSide: (side: OrderSide) => void;
  onType: (type: OrderType) => void;
  onSize: (value: string) => void;
  onPrice: (value: string) => void;
  onLeverage: (value: string) => void;
  onSubmit: () => void;
};

export function OrderTicket({
  market,
  side,
  type,
  size,
  price,
  leverage,
  error,
  notice,
  onSide,
  onType,
  onSize,
  onPrice,
  onLeverage,
  onSubmit,
}: Props) {
  return (
    <section className="panel order-ticket" aria-label="Order ticket">
      <h2>Place order</h2>
      <p className="ticket-market">{market ? market.symbol : "No market selected"}</p>
      <div className="toggle-row">
        <button type="button" className={side === "buy" ? "buy active" : "buy"} onClick={() => onSide("buy")}>
          Buy / Long
        </button>
        <button type="button" className={side === "sell" ? "sell active" : "sell"} onClick={() => onSide("sell")}>
          Sell / Short
        </button>
      </div>
      <div className="toggle-row">
        <button type="button" className={type === "limit" ? "active" : ""} onClick={() => onType("limit")}>
          Limit
        </button>
        <button type="button" className={type === "market" ? "active" : ""} onClick={() => onType("market")}>
          Market
        </button>
      </div>
      <label>
        Size
        <input
          data-testid="order-size"
          inputMode="decimal"
          value={size}
          onChange={(event) => onSize(event.target.value)}
        />
      </label>
      {type === "limit" ? (
        <label>
          Limit price
          <input
            data-testid="order-price"
            inputMode="decimal"
            value={price}
            onChange={(event) => onPrice(event.target.value)}
          />
        </label>
      ) : null}
      <label>
        Leverage
        <input
          data-testid="order-leverage"
          inputMode="numeric"
          value={leverage}
          onChange={(event) => onLeverage(event.target.value)}
        />
      </label>
      {market ? <p className="hint">Max leverage {market.maxLeverage}x</p> : null}
      {error ? (
        <p className="error" data-testid="order-error">
          {error}
        </p>
      ) : null}
      {notice ? (
        <p className="notice" data-testid="order-notice">
          {notice}
        </p>
      ) : null}
      <button type="button" className="submit" data-testid="order-submit" onClick={onSubmit}>
        Submit order
      </button>
    </section>
  );
}
