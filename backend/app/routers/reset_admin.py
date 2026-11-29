from getpass import getpass

from app.core.security import hash_password
from app.db.database import SessionLocal
from app.db.models import User


def reset_admin(username: str = "venkat") -> None:
    password = getpass("New admin password: ")
    confirmation = getpass("Confirm new admin password: ")

    if password != confirmation:
        raise ValueError("Passwords do not match")
    if not password:
        raise ValueError("Password cannot be empty")

    db = SessionLocal()
    try:
        admin = db.query(User).filter(User.role == "admin").first()
        if admin is None:
            admin = User(username=username, role="admin")
            db.add(admin)
        else:
            admin.username = username

        admin.password = hash_password(password)
        db.commit()
        print(f"Admin credentials reset for '{username}'.")
    finally:
        db.close()


if __name__ == "__main__":
    reset_admin()
