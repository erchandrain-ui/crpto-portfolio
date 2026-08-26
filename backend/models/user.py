from werkzeug.security import generate_password_hash, check_password_hash
from database.database import get_db


def create_user(name, email, password):
    db = get_db()

    password_hash = generate_password_hash(password)

    cursor = db.execute(
        """
        INSERT INTO users (name, email, password)
        VALUES (?, ?, ?)
        """,
        (name, email.lower(), password_hash)
    )

    db.commit()

    return cursor.lastrowid


def get_user_by_email(email):
    db = get_db()

    return db.execute(
        """
        SELECT *
        FROM users
        WHERE email = ?
        """,
        (email.lower(),)
    ).fetchone()


def verify_password(user, password):
    return check_password_hash(
        user["password"],
        password
    )