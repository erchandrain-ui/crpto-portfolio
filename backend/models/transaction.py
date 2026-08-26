from database.database import get_db


def create_transaction(
    user_id,
    coin_id,
    symbol,
    name,
    transaction_type,
    quantity,
    price
):
    db = get_db()

    total = quantity * price

    cursor = db.execute(
        """
        INSERT INTO transactions
        (
            user_id,
            coin_id,
            symbol,
            name,
            type,
            quantity,
            price,
            total
        )
        VALUES (?, ?, ?, ?, ?, ?, ?, ?)
        """,
        (
            user_id,
            coin_id,
            symbol,
            name,
            transaction_type,
            quantity,
            price,
            total
        )
    )

    db.commit()

    return cursor.lastrowid


def get_transactions(user_id):
    db = get_db()

    return db.execute(
        """
        SELECT *
        FROM transactions
        WHERE user_id = ?
        ORDER BY created_at DESC
        """,
        (user_id,)
    ).fetchall()


def delete_transaction(user_id, transaction_id):
    db = get_db()

    cursor = db.execute(
        """
        DELETE FROM transactions
        WHERE id = ?
        AND user_id = ?
        """,
        (transaction_id, user_id)
    )

    db.commit()

    return cursor.rowcount > 0


def get_holdings(user_id):
    db = get_db()

    rows = db.execute(
        """
        SELECT
            coin_id,
            symbol,
            name,

            SUM(
                CASE
                    WHEN type = 'BUY'
                    THEN quantity
                    ELSE -quantity
                END
            ) AS quantity,

            SUM(
                CASE
                    WHEN type = 'BUY'
                    THEN total
                    ELSE 0
                END
            ) AS invested

        FROM transactions

        WHERE user_id = ?

        GROUP BY coin_id, symbol, name

        HAVING quantity > 0
        """,
        (user_id,)
    ).fetchall()

    return rows