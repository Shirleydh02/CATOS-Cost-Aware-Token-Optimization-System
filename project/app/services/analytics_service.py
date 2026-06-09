
from sqlalchemy.orm import Session
from sqlalchemy import func
from project.app.models.request import Request
from project.app.models.user import User
from project.app.models.token_usage import TokenUsage
from project.app.models.cost_log import CostLog

def get_status_summary(db: Session):
    stats = db.query(Request.status, func.count(Request.id)).group_by(Request.status).all()
    return {status: count for status, count in stats}

def get_priority_summary(db: Session):
    stats = db.query(Request.priority, func.count(Request.id)).group_by(Request.priority).all()
    # Map raw priority integers to labels
    labels = {1: "Low", 2: "Medium", 3: "High"}
    return {labels.get(p, str(p)): count for p, count in stats}

def get_user_usage_stats(db: Session):
    # Join User -> Request -> TokenUsage/CostLog
    stats = db.query(
        User.username,
        func.count(Request.id).label("request_count"),
        func.sum(TokenUsage.input_tokens_actual).label("input_tokens"),
        func.sum(TokenUsage.output_tokens_actual).label("output_tokens"),
        func.sum(CostLog.actual_cost).label("total_cost")
    ).outerjoin(Request, User.id == Request.user_id)\
     .outerjoin(TokenUsage, Request.id == TokenUsage.request_id)\
     .outerjoin(CostLog, Request.id == CostLog.request_id)\
     .group_by(User.username).all()

    return [
        {
            "username": s.username,
            "requests": s.request_count,
            "input_tokens": float(s.input_tokens or 0),
            "output_tokens": float(s.output_tokens or 0),
            "total_cost": float(s.total_cost or 0)
        }
        for s in stats
    ]
