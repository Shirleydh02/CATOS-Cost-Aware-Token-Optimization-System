from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from project.app.schemas import SystemConfigCreate, SystemConfigResponse
from project.app.database import get_db_session
from project.app.schemas import SystemConfigCreate, SystemConfigResponse
from project.app.services import config_service
from project.app.repository import user_repo

router = APIRouter(prefix="/config", tags=["Config"])


from project.app.auth.dependencies import require_role

@router.post("/")
def update_config(
    config_in: SystemConfigCreate,
    user = Depends(require_role("admin")),
    db: Session = Depends(get_db_session)
):
    return config_service.create_or_update_config(db, config_in, user)

@router.get("/", response_model=SystemConfigResponse)
def get_config(db: Session = Depends(get_db_session)):
    config = config_service.get_config(db)

    if not config:
        raise HTTPException(status_code=404, detail="Config not found")

    return config