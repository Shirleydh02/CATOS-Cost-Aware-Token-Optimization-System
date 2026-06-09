"""SQLAlchemy CostLog model."""

from sqlalchemy import Column, Integer, ForeignKey, Float
from sqlalchemy.orm import relationship
from project.app.database import Base


class CostLog(Base):
    __tablename__ = "cost_logs"

    id = Column(Integer, primary_key=True, index=True)
    request_id = Column(Integer, ForeignKey("requests.id"), nullable=False)
    estimated_cost = Column(Float, nullable=False)
    actual_cost = Column(Float, nullable=True)

    request = relationship("Request", back_populates="cost_log")
