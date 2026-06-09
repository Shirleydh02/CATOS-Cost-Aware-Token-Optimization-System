from datetime import datetime
import secrets
from project.app.models.user import User
from project.app.repository import user_repo


def create_user(db, user_in):
    # Check if user already exists (by username or email)
    existing_name = db.query(User).filter(User.username == user_in.username).first()
    if existing_name:
        raise Exception("Username already taken")
    
    existing_email = db.query(User).filter(User.email == user_in.email).first()
    if existing_email:
        raise Exception("Email already registered")

    # Generate API key if not provided
    api_key = user_in.api_key or secrets.token_urlsafe(16)

    user = User(
        username=user_in.username,
        email=user_in.email,
        phone_number=user_in.phone_number,
        api_key=api_key,
        role=user_in.role or "client",
        created_at=datetime.utcnow(),
    )

    return user_repo.create_user(db, user)

def get_user(db, user_id: int):
    return user_repo.get_user_by_id(db, user_id)

def get_all_users(db):
    return user_repo.get_all_users(db)