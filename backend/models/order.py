from pydantic import BaseModel, Field
from typing import List, Optional, Dict
from datetime import datetime
import uuid

class OrderItem(BaseModel):
    productId: str
    productName: str
    quantity: float
    unitPrice: float
    total: float

class TrackingEvent(BaseModel):
    status: str
    timestamp: datetime = Field(default_factory=datetime.utcnow)
    note: Optional[str] = None

class Order(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    orderNumber: str = Field(default_factory=lambda: f"ORD-{uuid.uuid4().hex[:8].upper()}")
    customerId: str
    vendorId: str
    items: List[OrderItem]
    orderType: str  # subscription_cycle | one_time
    subscriptionId: Optional[str] = None
    addressSnapshot: dict
    paymentInfo: Optional[dict] = None
    deliverySlot: str
    status: str = "pending"  # pending | confirmed | packed | out_for_delivery | delivered | cancelled | failed
    deliveryAgentId: Optional[str] = None
    trackingEvents: List[TrackingEvent] = []
    subtotal: float
    discount: float = 0.0
    total: float
    offerApplied: Optional[str] = None
    scheduledDate: datetime
    deliveredAt: Optional[datetime] = None
    createdAt: datetime = Field(default_factory=datetime.utcnow)
    updatedAt: datetime = Field(default_factory=datetime.utcnow)

class OrderCreate(BaseModel):
    vendorId: str
    items: List[OrderItem]
    addressId: str
    deliverySlot: str
    scheduledDate: datetime
    offerApplied: Optional[str] = None

class OrderStatusUpdate(BaseModel):
    status: str
    note: Optional[str] = None

class OrderResponse(BaseModel):
    id: str
    orderNumber: str
    customerId: str
    vendorId: str
    items: List[OrderItem]
    orderType: str
    status: str
    deliverySlot: str
    total: float
    scheduledDate: datetime
    createdAt: datetime