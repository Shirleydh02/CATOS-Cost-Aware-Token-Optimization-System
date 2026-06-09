from sqlalchemy.orm import Session
from project.app.models.user import User


def get_user_by_id(db: Session, user_id: int):
    return db.query(User).filter(User.id == user_id).first()


def get_user_by_username_or_api(db: Session, username: str, api_key: str):
    return db.query(User).filter(
        (User.username == username) | (User.api_key == api_key)
    ).first()


def create_user(db: Session, user: User):
    db.add(user)
    db.commit()
    db.refresh(user)
    return user

def get_all_users(db):
    return db.query(User).all()