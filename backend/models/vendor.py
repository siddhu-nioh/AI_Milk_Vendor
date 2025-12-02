from pydantic import BaseModel, Field
from typing import List, Optional
from datetime import datetime
import uuid

class ServiceArea(BaseModel):
    type: str = "pincode"  # pincode | polygon
    values: List[str] = []  # pin codes or coordinates

class Vendor(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    ownerUserId: str
    brandName: str
    description: str
    logoUrl: Optional[str] = None
    documents: List[dict] = []  # {type, url, status}
    status: str = "pending"  # pending | approved | rejected
    serviceAreas: List[ServiceArea] = []
    rating: float = 0.0
    qualityScore: float = 0.0
    onTimeDeliveryScore: float = 0.0
    totalRatings: int = 0
    totalOrders: int = 0
    activeSubscriptions: int = 0
    createdAt: datetime = Field(default_factory=datetime.utcnow)
    updatedAt: datetime = Field(default_factory=datetime.utcnow)

class VendorCreate(BaseModel):
    brandName: str
    description: str
    logoUrl: Optional[str] = None
    serviceAreas: List[ServiceArea] = []

class VendorResponse(BaseModel):
    id: str
    ownerUserId: str
    brandName: str
    description: str
    logoUrl: Optional[str]
    status: str
    serviceAreas: List[ServiceArea]
    rating: float
    qualityScore: float
    onTimeDeliveryScore: float
    totalRatings: int
    totalOrders: int
    activeSubscriptions: int