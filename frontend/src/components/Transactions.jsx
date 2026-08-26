import {
  useEffect,
  useState
} from "react";

import {
  getTransactions,
  deleteTransaction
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

export default function Transactions() {
  const [items, setItems] =
    useState([]);

  const [loading, setLoading] =
    useState(true);

  const [error, setError] =
    useState("");

  async function load() {
    try {
      setLoading(true);

      const data =
        await getTransactions();

      setItems(data);
    } catch (error) {
      setError(error.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
  }, []);

  async function remove(id) {
    if (
      !window.confirm(
        "Delete this transaction?"
      )
    ) {
      return;
    }

    try {
      await deleteTransaction(id);

      setItems((current) =>
        current.filter(
          (item) => item.id !== id
        )
      );
    } catch (error) {
      setError(error.message);
    }
  }

  return (
    <div>

      <div className="page-title">

        <div>
          <h1>
            Transactions
          </h1>

          <p>
            Your complete transaction history
          </p>
        </div>

        <button
          className="refresh"
          onClick={load}
        >
          ↻ Refresh
        </button>

      </div>

      {error && (
        <div className="error">
          {error}
        </div>
      )}

      <div className="card table-card">

        {loading ? (

          <div className="loading">
            Loading...
          </div>

        ) : items.length === 0 ? (

          <div className="empty">
            <div>📋</div>

            <h3>
              No transactions
            </h3>

            <p>
              Add a BUY or SELL
              transaction.
            </p>
          </div>

        ) : (

          <div className="table-wrap">

            <table>

              <thead>
                <tr>
                  <th>Date</th>
                  <th>Asset</th>
                  <th>Type</th>
                  <th>Quantity</th>
                  <th>Price</th>
                  <th>Total</th>
                  <th>Action</th>
                </tr>
              </thead>

              <tbody>

                {items.map((item) => (

                  <tr key={item.id}>

                    <td>
                      {new Date(
                        item.created_at
                      ).toLocaleDateString()}
                    </td>

                    <td>
                      <strong>
                        {item.name}
                      </strong>

                      <small className="symbol">
                        {item.symbol.toUpperCase()}
                      </small>
                    </td>

                    <td>

                      <span
                        className={
                          item.type === "BUY"
                            ? "badge buy"
                            : "badge sell"
                        }
                      >
                        {item.type}
                      </span>

                    </td>

                    <td>
                      {Number(
                        item.quantity
                      ).toFixed(6)}
                    </td>

                    <td>
                      {money(item.price)}
                    </td>

                    <td>
                      <strong>
                        {money(item.total)}
                      </strong>
                    </td>

                    <td>
                      <button
                        className="delete"
                        onClick={() =>
                          remove(item.id)
                        }
                      >
                        Delete
                      </button>
                    </td>

                  </tr>

                ))}

              </tbody>

            </table>

          </div>

        )}

      </div>

    </div>
  );
}