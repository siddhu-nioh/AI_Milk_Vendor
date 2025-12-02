from pydantic import BaseModel, Field
from typing import List, Optional
from datetime import datetime
import uuid

class VehicleInfo(BaseModel):
    type: str  # bike | scooter | cycle | van
    registrationNumber: Optional[str] = None

class DeliveryAgentProfile(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    userId: str
    vehicleInfo: Optional[VehicleInfo] = None
    serviceAreas: List[str] = []  # pin codes
    rating: float = 0.0
    totalDeliveries: int = 0
    completedDeliveries: int = 0
    failedDeliveries: int = 0
    earnings: float = 0.0
    isAvailable: bool = True
    status: str = "pending"  # pending | approved | rejected | suspended
    documents: List[dict] = []  # {type, url, status}
    createdAt: datetime = Field(default_factory=datetime.utcnow)
    updatedAt: datetime = Field(default_factory=datetime.utcnow)

class DeliveryAgentCreate(BaseModel):
    vehicleInfo: Optional[VehicleInfo] = None
    serviceAreas: List[str] = []

class DeliveryAgentResponse(BaseModel):
    id: str
    userId: str
    vehicleInfo: Optional[VehicleInfo]
    serviceAreas: List[str]
    rating: float
    totalDeliveries: int
    completedDeliveries: int
    earnings: float
    isAvailable: bool
    status: str