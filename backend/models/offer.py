from pydantic import BaseModel, Field
from typing import List, Optional
from datetime import datetime
import uuid

class Offer(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    code: str
    title: str
    description: str
    discountType: str  # percentage | fixed
    discountValue: float
    maxDiscount: Optional[float] = None
    minOrderValue: float = 0.0
    applicableRoles: List[str] = ["customer"]
    applicableVendorIds: List[str] = []
    usageLimit: Optional[int] = None
    usedCount: int = 0
    isActive: bool = True
    startDate: datetime = Field(default_factory=datetime.utcnow)
    expiryDate: datetime
    createdAt: datetime = Field(default_factory=datetime.utcnow)
    updatedAt: datetime = Field(default_factory=datetime.utcnow)

class OfferCreate(BaseModel):
    code: str
    title: str
    description: str
    discountType: str
    discountValue: float
    maxDiscount: Optional[float] = None
    minOrderValue: float = 0.0
    applicableVendorIds: List[str] = []
    expiryDate: datetime

class OfferResponse(BaseModel):
    id: str
    code: str
    title: str
    description: str
    discountType: str
    discountValue: float
    isActive: bool
    expiryDate: datetime