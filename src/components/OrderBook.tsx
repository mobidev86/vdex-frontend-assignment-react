import { formatPrice, formatSize } from "../lib/format";
import { bookTop, cumulativeSize, sortBook } from "../lib/trading";
import type { Market, OrderBook as OrderBookType } from "../types";

type Props = {
  market: Market | null;
  book: OrderBookType | null;
  loading: boolean;
  error: string | null;
};

export function OrderBook({ market, book, loading, error }: Props) {
  if (!market) {
    return (
      <section className="panel" aria-label="Order book">
        <h2>Order book</h2>
        <p className="empty">Choose a market to load the book.</p>
      </section>
    );
  }

  if (loading) {
    return (
      <section className="panel" aria-label="Order book">
        <h2>Order book</h2>
        <p className="empty" data-testid="book-loading">
          Loading {market.symbol} book…
        </p>
      </section>
    );
  }

  if (error) {
    return (
      <section className="panel" aria-label="Order book">
        <h2>Order book</h2>
        <p className="error" data-testid="book-error">
          {error}
        </p>
      </section>
    );
  }

  if (!book) {
    return (
      <section className="panel" aria-label="Order book">
        <h2>Order book</h2>
        <p className="empty">No book data.</p>
      </section>
    );
  }

  const sorted = sortBook(book);
  const top = bookTop(book);
  const askTotals = cumulativeSize(sorted.asks);
  const bidTotals = cumulativeSize(sorted.bids);

  return (
    <section className="panel" aria-label="Order book">
      <div className="panel-head">
        <h2>Order book</h2>
        <p className="book-symbol" data-testid="book-symbol">
          {book.symbol}
        </p>
      </div>
      <p className="spread">
        Spread{" "}
        <strong data-testid="book-spread">
          {top.spread === null ? "—" : formatPrice(top.spread, market.tickSize)}
        </strong>
      </p>
      <table>
        <thead>
          <tr>
            <th>Price</th>
            <th>Size</th>
            <th>Total</th>
          </tr>
        </thead>
        <tbody>
          {sorted.asks
            .slice()
            .reverse()
            .map((level, index) => (
              <tr key={`ask-${level.price}`} className="ask">
                <td>{formatPrice(level.price, market.tickSize)}</td>
                <td>{formatSize(level.size)}</td>
                <td>{formatSize(askTotals[sorted.asks.length - 1 - index])}</td>
              </tr>
            ))}
          <tr className="mid">
            <td colSpan={3} data-testid="best-bid-ask">
              Bid {top.bestBid === null ? "—" : formatPrice(top.bestBid, market.tickSize)} · Ask{" "}
              {top.bestAsk === null ? "—" : formatPrice(top.bestAsk, market.tickSize)}
            </td>
          </tr>
          {sorted.bids.map((level, index) => (
            <tr key={`bid-${level.price}`} className="bid" data-testid={index === 0 ? "best-bid-row" : undefined}>
              <td>{formatPrice(level.price, market.tickSize)}</td>
              <td>{formatSize(level.size)}</td>
              <td>{formatSize(bidTotals[index])}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </section>
  );
}
