from fastapi import APIRouter, HTTPException, Depends
from models.user import User, UserRegister, UserLogin, UserResponse
from utils.auth import hash_password, verify_password, create_access_token
from motor.motor_asyncio import AsyncIOMotorDatabase
from database import get_db
from middleware.auth import get_current_user
from datetime import datetime

router = APIRouter()

@router.post("/register")
async def register(user_data: UserRegister, db: AsyncIOMotorDatabase = Depends(get_db)):
    # Check if user exists
    existing_user = await db.users.find_one({"email": user_data.email})
    if existing_user:
        raise HTTPException(status_code=400, detail="Email already registered")
    
    # Create user
    user = User(
        name=user_data.name,
        email=user_data.email,
        phone=user_data.phone,
        passwordHash=hash_password(user_data.password),
        role=user_data.role
    )
    
    user_dict = user.model_dump()
    user_dict['createdAt'] = user.createdAt
    user_dict['updatedAt'] = user.updatedAt
    
    await db.users.insert_one(user_dict)
    
    # Create access token
    access_token = create_access_token(
        data={"sub": user.email, "id": user.id, "role": user.role}
    )
    
    return {
        "message": "User registered successfully",
        "access_token": access_token,
        "token_type": "bearer",
        "user": UserResponse(
            id=user.id,
            name=user.name,
            email=user.email,
            phone=user.phone,
            role=user.role,
            addresses=user.addresses,
            preferences=user.preferences,
            isActive=user.isActive
        )
    }

@router.post("/login")
async def login(credentials: UserLogin, db: AsyncIOMotorDatabase = Depends(get_db)):
    # Find user
    user = await db.users.find_one({"email": credentials.email})
    if not user:
        raise HTTPException(status_code=401, detail="Invalid email or password")
    
    # Verify password
    if not verify_password(credentials.password, user["passwordHash"]):
        raise HTTPException(status_code=401, detail="Invalid email or password")
    
    # Create access token
    access_token = create_access_token(
        data={"sub": user["email"], "id": user["id"], "role": user["role"]}
    )
    
    return {
        "message": "Login successful",
        "access_token": access_token,
        "token_type": "bearer",
        "user": UserResponse(
            id=user["id"],
            name=user["name"],
            email=user["email"],
            phone=user["phone"],
            role=user["role"],
            addresses=user.get("addresses", []),
            preferences=user.get("preferences", {}),
            isActive=user.get("isActive", True)
        )
    }

@router.get("/me")
async def get_current_user_info(db: AsyncIOMotorDatabase = Depends(get_db), current_user: dict = Depends(get_current_user)):
    from middleware.auth import get_current_user as auth_get_current_user
    user = await db.users.find_one({"id": current_user["id"]})
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    
    return UserResponse(
        id=user["id"],
        name=user["name"],
        email=user["email"],
        phone=user["phone"],
        role=user["role"],
        addresses=user.get("addresses", []),
        preferences=user.get("preferences", {}),
        isActive=user.get("isActive", True)
    )