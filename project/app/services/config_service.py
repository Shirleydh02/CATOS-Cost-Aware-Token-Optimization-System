from project.app.repository import config_repo
from project.app.models.config import SystemConfig


def create_or_update_config(db, config_in, admin_user):
    if admin_user.role != "admin":
        raise Exception("Not authorized")

    config = config_repo.get_config(db)

    if not config:
        config = SystemConfig(**config_in.dict())
        return config_repo.create_config(db, config)

    config.token_price = config_in.token_price
    config.max_request_cost = config_in.max_request_cost
    config.max_concurrent_requests = config_in.max_concurrent_requests

    return config_repo.update_config(db, config)

def get_config(db):
    return config_repo.get_config(db)