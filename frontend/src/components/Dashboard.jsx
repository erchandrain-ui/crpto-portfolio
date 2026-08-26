import { useEffect, useState } from "react";

import {
  getPortfolio,
  getMarkets
} from "../api";

function money(value) {
  return Number(
    value || 0
  ).toLocaleString(
    "en-US",
    {
      style: "currency",
      currency: "USD",
      maximumFractionDigits: 2
    }
  );
}

export default function Dashboard() {
  const [portfolio, setPortfolio] =
    useState(null);

  const [markets, setMarkets] =
    useState([]);

  const [loading, setLoading] =
    useState(true);

  const [error, setError] =
    useState("");

  async function load() {
    try {
      setLoading(true);

      const [
        portfolioData,
        marketData
      ] = await Promise.all([
        getPortfolio(),
        getMarkets()
      ]);

      setPortfolio(portfolioData);
      setMarkets(marketData);

    } catch (error) {
      setError(error.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
  }, []);

  if (loading) {
    return (
      <div className="loading">
        Loading portfolio...
      </div>
    );
  }

  if (error) {
    return (
      <div className="error">
        {error}
      </div>
    );
  }

  const summary =
    portfolio?.summary || {};

  const holdings =
    portfolio?.holdings || [];

  return (
    <div>

      <div className="page-title">

        <div>
          <h1>Dashboard</h1>

          <p>
            Your crypto portfolio overview
          </p>
        </div>

        <button
          className="refresh"
          onClick={load}
        >
          ↻ Refresh
        </button>

      </div>

      <div className="stats">

        <div className="stat">
          <span>Portfolio Value</span>

          <strong>
            {money(summary.value)}
          </strong>

          <small>
            Current market value
          </small>
        </div>

        <div className="stat">
          <span>Total Invested</span>

          <strong>
            {money(summary.invested)}
          </strong>

          <small>
            Total cost
          </small>
        </div>

        <div className="stat">
          <span>Profit / Loss</span>

          <strong
            className={
              summary.profit_loss >= 0
                ? "green"
                : "red"
            }
          >
            {money(
              summary.profit_loss
            )}
          </strong>

          <small
            className={
              summary.profit_loss >= 0
                ? "green"
                : "red"
            }
          >
            {Number(
              summary.profit_loss_percent ||
              0
            ).toFixed(2)}
            %
          </small>
        </div>

        <div className="stat">
          <span>Assets</span>

          <strong>
            {holdings.length}
          </strong>

          <small>
            Active cryptocurrencies
          </small>
        </div>

      </div>

      <div className="dashboard-grid">

        <section className="card">

          <div className="card-header">
            <div>
              <h2>Your Holdings</h2>
              <span>
                Portfolio assets
              </span>
            </div>
          </div>

          {holdings.length === 0 ? (

            <div className="empty">
              <div>₿</div>

              <h3>
                No holdings yet
              </h3>

              <p>
                Add a transaction to
                start tracking.
              </p>
            </div>

          ) : (

            holdings.map((coin) => (

              <div
                className="holding"
                key={coin.coin_id}
              >

                <div className="coin">
                  {coin.symbol
                    .charAt(0)
                    .toUpperCase()}
                </div>

                <div className="coin-info">

                  <strong>
                    {coin.name}
                  </strong>

                  <span>
                    {coin.symbol.toUpperCase()}
                    {" · "}
                    {coin.quantity}
                  </span>

                </div>

                <div className="coin-value">

                  <strong>
                    {money(coin.value)}
                  </strong>

                  <span
                    className={
                      coin.profit_loss >= 0
                        ? "green"
                        : "red"
                    }
                  >
                    {money(
                      coin.profit_loss
                    )}
                  </span>

                </div>

              </div>

            ))

          )}

        </section>

        <section className="card">

          <div className="card-header">
            <div>
              <h2>Market Watch</h2>
              <span>
                Top cryptocurrencies
              </span>
            </div>
          </div>

          {markets
            .slice(0, 10)
            .map((coin) => (

              <div
                className="market"
                key={coin.id}
              >

                <span className="rank">
                  #{coin.market_cap_rank}
                </span>

                <div className="coin">
                  {coin.symbol
                    .charAt(0)
                    .toUpperCase()}
                </div>

                <div className="coin-info">

                  <strong>
                    {coin.name}
                  </strong>

                  <span>
                    {coin.symbol.toUpperCase()}
                  </span>

                </div>

                <div className="coin-value">

                  <strong>
                    {money(
                      coin.current_price
                    )}
                  </strong>

                  <span
                    className={
                      coin.price_change_percentage_24h >=
                      0
                        ? "green"
                        : "red"
                    }
                  >
                    {Number(
                      coin.price_change_percentage_24h ||
                      0
                    ).toFixed(2)}
                    %
                  </span>

                </div>

              </div>

            ))}

        </section>

      </div>

    </div>
  );
}