"""SQLAlchemy TokenUsage model."""

from sqlalchemy import Column, Integer, ForeignKey
from sqlalchemy.orm import relationship
from project.app.database import Base


class TokenUsage(Base):
    __tablename__ = "token_usage"

    id = Column(Integer, primary_key=True, index=True)
    request_id = Column(Integer, ForeignKey("requests.id"), nullable=False)
    input_tokens_est = Column(Integer, nullable=False)
    output_tokens_est = Column(Integer, nullable=False)
    input_tokens_actual = Column(Integer, nullable=True)
    output_tokens_actual = Column(Integer, nullable=True)

    request = relationship("Request", back_populates="token_usage")
    