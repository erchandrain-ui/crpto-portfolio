from flask import Blueprint, request, jsonify
from models.transaction import (
    create_transaction,
    get_transactions,
    delete_transaction
)

from routes.portfolio import get_current_user_id


transactions_bp = Blueprint(
    "transactions",
    __name__,
    url_prefix="/api/transactions"
)


@transactions_bp.route("", methods=["GET"])
def transactions():
    user_id = get_current_user_id()

    if not user_id:
        return jsonify({
            "message": "Unauthorized"
        }), 401

    rows = get_transactions(user_id)

    return jsonify([
        {
            "id": row["id"],
            "coin_id": row["coin_id"],
            "symbol": row["symbol"],
            "name": row["name"],
            "type": row["type"],
            "quantity": row["quantity"],
            "price": row["price"],
            "total": row["total"],
            "created_at": row["created_at"]
        }
        for row in rows
    ])


@transactions_bp.route("", methods=["POST"])
def add_transaction():
    user_id = get_current_user_id()

    if not user_id:
        return jsonify({
            "message": "Unauthorized"
        }), 401

    data = request.get_json() or {}

    coin_id = data.get("coin_id")
    symbol = data.get("symbol")
    name = data.get("name")
    transaction_type = data.get("type")
    quantity = data.get("quantity")
    price = data.get("price")

    if not all([
        coin_id,
        symbol,
        name,
        transaction_type,
        quantity,
        price
    ]):
        return jsonify({
            "message": "All fields are required"
        }), 400

    transaction_type = transaction_type.upper()

    if transaction_type not in ["BUY", "SELL"]:
        return jsonify({
            "message": "Transaction type must be BUY or SELL"
        }), 400

    try:
        quantity = float(quantity)
        price = float(price)
    except (TypeError, ValueError):
        return jsonify({
            "message": "Quantity and price must be numbers"
        }), 400

    if quantity <= 0 or price <= 0:
        return jsonify({
            "message": "Quantity and price must be greater than zero"
        }), 400

    transaction_id = create_transaction(
        user_id,
        coin_id,
        symbol.upper(),
        name,
        transaction_type,
        quantity,
        price
    )

    return jsonify({
        "message": "Transaction added",
        "id": transaction_id
    }), 201


@transactions_bp.route("/<int:transaction_id>", methods=["DELETE"])
def remove_transaction(transaction_id):
    user_id = get_current_user_id()

    if not user_id:
        return jsonify({
            "message": "Unauthorized"
        }), 401

    deleted = delete_transaction(
        user_id,
        transaction_id
    )

    if not deleted:
        return jsonify({
            "message": "Transaction not found"
        }), 404

    return jsonify({
        "message": "Transaction deleted"
    })