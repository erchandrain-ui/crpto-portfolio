from flask import Blueprint, request, jsonify, current_app
from models.user import (
    create_user,
    get_user_by_email,
    verify_password
)

import jwt
from datetime import datetime, timedelta


auth_bp = Blueprint(
    "auth",
    __name__,
    url_prefix="/api/auth"
)


def generate_token(user_id):
    expiration = datetime.utcnow() + timedelta(
        hours=current_app.config["JWT_EXPIRATION_HOURS"]
    )

    payload = {
        "user_id": user_id,
        "exp": expiration
    }

    return jwt.encode(
        payload,
        current_app.config["SECRET_KEY"],
        algorithm="HS256"
    )


@auth_bp.route("/register", methods=["POST"])
def register():
    data = request.get_json() or {}

    name = data.get("name", "").strip()
    email = data.get("email", "").strip()
    password = data.get("password", "")

    if not name or not email or not password:
        return jsonify({
            "message": "Name, email and password are required"
        }), 400

    if len(password) < 6:
        return jsonify({
            "message": "Password must be at least 6 characters"
        }), 400

    existing = get_user_by_email(email)

    if existing:
        return jsonify({
            "message": "Email already registered"
        }), 409

    user_id = create_user(
        name,
        email,
        password
    )

    token = generate_token(user_id)

    return jsonify({
        "message": "Registration successful",
        "token": token,
        "user": {
            "id": user_id,
            "name": name,
            "email": email.lower()
        }
    }), 201


@auth_bp.route("/login", methods=["POST"])
def login():
    data = request.get_json() or {}

    email = data.get("email", "").strip()
    password = data.get("password", "")

    if not email or not password:
        return jsonify({
            "message": "Email and password are required"
        }), 400

    user = get_user_by_email(email)

    if not user:
        return jsonify({
            "message": "Invalid email or password"
        }), 401

    if not verify_password(user, password):
        return jsonify({
            "message": "Invalid email or password"
        }), 401

    token = generate_token(user["id"])

    return jsonify({
        "message": "Login successful",
        "token": token,
        "user": {
            "id": user["id"],
            "name": user["name"],
            "email": user["email"]
        }
    })