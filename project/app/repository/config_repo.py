from sqlalchemy.orm import Session
from project.app.models.config import SystemConfig


def get_config(db: Session):
    return db.query(SystemConfig).first()


def create_config(db: Session, config: SystemConfig):
    db.add(config)
    db.commit()
    db.refresh(config)
    return config


def update_config(db: Session, config: SystemConfig):
    db.commit()
    db.refresh(config)
    return config