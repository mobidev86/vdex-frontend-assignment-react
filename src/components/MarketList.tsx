import { formatFunding } from "../lib/format";
import type { Market } from "../types";

type Props = {
  markets: Market[];
  query: string;
  selected: string;
  onQuery: (value: string) => void;
  onSelect: (symbol: string) => void;
};

export function MarketList({ markets, query, selected, onQuery, onSelect }: Props) {
  return (
    <section className="panel market-list" aria-label="Markets">
      <div className="panel-head">
        <h2>Markets</h2>
        <label className="search">
          <span className="sr-only">Search markets</span>
          <input
            value={query}
            onChange={(event) => onQuery(event.target.value)}
            placeholder="Search markets"
            data-testid="market-search"
          />
        </label>
      </div>
      {markets.length === 0 ? (
        <p className="empty" data-testid="market-empty">
          No markets match that search.
        </p>
      ) : (
        <ul>
          {markets.map((market) => (
            <li key={market.symbol}>
              <button
                type="button"
                className={market.symbol === selected ? "selected" : ""}
                onClick={() => onSelect(market.symbol)}
                data-testid={`market-${market.symbol}`}
              >
                <span>
                  <strong>{market.symbol}</strong>
                  <small>{market.name}</small>
                </span>
                <span>
                  <strong>{market.markPrice.toLocaleString("en-US")}</strong>
                  <small>{formatFunding(market.fundingRate)}</small>
                </span>
              </button>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
