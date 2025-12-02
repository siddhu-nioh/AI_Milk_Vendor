from pydantic import BaseModel, Field
from typing import Optional
from datetime import datetime
import uuid

class Payment(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    userId: str
    orderId: str
    amount: float
    currency: str = "INR"
    status: str = "pending"  # pending | completed | failed | refunded
    method: str  # card | upi | netbanking | wallet
    gatewayReference: Optional[str] = None
    gatewayResponse: Optional[dict] = None
    createdAt: datetime = Field(default_factory=datetime.utcnow)
    updatedAt: datetime = Field(default_factory=datetime.utcnow)

class PaymentCreate(BaseModel):
    orderId: str
    amount: float
    method: str

class PaymentResponse(BaseModel):
    id: str
    orderId: str
    amount: float
    status: str
    method: str
    createdAt: datetime