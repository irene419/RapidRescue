from app.extensions import db
from app.models import User

PASSWORD = "Passw0rd123"
REPORT = {"category": "fire", "latitude": -1.29, "longitude": 36.82}


def login(app, email, role="user"):
    with app.app_context():
        user = User(name="Tester", email=email, role=role)
        user.set_password(PASSWORD)
        db.session.add(user)
        db.session.commit()
    client = app.test_client()
    res = client.post("/api/auth/login", json={"email": email, "password": PASSWORD})
    assert res.status_code == 200
    return client


def csrf(client):
    return {"X-CSRF-TOKEN": client.get_cookie("csrf_access_token").value}


def create_report(client):
    res = client.post("/api/reports", json=REPORT, headers=csrf(client))
    assert res.status_code == 201
    return res.get_json()["report"]["reference"]


def test_anonymous_user_is_rejected(app):
    assert app.test_client().get("/api/reports").status_code == 401


def test_write_without_csrf_token_is_rejected(app):
    client = login(app, "a@example.com")
    assert client.post("/api/reports", json=REPORT).status_code == 401


def test_user_cannot_read_another_users_report(app):
    alice = login(app, "alice@example.com")
    bob = login(app, "bob@example.com")
    reference = create_report(alice)
    assert bob.get(f"/api/reports/{reference}").status_code == 404


def test_normal_user_cannot_use_admin_routes(app):
    user = login(app, "user@example.com")
    assert user.get("/api/admin/stats").status_code == 403
    assert user.get("/api/admin/reports").status_code == 403


def test_register_cannot_create_an_admin(app):
    client = app.test_client()
    res = client.post(
        "/api/auth/register",
        json={"name": "Sneaky", "email": "s@example.com", "password": PASSWORD, "role": "admin"},
    )
    assert res.status_code == 201
    assert res.get_json()["user"]["role"] == "user"


def test_invalid_coordinates_are_rejected(app):
    client = login(app, "a@example.com")
    bad = {**REPORT, "latitude": 999}
    assert client.post("/api/reports", json=bad, headers=csrf(client)).status_code == 400


def test_status_cannot_move_backwards(app):
    user = login(app, "user@example.com")
    admin = login(app, "admin@example.com", role="admin")
    reference = create_report(user)
    url = f"/api/admin/reports/{reference}/status"

    assert admin.patch(url, json={"status": "resolved"}, headers=csrf(admin)).status_code == 200
    assert admin.patch(url, json={"status": "under_review"}, headers=csrf(admin)).status_code == 409


def test_logout_revokes_the_token(app):
    client = login(app, "a@example.com")
    token = client.get_cookie("access_token_cookie").value
    assert client.post("/api/auth/logout", headers=csrf(client)).status_code == 200

    replay = app.test_client()
    replay.set_cookie("access_token_cookie", token)
    assert replay.get("/api/auth/me").status_code == 401