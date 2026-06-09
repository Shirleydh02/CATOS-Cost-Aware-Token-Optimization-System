
from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from project.app.database import get_db_session
from project.app.services import analytics_service
from project.app.auth.dependencies import get_current_user, require_role

router = APIRouter(prefix="/analytics", tags=["Analytics"])

@router.get("/summary", dependencies=[Depends(require_role("admin"))])
def get_summary(db: Session = Depends(get_db_session)):
    return {
        "status": analytics_service.get_status_summary(db),
        "priority": analytics_service.get_priority_summary(db)
    }

@router.get("/user-usage", dependencies=[Depends(require_role("admin"))])
def get_user_usage(db: Session = Depends(get_db_session)):
    return analytics_service.get_user_usage_stats(db)
