import { formatPrice, formatSize, formatUsd } from "../lib/format";
import { liquidationPrice, signedPnlClass, unrealizedPnl } from "../lib/trading";
import type { Market, Position } from "../types";

type Props = {
  positions: Position[];
  markets: Market[];
};

export function Positions({ positions, markets }: Props) {
  return (
    <section className="panel positions" aria-label="Positions">
      <h2>Open positions</h2>
      {positions.length === 0 ? (
        <p className="empty">No open positions.</p>
      ) : (
        <table>
          <thead>
            <tr>
              <th>Market</th>
              <th>Side</th>
              <th>Size</th>
              <th>Entry</th>
              <th>Mark</th>
              <th>uPnL</th>
              <th>Liq. price</th>
            </tr>
          </thead>
          <tbody>
            {positions.map((position) => {
              const market = markets.find((item) => item.symbol === position.symbol);
              const mark = market?.markPrice ?? position.entryPrice;
              const pnl = unrealizedPnl(position, mark);
              const liq = liquidationPrice(position);
              return (
                <tr key={position.id} data-testid={`position-${position.symbol}`}>
                  <td>{position.symbol}</td>
                  <td className={position.side}>{position.side}</td>
                  <td>{formatSize(position.size)}</td>
                  <td>{formatPrice(position.entryPrice, market?.tickSize ?? 0.01)}</td>
                  <td>{formatPrice(mark, market?.tickSize ?? 0.01)}</td>
                  <td className={signedPnlClass(pnl)} data-testid={`pnl-${position.symbol}`}>
                    {formatUsd(pnl)}
                  </td>
                  <td data-testid={`liq-${position.symbol}`}>
                    {formatPrice(liq, market?.tickSize ?? 0.01)}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      )}
    </section>
  );
}
