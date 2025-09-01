from datetime import datetime
from sqlalchemy import Column, Integer, String, DateTime, JSON
from app.models.database import Base


class Audit(Base):
    __tablename__ = "audits"
    
    id = Column(Integer, primary_key=True, index=True)
    subject_type = Column(String, nullable=False)
    subject_id = Column(String, nullable=False)
    action = Column(String, nullable=False)
    payload_json = Column(JSON, nullable=True)
    created_at = Column(DateTime, default=datetime.utcnow, nullable=False)