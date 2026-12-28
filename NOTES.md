# Notes

## Setup

- Restored `package.json` with React, React DOM, TypeScript, Vite, `@vitejs/plugin-react`, Vitest, `jsdom`, and Testing Library (`@testing-library/react`, `@testing-library/jest-dom`, `@testing-library/user-event`), along with `dev`, `build`, `preview`, `test`, `test:watch`, and `typecheck` scripts and `"engines": { "node": ">=22" }`.

## Bugs Found & Fixes

1. **Case-sensitive market search (`src/lib/trading.ts` — `filterMarkets`)**
   - **Why it was wrong:** Compared `market.symbol` and `market.name` directly with `needle` using `.includes()`, so `"btc"` failed to match `"BTC-USD"`.
   - **Fix:** Lowercased the trimmed query, `market.symbol`, and `market.name` before matching.

2. **Inverted order book sorting (`src/lib/trading.ts` — `sortBook`)**
   - **Why it was wrong:** Bids were sorted ascending and asks descending, putting the worst prices at the top of each side (`64970` instead of `64990` for the best `BTC-USD` bid, and `65040` instead of `65010` for the best ask).
   - **Fix:** Sorted `bids` descending (`b.price - a.price`) and `asks` ascending (`a.price - b.price`).

3. **Short unrealized PnL formula (`src/lib/trading.ts` — `unrealizedPnl`)**
   - **Why it was wrong:** Always computed `(markPrice - entryPrice) * size` regardless of `position.side`, producing `200` instead of `-200` for the seed `ETH-USD` short.
   - **Fix:** Returned `(entryPrice - markPrice) * size` when `position.side === "short"` and kept `(markPrice - entryPrice) * size` for longs.

4. **Available margin ignored unrealized PnL (`src/lib/trading.ts` — `availableMargin`)**
   - **Why it was wrong:** Returned `collateral - usedMargin(positions)` instead of subtracting used margin from equity, ignoring open PnL (`5440` instead of `5740`).
   - **Fix:** Computed `equity(collateral, positions, markets) - usedMargin(positions)`.

5. **Funding rate formatting (`src/lib/format.ts` — `formatFunding`)**
   - **Why it was wrong:** Formatted the raw decimal rate directly as `${rate.toFixed(4)}%`, rendering `0.0001` as `"0.0001%"` instead of `"0.0100%"`.
   - **Fix:** Multiplied by `100` before formatting: `${(rate * 100).toFixed(4)}%`.

6. **Swapped liquidation price formulas (`src/lib/trading.ts` — `liquidationPrice`)**
   - **Why it was wrong:** Long positions used the short formula (`1 + 1/leverage - MMR`) and short positions used the long formula (`1 - 1/leverage + MMR`), placing long liquidation above entry (`70080` instead of `57920`) and short liquidation below entry (`2737` instead of `4063`).
   - **Fix:** Used `entryPrice * (1 - 1 / leverage + MAINTENANCE_MARGIN_RATE)` for longs and `entryPrice * (1 + 1 / leverage - MAINTENANCE_MARGIN_RATE)` for shorts.

7. **Live mark update targeted the wrong market (`src/lib/trading.ts` — `applyMarkUpdate`)**
   - **Why it was wrong:** Checked `index === 0` instead of `market.symbol === symbol`, so updating `ETH-USD` overwrote `BTC-USD` and left `ETH-USD` unchanged.
   - **Fix:** Matched by `market.symbol === symbol`.

8. **Stale order book responses overwrote current market (`src/lib/trading.ts` — `applyBookResponse`, `src/App.tsx`)**
   - **Why it was wrong:** `applyBookResponse` unconditionally returned `response`, so a slower `BTC-USD` response could replace the `ETH-USD` book after switching markets. In `App.tsx`, stale promises could also clear loading or set error state for the newly selected market.
   - **Fix:** Returned `response` from `applyBookResponse` only when `response.symbol === currentSymbol` (otherwise `null`), and added a `cancelled` cleanup guard in the `fetchOrderBook` effect in `App.tsx`.

9. **Incomplete order ticket validation (`src/lib/trading.ts` — `validateOrder`, `src/App.tsx`)**
   - **Why it was wrong:** `validateOrder` skipped checking wallet connection, allowed non-positive sizes (`size <= 0`), and did not enforce `leverage <= market.maxLeverage`. In `App.tsx`, `Number("")` coerced blank numeric inputs to `0` instead of missing (`NaN`/`null`).
   - **Fix:** Added checks for `!walletConnected`, `draft.size <= 0`, and `draft.leverage > market.maxLeverage` in `validateOrder` (checking wallet connection first). In `App.tsx`, converted blank `size`/`leverage` strings to `Number.NaN` and blank limit `price` strings to `null` before validation.

## Verification

- `npm test` — 14/14 tests passing (`src/lib/trading.test.ts` and `src/App.test.tsx`).
- `npm run build` — `tsc --noEmit && vite build` succeeds cleanly.
