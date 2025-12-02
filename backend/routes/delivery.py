from fastapi import APIRouter, HTTPException, Depends
from models.order import OrderStatusUpdate, TrackingEvent
from models.delivery_agent import DeliveryAgentCreate, DeliveryAgentProfile
from middleware.auth import get_current_user, require_role
from motor.motor_asyncio import AsyncIOMotorDatabase
from database import get_db
from datetime import datetime, timedelta

router = APIRouter(dependencies=[Depends(require_role(["delivery_agent"]))])

@router.post("/profile")
async def create_profile(
    profile_data: DeliveryAgentCreate,
    db: AsyncIOMotorDatabase = Depends(get_db),
    current_user: dict = Depends(get_current_user)
):
    # Check if profile exists
    existing = await db.delivery_agents.find_one({"userId": current_user["id"]})
    if existing:
        raise HTTPException(status_code=400, detail="Profile already exists")
    
    profile = DeliveryAgentProfile(
        userId=current_user["id"],
        **profile_data.model_dump()
    )
    
    profile_dict = profile.model_dump()
    profile_dict['createdAt'] = profile.createdAt
    profile_dict['updatedAt'] = profile.updatedAt
    
    await db.delivery_agents.insert_one(profile_dict)
    
    return {"message": "Profile created successfully", "profile": profile_dict}

@router.get("/profile")
async def get_profile(
    db: AsyncIOMotorDatabase = Depends(get_db),
    current_user: dict = Depends(get_current_user)
):
    profile = await db.delivery_agents.find_one({"userId": current_user["id"]})
    if not profile:
        raise HTTPException(status_code=404, detail="Profile not found")
    
    return profile

@router.get("/orders/assigned")
async def get_assigned_orders(
    db: AsyncIOMotorDatabase = Depends(get_db),
    current_user: dict = Depends(get_current_user)
):
    profile = await db.delivery_agents.find_one({"userId": current_user["id"]})
    if not profile:
        raise HTTPException(status_code=404, detail="Profile not found")
    
    orders_cursor = db.orders.find({
        "deliveryAgentId": profile["id"],
        "status": {"$in": ["packed", "out_for_delivery"]}
    }).sort("scheduledDate", 1)
    orders = await orders_cursor.to_list(length=100)
    
    return orders

@router.patch("/orders/{order_id}/status")
async def update_order_status(
    order_id: str,
    update_data: OrderStatusUpdate,
    db: AsyncIOMotorDatabase = Depends(get_db),
    current_user: dict = Depends(get_current_user)
):
    profile = await db.delivery_agents.find_one({"userId": current_user["id"]})
    if not profile:
        raise HTTPException(status_code=404, detail="Profile not found")
    
    order = await db.orders.find_one({"id": order_id, "deliveryAgentId": profile["id"]})
    if not order:
        raise HTTPException(status_code=404, detail="Order not found or not assigned to you")
    
    # Add tracking event
    tracking_event = {
        "status": update_data.status,
        "timestamp": datetime.utcnow(),
        "note": update_data.note
    }
    
    update_dict = {
        "status": update_data.status,
        "updatedAt": datetime.utcnow()
    }
    
    if update_data.status == "delivered":
        update_dict["deliveredAt"] = datetime.utcnow()
        # Update agent stats
        await db.delivery_agents.update_one(
            {"id": profile["id"]},
            {"$inc": {"completedDeliveries": 1, "earnings": order.get("total", 0) * 0.1}}  # 10% commission
        )
    elif update_data.status == "failed":
        await db.delivery_agents.update_one(
            {"id": profile["id"]},
            {"$inc": {"failedDeliveries": 1}}
        )
    
    await db.orders.update_one(
        {"id": order_id},
        {
            "$set": update_dict,
            "$push": {"trackingEvents": tracking_event}
        }
    )
    
    return {"message": "Order status updated successfully"}

@router.get("/earnings")
async def get_earnings(
    db: AsyncIOMotorDatabase = Depends(get_db),
    current_user: dict = Depends(get_current_user)
):
    profile = await db.delivery_agents.find_one({"userId": current_user["id"]})
    if not profile:
        raise HTTPException(status_code=404, detail="Profile not found")
    
    # Get last 30 days delivered orders
    thirty_days_ago = datetime.now() - timedelta(days=30)
    delivered_orders_cursor = db.orders.find({
        "deliveryAgentId": profile["id"],
        "status": "delivered",
        "deliveredAt": {"$gte": thirty_days_ago}
    })
    delivered_orders = await delivered_orders_cursor.to_list(length=1000)
    
    earnings_30_days = sum(order.get("total", 0) * 0.1 for order in delivered_orders)
    
    return {
        "totalEarnings": profile.get("earnings", 0),
        "earnings30Days": round(earnings_30_days, 2),
        "completedDeliveries": profile.get("completedDeliveries", 0),
        "totalDeliveries": profile.get("totalDeliveries", 0),
        "rating": profile.get("rating", 0)
    }

@router.get("/history")
async def get_delivery_history(
    db: AsyncIOMotorDatabase = Depends(get_db),
    current_user: dict = Depends(get_current_user)
):
    profile = await db.delivery_agents.find_one({"userId": current_user["id"]})
    if not profile:
        raise HTTPException(status_code=404, detail="Profile not found")
    
    orders_cursor = db.orders.find({
        "deliveryAgentId": profile["id"]
    }).sort("createdAt", -1)
    orders = await orders_cursor.to_list(length=100)
    
    return orders