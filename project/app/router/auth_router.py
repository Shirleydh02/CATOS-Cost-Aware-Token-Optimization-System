from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from project.app.database import get_db_session
from project.app.repository import user_repo
from project.app.auth.security import create_access_token
from project.app.schemas.user_schema import UserCreate, UserResponse, RegistrationResponse
from project.app.services import user_service

router = APIRouter(prefix="/auth", tags=["Auth"])


@router.post("/login")
def login(username: str, api_key: str, db: Session = Depends(get_db_session)):
    user = user_repo.get_user_by_username_or_api(db, username, api_key)

    if not user:
        raise HTTPException(status_code=401, detail="Invalid credentials")

    token = create_access_token({"user_id": user.id})
    return {"access_token": token, "token_type": "bearer"}


@router.post("/register", response_model=RegistrationResponse)
def register(user_in: UserCreate, db: Session = Depends(get_db_session)):
    try:
        # Registration defaults to 'client' role if not specified, 
        # but we enforce 'client' or 'user' for public registration
        if user_in.role not in ["client", "user"]:
            user_in.role = "client"
            
        return user_service.create_user(db, user_in)
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))