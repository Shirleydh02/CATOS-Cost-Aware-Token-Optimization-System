from sqlalchemy.orm import Session
from project.app.models.cost_log import CostLog


def create_cost_log(db: Session, cost_log: CostLog):
    db.add(cost_log)
    db.commit()
    db.refresh(cost_log)
    return cost_log