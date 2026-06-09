from logging import config

from sqlalchemy.orm import Session
from project.app.models.request import Request
from project.app.models.token_usage import TokenUsage
from project.app.models.cost_log import CostLog
from project.app.repository import config_repo


def calculate_priority(input_tokens, output_tokens, max_cost):
    total = input_tokens + output_tokens

    if total < 50:
        return 3, "low cost → high priority"
    elif total < 100:
        return 2, "medium cost"
    return 1, "high cost → low priority"


def assign_priority(db: Session, request, input_tokens, output_tokens):
    config = config_repo.get_config(db)

    max_cost = config.max_request_cost if config else 100

    priority, decision = calculate_priority(
        input_tokens,
        output_tokens,
        max_cost,
    )

    request.priority = priority
    request.scheduling_decision = decision

    return request


def get_next_request(db: Session):
    return (
        db.query(Request)
        .filter(Request.status == "pending")
        .order_by(Request.priority.desc())
        .first()
    )


def mark_processing(db: Session, request: Request):
    request.status = "processing"
    db.commit()
    db.refresh(request)
    return request


def log_usage_and_cost(db: Session, request: Request, tokens_in: int, tokens_out: int):
    # Get config for token price
    config = config_repo.get_config(db)
    token_price = config.token_price if config else 0.002

    # Create TokenUsage
    usage = TokenUsage(
        request_id=request.id,
        input_tokens_est=tokens_in,
        output_tokens_est=tokens_out,
        input_tokens_actual=tokens_in,
        output_tokens_actual=tokens_out
    )
    db.add(usage)

    # Calculate Cost
    total_cost = (tokens_in + tokens_out) * token_price
    cost_log = CostLog(
        request_id=request.id,
        estimated_cost=total_cost,
        actual_cost=total_cost
    )
    db.add(cost_log)
    db.commit()
    return usage, cost_log


def mark_completed(db: Session, request: Request):
    request.status = "completed"
    db.commit()
    return request