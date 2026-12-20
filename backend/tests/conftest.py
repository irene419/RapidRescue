import os

os.environ.setdefault("SECRET_KEY", "test-secret-key-test-secret-key-0000")
os.environ.setdefault("JWT_SECRET_KEY", "test-jwt-key-test-jwt-key-0000000000")

import pytest

from app import create_app


@pytest.fixture
def app():
    return create_app(
        {
            "TESTING": True,
            "SQLALCHEMY_DATABASE_URI": "sqlite:///:memory:",
            "RATELIMIT_ENABLED": False,
        }
    )