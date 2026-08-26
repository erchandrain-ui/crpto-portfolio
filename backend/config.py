import os
from dotenv import load_dotenv

load_dotenv()


class Config:
    SECRET_KEY = os.getenv(
        "SECRET_KEY",
        "development-secret-key"
    )

    JWT_EXPIRATION_HOURS = int(
        os.getenv("JWT_EXPIRATION_HOURS", "24")
    )

    COINGECKO_API_URL = os.getenv(
        "COINGECKO_API_URL",
        "https://api.coingecko.com/api/v3"
    )

    DATABASE = os.path.join(
        os.path.dirname(__file__),
        "crypto_portfolio.db"
    )