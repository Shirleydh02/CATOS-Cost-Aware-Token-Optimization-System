from sqlalchemy.orm import Session
from project.app.models.token_usage import TokenUsage


def create_token_usage(db: Session, token_usage: TokenUsage):
    db.add(token_usage)
    db.commit()
    db.refresh(token_usage)
    return token_usage