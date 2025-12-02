from pydantic import BaseModel, Field
from typing import Optional
from datetime import datetime
import uuid

class Product(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    vendorId: str
    name: str
    type: str  # milk | curd | paneer | ghee | buttermilk | lassi
    fatPercentage: Optional[float] = None
    isOrganic: bool = False
    isA2: bool = False
    unit: str = "litre"  # litre | ml | kg | gm | piece
    price: float
    stock: int = 0
    imageUrl: Optional[str] = None
    description: Optional[str] = None
    isActive: bool = True
    hygieneScore: float = 0.0
    freshnessRating: float = 0.0
    createdAt: datetime = Field(default_factory=datetime.utcnow)
    updatedAt: datetime = Field(default_factory=datetime.utcnow)

class ProductCreate(BaseModel):
    name: str
    type: str
    fatPercentage: Optional[float] = None
    isOrganic: bool = False
    isA2: bool = False
    unit: str = "litre"
    price: float
    stock: int = 0
    imageUrl: Optional[str] = None
    description: Optional[str] = None

class ProductResponse(BaseModel):
    id: str
    vendorId: str
    name: str
    type: str
    fatPercentage: Optional[float]
    isOrganic: bool
    isA2: bool
    unit: str
    price: float
    stock: int
    imageUrl: Optional[str]
    description: Optional[str]
    isActive: bool
    hygieneScore: float
    freshnessRating: float