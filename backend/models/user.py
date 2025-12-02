from pydantic import BaseModel, EmailStr, Field
from typing import List, Optional
from datetime import datetime
import uuid

class Address(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    label: str
    fullAddress: str
    coordinates: Optional[dict] = None  # {lat, lng}
    pinCode: Optional[str] = None
    isDefault: bool = False

class UserPreferences(BaseModel):
    favoriteVendors: List[str] = []
    favoriteProducts: List[str] = []
    preferredDeliverySlots: List[str] = []
    qualityPreferences: dict = {}  # {organic: true, a2: true, etc}

class User(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    name: str
    email: EmailStr
    phone: str
    passwordHash: str
    role: str  # customer | vendor | admin | delivery_agent
    addresses: List[Address] = []
    preferences: Optional[UserPreferences] = UserPreferences()
    createdAt: datetime = Field(default_factory=datetime.utcnow)
    updatedAt: datetime = Field(default_factory=datetime.utcnow)
    isActive: bool = True

class UserRegister(BaseModel):
    name: str
    email: EmailStr
    phone: str
    password: str
    role: str = "customer"

class UserLogin(BaseModel):
    email: EmailStr
    password: str

class UserResponse(BaseModel):
    id: str
    name: str
    email: str
    phone: str
    role: str
    addresses: List[Address]
    preferences: Optional[UserPreferences]
    isActive: bool