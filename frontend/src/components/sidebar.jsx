export default function Sidebar({
  user,
  page,
  setPage,
  logout
}) {
  return (
    <aside className="sidebar">

      <div className="sidebar-logo">

        <div className="logo-small">
          ₿
        </div>

        <div>
          <strong>Crypto</strong>
          <span>Portfolio</span>
        </div>

      </div>

      <nav>

        <button
          className={
            page === "dashboard"
              ? "nav active"
              : "nav"
          }
          onClick={() =>
            setPage("dashboard")
          }
        >
          <span>⌂</span>
          Dashboard
        </button>

        <button
          className={
            page === "add"
              ? "nav active"
              : "nav"
          }
          onClick={() =>
            setPage("add")
          }
        >
          <span>＋</span>
          Add Transaction
        </button>

        <button
          className={
            page === "transactions"
              ? "nav active"
              : "nav"
          }
          onClick={() =>
            setPage("transactions")
          }
        >
          <span>▤</span>
          Transactions
        </button>

      </nav>

      <div className="sidebar-user">

        <div className="avatar">
          {user?.name
            ?.charAt(0)
            ?.toUpperCase()}
        </div>

        <div className="user-data">

          <strong>
            {user?.name}
          </strong>

          <span>
            {user?.email}
          </span>

        </div>

        <button
          className="logout"
          onClick={logout}
        >
          Logout
        </button>

      </div>

    </aside>
  );
}