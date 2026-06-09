"""Service layer implementations."""

from project.app.database import SessionLocal
from project.app.models.request import Request
from project.app.models.token_usage import TokenUsage
from project.app.models.cost_log import CostLog


def create_request(db, user_id: int, prompt: str, scheduling_decision: str = "auto"):
    request = Request(user_id=user_id, prompt=prompt, scheduling_decision=scheduling_decision)
    db.add(request)
    db.commit()
    db.refresh(request)
    return request
