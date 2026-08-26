from flask import Blueprint, request, jsonify, current_app

import jwt

from models.transaction import get_holdings
from services.coingecko import get_coin_prices


portfolio_bp = Blueprint(
    "portfolio",
    __name__,
    url_prefix="/api/portfolio"
)


def get_current_user_id():
    auth_header = request.headers.get("Authorization", "")

    if not auth_header.startswith("Bearer "):
        return None

    token = auth_header.split(" ", 1)[1]

    try:
        payload = jwt.decode(
            token,
            current_app.config["SECRET_KEY"],
            algorithms=["HS256"]
        )

        return payload.get("user_id")

    except jwt.InvalidTokenError:
        return None


@portfolio_bp.route("", methods=["GET"])
def portfolio():
    user_id = get_current_user_id()

    if not user_id:
        return jsonify({
            "message": "Unauthorized"
        }), 401

    rows = get_holdings(user_id)

    if not rows:
        return jsonify({
            "summary": {
                "invested": 0,
                "value": 0,
                "profit_loss": 0,
                "profit_loss_percent": 0
            },
            "holdings": []
        })

    coin_ids = [
        row["coin_id"]
        for row in rows
    ]

    prices = get_coin_prices(coin_ids)

    holdings = []

    total_invested = 0
    total_value = 0

    for row in rows:
        coin_id = row["coin_id"]

        current_price = prices.get(
            coin_id,
            {}
        ).get("usd", 0)

        change_24h = prices.get(
            coin_id,
            {}
        ).get("usd_24h_change", 0)

        quantity = float(row["quantity"])
        invested = float(row["invested"])

        value = quantity * current_price

        profit_loss = value - invested

        total_invested += invested
        total_value += value

        holdings.append({
            "coin_id": coin_id,
            "symbol": row["symbol"],
            "name": row["name"],
            "quantity": quantity,
            "invested": invested,
            "current_price": current_price,
            "value": value,
            "profit_loss": profit_loss,
            "change_24h": change_24h
        })

    for holding in holdings:
        if total_value > 0:
            holding["allocation"] = (
                holding["value"]
                / total_value
                * 100
            )
        else:
            holding["allocation"] = 0

    profit_loss = total_value - total_invested

    profit_loss_percent = (
        profit_loss / total_invested * 100
        if total_invested > 0
        else 0
    )

    return jsonify({
        "summary": {
            "invested": total_invested,
            "value": total_value,
            "profit_loss": profit_loss,
            "profit_loss_percent": profit_loss_percent
        },
        "holdings": holdings
    })