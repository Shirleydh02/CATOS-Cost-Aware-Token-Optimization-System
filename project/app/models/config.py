"""System configuration model."""

from sqlalchemy import Column, Integer, Float, DateTime, func
from project.app.database import Base


class SystemConfig(Base):
    __tablename__ = "system_config"

    id = Column(Integer, primary_key=True, index=True)
    token_price = Column(Float, nullable=False)
    max_request_cost = Column(Float, nullable=False)
    max_concurrent_requests = Column(Integer, nullable=False)
    updated_at = Column(DateTime(timezone=True), server_default=func.now(), onupdate=func.now(), nullable=False)
