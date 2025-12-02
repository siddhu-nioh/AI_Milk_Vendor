from pydantic import BaseModel, Field
from typing import List, Optional
from datetime import datetime, date
import uuid

class SubscriptionPlan(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    customerId: str
    vendorId: str
    productId: str
    title: str
    description: Optional[str] = None
    planType: str  # basic | standard | premium | custom
    quantityPerDelivery: float
    frequency: str  # daily | alternate | customDaysOfWeek
    customDays: List[int] = []  # [0,1,2,3,4,5,6] for Sun-Sat
    startDate: date
    endDate: Optional[date] = None
    status: str = "active"  # active | paused | cancelled
    deliverySlot: str  # morning | afternoon | evening
    pricePerCycle: float
    offerApplied: Optional[str] = None
    skipDates: List[date] = []  # vacation mode
    addressId: str
    createdAt: datetime = Field(default_factory=datetime.utcnow)
    updatedAt: datetime = Field(default_factory=datetime.utcnow)

class SubscriptionCreate(BaseModel):
    vendorId: str
    productId: str
    title: str
    description: Optional[str] = None
    planType: str
    quantityPerDelivery: float
    frequency: str
    customDays: List[int] = []
    startDate: date
    endDate: Optional[date] = None
    deliverySlot: str
    pricePerCycle: float
    offerApplied: Optional[str] = None
    addressId: str

class SubscriptionUpdate(BaseModel):
    status: Optional[str] = None
    quantityPerDelivery: Optional[float] = None
    skipDates: Optional[List[date]] = None
    deliverySlot: Optional[str] = None

class SubscriptionResponse(BaseModel):
    id: str
    customerId: str
    vendorId: str
    productId: str
    title: str
    planType: str
    quantityPerDelivery: float
    frequency: str
    status: str
    deliverySlot: str
    pricePerCycle: float
    startDate: date
    endDate: Optional[date]