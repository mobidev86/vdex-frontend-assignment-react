import { useEffect, useMemo, useRef, useState } from "react";
import { connectWallet, fetchAccount, fetchMarkets, fetchOrderBook } from "./api/client";
import { AccountBar } from "./components/AccountBar";
import { MarketList } from "./components/MarketList";
import { OrderBook } from "./components/OrderBook";
import { OrderTicket } from "./components/OrderTicket";
import { Positions } from "./components/Positions";
import {
  applyBookResponse,
  applyMarkUpdate,
  availableMargin,
  equity,
  filterMarkets,
  marginRatio,
  usedMargin,
  validateOrder,
} from "./lib/trading";
import type { Account, Market, OrderBook as OrderBookType, OrderSide, OrderType, WalletState } from "./types";

export default function App() {
  const [markets, setMarkets] = useState<Market[]>([]);
  const [account, setAccount] = useState<Account | null>(null);
  const [query, setQuery] = useState("");
  const [selected, setSelected] = useState("BTC-USD");
  const [book, setBook] = useState<OrderBookType | null>(null);
  const [bookLoading, setBookLoading] = useState(false);
  const [bookError, setBookError] = useState<string | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [wallet, setWallet] = useState<WalletState>({ connected: false, address: null });
  const [side, setSide] = useState<OrderSide>("buy");
  const [type, setType] = useState<OrderType>("limit");
  const [size, setSize] = useState("0.1");
  const [price, setPrice] = useState("");
  const [leverage, setLeverage] = useState("5");
  const [orderError, setOrderError] = useState<string | null>(null);
  const [orderNotice, setOrderNotice] = useState<string | null>(null);
  const selectedRef = useRef(selected);
  selectedRef.current = selected;

  useEffect(() => {
    let cancelled = false;
    Promise.all([fetchMarkets(), fetchAccount()])
      .then(([nextMarkets, nextAccount]) => {
        if (cancelled) return;
        setMarkets(nextMarkets);
        setAccount(nextAccount);
      })
      .catch((error: unknown) => {
        if (!cancelled) setLoadError(error instanceof Error ? error.message : "Failed to load desk");
      });
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    if (!selected) return;
    let cancelled = false;
    setBookLoading(true);
    setBookError(null);
    fetchOrderBook(selected)
      .then((nextBook) => {
        if (cancelled) return;
        const accepted = applyBookResponse(selectedRef.current, nextBook);
        if (accepted) setBook(accepted);
        setBookLoading(false);
      })
      .catch((error: unknown) => {
        if (cancelled) return;
        setBookError(error instanceof Error ? error.message : "Failed to load book");
        setBookLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [selected]);

  useEffect(() => {
    if (markets.length === 0) return;
    const timer = window.setInterval(() => {
      setMarkets((current) => {
        const live = current.find((market) => market.symbol === selected) ?? current[0];
        if (!live) return current;
        const drift = live.markPrice * 0.0001;
        return applyMarkUpdate(current, selected, Number((live.markPrice + drift).toFixed(4)));
      });
    }, 4000);
    return () => window.clearInterval(timer);
  }, [markets.length, selected]);

  const visibleMarkets = useMemo(() => filterMarkets(markets, query), [markets, query]);
  const market = markets.find((item) => item.symbol === selected) ?? null;
  const positions = account?.positions ?? [];
  const collateral = account?.collateral ?? 0;
  const accountEquity = equity(collateral, positions, markets);
  const available = availableMargin(collateral, positions, markets);
  const used = usedMargin(positions);
  const ratio = marginRatio(collateral, positions, markets);

  async function handleConnect() {
    const address = await connectWallet();
    setWallet({ connected: true, address });
  }

  function handleSubmit() {
    setOrderNotice(null);
    const draft = {
      symbol: selected,
      side,
      type,
      size: size.trim() === "" ? Number.NaN : Number(size),
      price: type === "limit" ? (price.trim() === "" ? null : Number(price)) : null,
      leverage: leverage.trim() === "" ? Number.NaN : Number(leverage),
    };
    const error = validateOrder(draft, market ?? undefined, wallet.connected);
    if (error) {
      setOrderError(error);
      return;
    }
    setOrderError(null);
    setOrderNotice(`${side === "buy" ? "Buy" : "Sell"} ${draft.size} ${selected} submitted`);
  }

  if (loadError) {
    return (
      <main className="desk">
        <p className="error">{loadError}</p>
      </main>
    );
  }

  if (!account) {
    return (
      <main className="desk">
        <p className="empty">Loading trading desk…</p>
      </main>
    );
  }

  return (
    <main className="desk">
      <AccountBar
        market={market}
        equity={accountEquity}
        available={available}
        used={used}
        marginRatio={ratio}
        wallet={wallet}
        onConnect={handleConnect}
      />
      <div className="layout">
        <MarketList
          markets={visibleMarkets}
          query={query}
          selected={selected}
          onQuery={setQuery}
          onSelect={setSelected}
        />
        <OrderBook market={market} book={book} loading={bookLoading} error={bookError} />
        <OrderTicket
          market={market}
          side={side}
          type={type}
          size={size}
          price={price}
          leverage={leverage}
          error={orderError}
          notice={orderNotice}
          onSide={setSide}
          onType={setType}
          onSize={setSize}
          onPrice={setPrice}
          onLeverage={setLeverage}
          onSubmit={handleSubmit}
        />
      </div>
      <Positions positions={positions} markets={markets} />
    </main>
  );
}
