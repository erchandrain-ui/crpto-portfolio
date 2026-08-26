from flask import Blueprint, jsonify, request
from services.coingecko import (
    get_markets,
    search_coins,
    get_coin_prices
)

crypto_bp = Blueprint(
    "crypto",
    __name__,
    url_prefix="/api/crypto"
)


@crypto_bp.route("/markets", methods=["GET"])
def markets():
    try:
        limit = int(request.args.get("limit", 20))

        data = get_markets(limit)

        return jsonify(data)

    except Exception as error:
        return jsonify({
            "message": "Unable to load crypto markets",
            "error": str(error)
        }), 500


@crypto_bp.route("/search", methods=["GET"])
def search():
    query = request.args.get("q", "").strip()

    if not query:
        return jsonify([])

    try:
        return jsonify(search_coins(query))

    except Exception as error:
        return jsonify({
            "message": "Search failed",
            "error": str(error)
        }), 500


@crypto_bp.route("/prices", methods=["GET"])
def prices():
    ids = request.args.get("ids", "")

    if not ids:
        return jsonify({})

    try:
        return jsonify(
            get_coin_prices(ids.split(","))
        )

    except Exception as error:
        return jsonify({
            "message": "Price request failed",
            "error": str(error)
        }), 500