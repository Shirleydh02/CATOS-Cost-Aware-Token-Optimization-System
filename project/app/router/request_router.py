from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from project.app.database import get_db_session
from project.app.schemas.request_schema import RequestCreate, RequestResponse
from project.app.services import request_service
from project.app.auth.dependencies import get_current_user

router = APIRouter(prefix="/requests", tags=["Requests"])


@router.post("/", response_model=RequestResponse)
def create_request(
    request_in: RequestCreate,
    user=Depends(get_current_user),
    db: Session = Depends(get_db_session),
):
    return request_service.create_request(db, request_in, user.id)


@router.get("/", response_model=list[RequestResponse])
def get_requests(db: Session = Depends(get_db_session)):
    return request_service.get_all_requests(db)