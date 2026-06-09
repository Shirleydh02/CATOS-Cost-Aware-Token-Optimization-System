from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from project.app.schemas import UserCreate, UserResponse
from project.app.database import get_db_session
from project.app.schemas import UserCreate, UserResponse
from project.app.services import user_service

router = APIRouter(prefix="/users", tags=["Users"])

from project.app.auth.dependencies import get_current_user

@router.get("/me")
def get_me(user = Depends(get_current_user)):
    return user

@router.post("/", response_model=UserResponse)
def create_user(user_in: UserCreate, db: Session = Depends(get_db_session)):
    try:
        return user_service.create_user(db, user_in)
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))
    
@router.get("/{user_id}", response_model=UserResponse)
def get_user(user_id: int, db: Session = Depends(get_db_session)):
    user = user_service.get_user(db, user_id)
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    return user

@router.get("/", response_model=list[UserResponse])
def get_users(db: Session = Depends(get_db_session)):
    return user_service.get_all_users(db)