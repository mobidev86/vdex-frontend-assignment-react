import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import App from "./App";

describe("perp desk", () => {
  it("finds BTC-USD when the search is lowercase", async () => {
    const user = userEvent.setup();
    render(<App />);
    await screen.findByTestId("market-BTC-USD");
    await user.type(screen.getByTestId("market-search"), "btc");
    expect(screen.getByTestId("market-BTC-USD")).toBeInTheDocument();
    expect(screen.queryByTestId("market-ETH-USD")).not.toBeInTheDocument();
  });

  it("shows the ETH short as a loss at the seed mark", async () => {
    render(<App />);
    const pnl = await screen.findByTestId("pnl-ETH-USD");
    expect(pnl).toHaveTextContent("-$200.00");
  });

  it("shows available margin after unrealized PnL", async () => {
    render(<App />);
    expect(await screen.findByTestId("available-margin")).toHaveTextContent("$5,740.00");
  });

  it("asks the trader to connect a wallet before submitting", async () => {
    const user = userEvent.setup();
    render(<App />);
    await screen.findByTestId("order-submit");
    await user.type(screen.getByTestId("order-price"), "65000");
    await user.click(screen.getByTestId("order-submit"));
    expect(await screen.findByTestId("order-error")).toHaveTextContent(/wallet/i);
  });

  it("keeps the ETH book after a slower BTC response arrives", async () => {
    const user = userEvent.setup();
    render(<App />);
    await screen.findByTestId("market-ETH-USD");
    await user.click(screen.getByTestId("market-ETH-USD"));
    await waitFor(() => {
      expect(screen.getByTestId("book-symbol")).toHaveTextContent("ETH-USD");
    });
    await new Promise((resolve) => setTimeout(resolve, 250));
    expect(screen.getByTestId("book-symbol")).toHaveTextContent("ETH-USD");
    expect(screen.getByTestId("book-spread")).toHaveTextContent("1.50");
  });
});
