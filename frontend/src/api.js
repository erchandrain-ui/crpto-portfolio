const API_URL = "http://127.0.0.1:5000/api";

async function request(endpoint, options = {}) {
  const token = localStorage.getItem("crypto_token");

  const headers = {
    "Content-Type": "application/json",
    ...(options.headers || {})
  };

  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  const response = await fetch(
    `${API_URL}${endpoint}`,
    {
      ...options,
      headers
    }
  );

  let data;

  try {
    data = await response.json();
  } catch {
    data = {};
  }

  if (!response.ok) {
    throw new Error(
      data.message || "Server request failed"
    );
  }

  return data;
}

export function login(email, password) {
  return request("/auth/login", {
    method: "POST",
    body: JSON.stringify({
      email,
      password
    })
  });
}

export function register(
  name,
  email,
  password
) {
  return request("/auth/register", {
    method: "POST",
    body: JSON.stringify({
      name,
      email,
      password
    })
  });
}

export function getPortfolio() {
  return request("/portfolio");
}

export function getTransactions() {
  return request("/transactions");
}

export function addTransaction(data) {
  return request("/transactions", {
    method: "POST",
    body: JSON.stringify(data)
  });
}

export function deleteTransaction(id) {
  return request(`/transactions/${id}`, {
    method: "DELETE"
  });
}

export async function getMarkets() {
  const response = await fetch(
    `${API_URL}/crypto/markets?limit=20`
  );

  if (!response.ok) {
    throw new Error("Unable to load market data");
  }

  return response.json();
}

export async function searchCoins(query) {
  const response = await fetch(
    `${API_URL}/crypto/search?q=${encodeURIComponent(query)}`
  );

  if (!response.ok) {
    throw new Error("Unable to search coins");
  }

  return response.json();
}