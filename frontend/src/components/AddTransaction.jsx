import {
  useEffect,
  useState
} from "react";

import {
  addTransaction,
  searchCoins
} from "../api";

export default function AddTransaction({
  onAdded
}) {
  const [type, setType] =
    useState("BUY");

  const [search, setSearch] =
    useState("");

  const [coins, setCoins] =
    useState([]);

  const [selected, setSelected] =
    useState(null);

  const [quantity, setQuantity] =
    useState("");

  const [price, setPrice] =
    useState("");

  const [error, setError] =
    useState("");

  const [success, setSuccess] =
    useState("");

  const [loading, setLoading] =
    useState(false);

  useEffect(() => {
    if (search.length < 2) {
      setCoins([]);
      return;
    }

    const timer =
      setTimeout(async () => {
        try {
          const result =
            await searchCoins(search);

          setCoins(result);
        } catch {
          setCoins([]);
        }
      }, 400);

    return () =>
      clearTimeout(timer);
  }, [search]);

  function selectCoin(coin) {
    setSelected(coin);
    setSearch(coin.name);
    setCoins([]);
  }

  async function submit(e) {
    e.preventDefault();

    setError("");
    setSuccess("");

    if (!selected) {
      setError(
        "Select a cryptocurrency first."
      );
      return;
    }

    if (
      Number(quantity) <= 0 ||
      Number(price) <= 0
    ) {
      setError(
        "Quantity and price must be greater than 0."
      );
      return;
    }

    try {
      setLoading(true);

      await addTransaction({
        coin_id: selected.id,
        symbol: selected.symbol,
        name: selected.name,
        type,
        quantity: Number(quantity),
        price: Number(price)
      });

      setSuccess(
        "Transaction added successfully."
      );

      setSearch("");
      setSelected(null);
      setQuantity("");
      setPrice("");

      setTimeout(() => {
        onAdded();
      }, 700);

    } catch (error) {
      setError(error.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="transaction-page">

      <div className="page-title">

        <div>
          <h1>
            Add Transaction
          </h1>

          <p>
            Record your crypto purchase
            or sale.
          </p>
        </div>

      </div>

      <div className="transaction-card">

        <div className="tabs">

          <button
            className={
              type === "BUY"
                ? "tab selected-buy"
                : "tab"
            }
            onClick={() =>
              setType("BUY")
            }
            type="button"
          >
            BUY
          </button>

          <button
            className={
              type === "SELL"
                ? "tab selected-sell"
                : "tab"
            }
            onClick={() =>
              setType("SELL")
            }
            type="button"
          >
            SELL
          </button>

        </div>

        {error && (
          <div className="error">
            {error}
          </div>
        )}

        {success && (
          <div className="success">
            {success}
          </div>
        )}

        <form onSubmit={submit}>

          <label>
            Cryptocurrency
          </label>

          <div className="search-box">

            <input
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setSelected(null);
              }}
              placeholder="Search Bitcoin..."
              required
            />

            {coins.length > 0 && (

              <div className="search-dropdown">

                {coins.map((coin) => (

                  <button
                    type="button"
                    key={coin.id}
                    onClick={() =>
                      selectCoin(coin)
                    }
                  >

                    <span className="coin">
                      {coin.symbol
                        .charAt(0)
                        .toUpperCase()}
                    </span>

                    <span>
                      <strong>
                        {coin.name}
                      </strong>

                      <small>
                        {coin.symbol.toUpperCase()}
                      </small>
                    </span>

                  </button>

                ))}

              </div>

            )}

          </div>

          <div className="form-grid">

            <div>
              <label>
                Quantity
              </label>

              <input
                type="number"
                min="0"
                step="any"
                value={quantity}
                onChange={(e) =>
                  setQuantity(
                    e.target.value
                  )
                }
                placeholder="0.00"
                required
              />
            </div>

            <div>
              <label>
                Price per coin
              </label>

              <input
                type="number"
                min="0"
                step="any"
                value={price}
                onChange={(e) =>
                  setPrice(
                    e.target.value
                  )
                }
                placeholder="0.00"
                required
              />
            </div>

          </div>

          <div className="total">
            <span>
              Transaction Total
            </span>

            <strong>
              $
              {(
                Number(quantity || 0) *
                Number(price || 0)
              ).toFixed(2)}
            </strong>
          </div>

          <button
            className="primary"
            disabled={loading}
          >
            {loading
              ? "Saving..."
              : `Add ${type} Transaction`}
          </button>

        </form>

      </div>

    </div>
  );
}