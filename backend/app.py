from flask import Flask, jsonify
from flask_cors import CORS

from config import Config
from database.database import init_app

from routes.auth import auth_bp
from routes.crypto import crypto_bp
from routes.portfolio import portfolio_bp
from routes.transactions import transactions_bp


def create_app():
    app = Flask(__name__)

    app.config.from_object(Config)

    CORS(
        app,
        resources={
            r"/api/*": {
                "origins": "*"
            }
        }
    )

    init_app(app)

    app.register_blueprint(auth_bp)
    app.register_blueprint(crypto_bp)
    app.register_blueprint(portfolio_bp)
    app.register_blueprint(transactions_bp)

    @app.route("/")
    def home():
        return jsonify({
            "name": "Crypto Portfolio API",
            "status": "running",
            "version": "1.0.0"
        })

    @app.route("/api/health")
    def health():
        return jsonify({
            "status": "healthy"
        })

    return app


app = create_app()


if __name__ == "__main__":
    app.run(
        host="127.0.0.1",
        port=5000,
        debug=True
    )