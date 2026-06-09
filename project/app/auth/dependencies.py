from fastapi import Depends, HTTPException
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from sqlalchemy.orm import Session
from project.app.database import get_db_session
from project.app.repository import user_repo
from jose import jwt


security = HTTPBearer()
SECRET_KEY = "secret"


def get_current_user(
    cred: HTTPAuthorizationCredentials = Depends(security),
    db: Session = Depends(get_db_session),
):
    try:
        payload = jwt.decode(cred.credentials, SECRET_KEY, algorithms=["HS256"])
        user_id = payload.get("user_id")
        if not user_id:
            raise HTTPException(status_code=401, detail="Invalid token payload")
    except jwt.PyJWTError as e:
        raise HTTPException(status_code=401, detail=f"Authentication failed: {str(e)}")

    user = user_repo.get_user_by_id(db, user_id)
    if not user:
        raise HTTPException(status_code=401, detail="User associated with token not found")

    return user


def require_role(role: str):
    def wrapper(user=Depends(get_current_user)):
        if user.role != role:
            raise HTTPException(status_code=403, detail="Forbidden")
        return user

    return wrapper