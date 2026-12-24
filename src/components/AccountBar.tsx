import { formatFunding, formatUsd, shortenAddress } from "../lib/format";
import type { Market, WalletState } from "../types";

type Props = {
  market: Market | null;
  equity: number;
  available: number;
  used: number;
  marginRatio: number;
  wallet: WalletState;
  onConnect: () => void;
};

export function AccountBar({
  market,
  equity,
  available,
  used,
  marginRatio,
  wallet,
  onConnect,
}: Props) {
  return (
    <header className="account-bar">
      <div>
        <p className="eyebrow">VDEX Perp Desk</p>
        <h1>{market ? market.symbol : "Select a market"}</h1>
        {market ? (
          <p className="market-meta">
            Mark {market.markPrice.toLocaleString("en-US")} · Index{" "}
            {market.indexPrice.toLocaleString("en-US")} · Funding{" "}
            <span data-testid="funding-rate">{formatFunding(market.fundingRate)}</span>
          </p>
        ) : null}
      </div>
      <dl className="account-metrics">
        <div>
          <dt>Equity</dt>
          <dd data-testid="equity">{formatUsd(equity)}</dd>
        </div>
        <div>
          <dt>Available</dt>
          <dd data-testid="available-margin">{formatUsd(available)}</dd>
        </div>
        <div>
          <dt>Used margin</dt>
          <dd data-testid="used-margin">{formatUsd(used)}</dd>
        </div>
        <div>
          <dt>Margin ratio</dt>
          <dd data-testid="margin-ratio">{(marginRatio * 100).toFixed(2)}%</dd>
        </div>
      </dl>
      <div className="wallet-slot">
        {wallet.connected && wallet.address ? (
          <p data-testid="wallet-address">{shortenAddress(wallet.address)}</p>
        ) : (
          <button type="button" onClick={onConnect}>
            Connect wallet
          </button>
        )}
      </div>
    </header>
  );
}
