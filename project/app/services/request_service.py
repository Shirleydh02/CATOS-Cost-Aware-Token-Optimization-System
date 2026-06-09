from datetime import datetime
from fastapi import HTTPException
from project.app.models import Request, TokenUsage, CostLog
from project.app.repository import request_repo, token_repo, cost_repo
from project.app.services import scheduler_service


def estimate_tokens(prompt: str):
    tokens = len(prompt.split())
    return tokens, tokens // 2


def estimate_cost(i, o):
    return (i + o) * 0.0002


def create_request(db, request_in, user_id):
    if not request_in.prompt.strip():
        raise HTTPException(status_code=400, detail="Empty prompt")

    request = Request(
        user_id=user_id,
        prompt=request_in.prompt,
        status="pending",
        created_at=datetime.utcnow(),
    )

    request = request_repo.create_request(db, request)

    i, o = estimate_tokens(request_in.prompt)

    scheduler_service.assign_priority(db, request, i, o)

    db.commit()

    token_repo.create_token_usage(
        db,
        TokenUsage(request_id=request.id, input_tokens_est=i, output_tokens_est=o),
    )

    cost_repo.create_cost_log(
        db,
        CostLog(request_id=request.id, estimated_cost=estimate_cost(i, o)),
    )
    
    return request

def get_all_requests(db):
    requests = request_repo.get_all_requests(db)

    for r in requests:
        if r.status is None:
            r.status = "pending"
        if r.priority is None:
            r.priority = 1

    return requests