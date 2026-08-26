import { useState } from "react";

import Login from "./components/Login";
import Register from "./components/Register";
import Sidebar from "./components/Sidebar";
import Dashboard from "./components/Dashboard";
import AddTransaction from "./components/AddTransaction";
import Transactions from "./components/Transactions";

import {
  login,
  register
} from "./api";

function getUser() {
  const value =
    localStorage.getItem("crypto_user");

  if (!value) {
    return null;
  }

  try {
    return JSON.parse(value);
  } catch {
    return null;
  }
}

export default function App() {
  const [user, setUser] =
    useState(getUser);

  const [authMode, setAuthMode] =
    useState("login");

  const [page, setPage] =
    useState("dashboard");

  async function handleLogin(
    email,
    password
  ) {
    const data =
      await login(email, password);

    localStorage.setItem(
      "crypto_token",
      data.token
    );

    localStorage.setItem(
      "crypto_user",
      JSON.stringify(data.user)
    );

    setUser(data.user);
  }

  async function handleRegister(
    name,
    email,
    password
  ) {
    const data =
      await register(
        name,
        email,
        password
      );

    localStorage.setItem(
      "crypto_token",
      data.token
    );

    localStorage.setItem(
      "crypto_user",
      JSON.stringify(data.user)
    );

    setUser(data.user);
  }

  function logout() {
    localStorage.removeItem(
      "crypto_token"
    );

    localStorage.removeItem(
      "crypto_user"
    );

    setUser(null);
    setPage("dashboard");
  }

  if (!user) {
    if (authMode === "register") {
      return (
        <Register
          onRegister={handleRegister}
          onSwitch={() =>
            setAuthMode("login")
          }
        />
      );
    }

    return (
      <Login
        onLogin={handleLogin}
        onSwitch={() =>
          setAuthMode("register")
        }
      />
    );
  }

  let content;

  if (page === "add") {
    content = (
      <AddTransaction
        onAdded={() =>
          setPage("dashboard")
        }
      />
    );
  } else if (page === "transactions") {
    content = <Transactions />;
  } else {
    content = <Dashboard />;
  }

  return (
    <div className="app">

      <Sidebar
        user={user}
        page={page}
        setPage={setPage}
        logout={logout}
      />

      <main className="main">

        <header className="mobile-header">

          <div className="mobile-brand">
            <span>₿</span>
            Crypto Portfolio
          </div>

          <button
            onClick={logout}
            className="mobile-logout"
          >
            Logout
          </button>

        </header>

        {content}

      </main>

    </div>
  );
}