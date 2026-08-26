import requests
from flask import current_app


def api_get(endpoint, params=None):
    url = (
        current_app.config["COINGECKO_API_URL"]
        + endpoint
    )

    response = requests.get(
        url,
        params=params,
        timeout=15
    )

    response.raise_for_status()

    return response.json()


def get_markets(limit=20):
    limit = max(1, min(limit, 100))

    return api_get(
        "/coins/markets",
        {
            "vs_currency": "usd",
            "order": "market_cap_desc",
            "per_page": limit,
            "page": 1,
            "sparkline": "false"
        }
    )


def search_coins(query):
    result = api_get(
        "/search",
        {
            "query": query
        }
    )

    coins = result.get("coins", [])

    return [
        {
            "id": coin.get("id"),
            "name": coin.get("name"),
            "symbol": coin.get("symbol"),
            "image": coin.get("large")
        }
        for coin in coins[:20]
    ]


def get_coin_prices(coin_ids):
    clean_ids = [
        coin.strip()
        for coin in coin_ids
        if coin.strip()
    ]

    if not clean_ids:
        return {}

    return api_get(
        "/simple/price",
        {
            "ids": ",".join(clean_ids),
            "vs_currencies": "usd",
            "include_24hr_change": "true"
        }
    )