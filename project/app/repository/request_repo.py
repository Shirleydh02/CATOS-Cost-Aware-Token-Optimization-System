from sqlalchemy.orm import Session
from project.app.models.request import Request


def create_request(db: Session, request: Request):
    db.add(request)
    db.commit()
    db.refresh(request)
    return request

def get_request_by_id(db, request_id: int):
    return db.query(Request).filter(Request.id == request_id).first()

def get_all_requests(db):
    return db.query(Request).all()