import click
from flask.cli import with_appcontext

from .extensions import db
from .models import User
from .schemas import EMAIL_RE, password_error


@click.command("create-admin")
@click.argument("email")
@click.option("--name", prompt=True)
@click.password_option()
@with_appcontext
def create_admin(email, name, password):
    """Create an admin account. Admins cannot sign up through the API."""
    email = email.strip().lower()
    if not EMAIL_RE.match(email):
        raise click.ClickException("Invalid email address.")
    err = password_error(password)
    if err:
        raise click.ClickException(err)
    if User.query.filter_by(email=email).first():
        raise click.ClickException("A user with that email already exists.")

    user = User(name=name.strip(), email=email, role="admin")
    user.set_password(password)
    db.session.add(user)
    db.session.commit()
    click.echo(f"Admin created: {email}")