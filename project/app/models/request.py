from sqlalchemy import Column, Integer, String, Text, ForeignKey, DateTime
from sqlalchemy.orm import relationship
from datetime import datetime
from project.app.database import Base


class Request(Base):
    __tablename__ = "requests"

    id = Column(Integer, primary_key=True)
    user_id = Column(Integer, ForeignKey("users.id"))
    prompt = Column(Text)
    scheduling_decision = Column(String)

    status = Column(String, default="pending", nullable=False)
    priority = Column(Integer, default=1, nullable=False)

    created_at = Column(DateTime, default=datetime.utcnow)

    user = relationship("User", back_populates="requests")

    token_usage = relationship(
    "TokenUsage",
    back_populates="request",
    cascade="all, delete-orphan")

    cost_log = relationship(
    "CostLog",
    back_populates="request",
    uselist=False,
    cascade="all, delete-orphan")