from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from project.app.database import get_db_session
from project.app.services import scheduler_service
from project.app.auth.dependencies import require_role
import random

router = APIRouter(prefix="/scheduler", tags=["Scheduler"])


@router.get("/next")
def next_request(
    db: Session = Depends(get_db_session),
    user=Depends(require_role("admin")),
):
    return scheduler_service.get_next_request(db)


@router.post("/process/{request_id}")
def process(request_id: int, db: Session = Depends(get_db_session)):
    req = scheduler_service.get_next_request(db)

    if not req:
        return {"message": "No pending requests"}

    scheduler_service.mark_processing(db, req)
    
    # Simulate token usage and log cost
    tokens_in = random.randint(50, 200)
    tokens_out = random.randint(100, 500)
    scheduler_service.log_usage_and_cost(db, req, tokens_in, tokens_out)

    scheduler_service.mark_completed(db, req)

    return {
        "message": "Processed successfully",
        "request_id": req.id,
        "status": req.status,
        "tokens_in": tokens_in,
        "tokens_out": tokens_out
    }