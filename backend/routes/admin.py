from fastapi import APIRouter, HTTPException, Depends
from models.vendor import VendorCreate, Vendor
from models.offer import OfferCreate, Offer, OfferResponse
from middleware.auth import get_current_user, require_role
from motor.motor_asyncio import AsyncIOMotorDatabase
from database import get_db
from datetime import datetime, timedelta

router = APIRouter(dependencies=[Depends(require_role(["admin"]))])

@router.get("/dashboard")
async def get_dashboard(
    db: AsyncIOMotorDatabase = Depends(get_db),
    current_user: dict = Depends(get_current_user)
):
    # Count users by role
    customers_count = await db.users.count_documents({"role": "customer"})
    vendors_count = await db.vendors.count_documents({"status": "approved"})
    agents_count = await db.delivery_agents.count_documents({"status": "approved"})
    
    # Count active subscriptions
    active_subs = await db.subscriptions.count_documents({"status": "active"})
    
    # Get today's orders
    today_start = datetime.now().replace(hour=0, minute=0, second=0, microsecond=0)
    today_orders = await db.orders.count_documents({"createdAt": {"$gte": today_start}})
    
    # Calculate revenue (last 30 days)
    thirty_days_ago = datetime.now() - timedelta(days=30)
    orders_cursor = db.orders.find({"createdAt": {"$gte": thirty_days_ago}, "status": "delivered"})
    orders = await orders_cursor.to_list(length=10000)
    revenue = sum(order.get("total", 0) for order in orders)
    
    return {
        "totalCustomers": customers_count,
        "totalVendors": vendors_count,
        "totalDeliveryAgents": agents_count,
        "activeSubscriptions": active_subs,
        "ordersToday": today_orders,
        "revenue30Days": round(revenue, 2)
    }

@router.get("/vendors")
async def get_vendors(
    status: str = None,
    db: AsyncIOMotorDatabase = Depends(get_db),
    current_user: dict = Depends(get_current_user)
):
    query = {}
    if status:
        query["status"] = status
    
    vendors_cursor = db.vendors.find(query).sort("createdAt", -1)
    vendors = await vendors_cursor.to_list(length=200)
    return vendors

@router.patch("/vendors/{vendor_id}")
async def update_vendor_status(
    vendor_id: str,
    status_data: dict,
    db: AsyncIOMotorDatabase = Depends(get_db),
    current_user: dict = Depends(get_current_user)
):
    vendor = await db.vendors.find_one({"id": vendor_id})
    if not vendor:
        raise HTTPException(status_code=404, detail="Vendor not found")
    
    await db.vendors.update_one(
        {"id": vendor_id},
        {"$set": {"status": status_data.get("status"), "updatedAt": datetime.utcnow()}}
    )
    
    return {"message": "Vendor status updated successfully"}

@router.get("/customers")
async def get_customers(
    db: AsyncIOMotorDatabase = Depends(get_db),
    current_user: dict = Depends(get_current_user)
):
    customers_cursor = db.users.find({"role": "customer"}).sort("createdAt", -1)
    customers = await customers_cursor.to_list(length=500)
    
    # Get order stats for each customer
    result = []
    for customer in customers:
        orders_count = await db.orders.count_documents({"customerId": customer["id"]})
        subs_count = await db.subscriptions.count_documents({"customerId": customer["id"], "status": "active"})
        
        result.append({
            "id": customer["id"],
            "name": customer["name"],
            "email": customer["email"],
            "phone": customer["phone"],
            "totalOrders": orders_count,
            "activeSubscriptions": subs_count,
            "createdAt": customer["createdAt"]
        })
    
    return result

@router.get("/orders")
async def get_all_orders(
    status: str = None,
    db: AsyncIOMotorDatabase = Depends(get_db),
    current_user: dict = Depends(get_current_user)
):
    query = {}
    if status:
        query["status"] = status
    
    orders_cursor = db.orders.find(query).sort("createdAt", -1)
    orders = await orders_cursor.to_list(length=500)
    return orders

@router.post("/offers")
async def create_offer(
    offer_data: OfferCreate,
    db: AsyncIOMotorDatabase = Depends(get_db),
    current_user: dict = Depends(get_current_user)
):
    # Check if code already exists
    existing = await db.offers.find_one({"code": offer_data.code})
    if existing:
        raise HTTPException(status_code=400, detail="Offer code already exists")
    
    offer = Offer(**offer_data.model_dump())
    offer_dict = offer.model_dump()
    offer_dict['startDate'] = offer.startDate
    offer_dict['expiryDate'] = offer.expiryDate
    offer_dict['createdAt'] = offer.createdAt
    offer_dict['updatedAt'] = offer.updatedAt
    
    await db.offers.insert_one(offer_dict)
    
    return {"message": "Offer created successfully", "offer": offer_dict}

@router.get("/offers")
async def get_offers(
    db: AsyncIOMotorDatabase = Depends(get_db),
    current_user: dict = Depends(get_current_user)
):
    offers_cursor = db.offers.find({}).sort("createdAt", -1)
    offers = await offers_cursor.to_list(length=100)
    return offers

@router.patch("/offers/{offer_id}")
async def update_offer(
    offer_id: str,
    offer_data: dict,
    db: AsyncIOMotorDatabase = Depends(get_db),
    current_user: dict = Depends(get_current_user)
):
    offer = await db.offers.find_one({"id": offer_id})
    if not offer:
        raise HTTPException(status_code=404, detail="Offer not found")
    
    offer_data["updatedAt"] = datetime.utcnow()
    await db.offers.update_one({"id": offer_id}, {"$set": offer_data})
    
    return {"message": "Offer updated successfully"}

@router.delete("/offers/{offer_id}")
async def delete_offer(
    offer_id: str,
    db: AsyncIOMotorDatabase = Depends(get_db),
    current_user: dict = Depends(get_current_user)
):
    result = await db.offers.update_one(
        {"id": offer_id},
        {"$set": {"isActive": False, "updatedAt": datetime.utcnow()}}
    )
    
    if result.modified_count == 0:
        raise HTTPException(status_code=404, detail="Offer not found")
    
    return {"message": "Offer deleted successfully"}

@router.get("/delivery-agents")
async def get_delivery_agents(
    status: str = None,
    db: AsyncIOMotorDatabase = Depends(get_db),
    current_user: dict = Depends(get_current_user)
):
    query = {}
    if status:
        query["status"] = status
    
    agents_cursor = db.delivery_agents.find(query).sort("createdAt", -1)
    agents = await agents_cursor.to_list(length=200)
    return agents

@router.patch("/delivery-agents/{agent_id}")
async def update_agent_status(
    agent_id: str,
    status_data: dict,
    db: AsyncIOMotorDatabase = Depends(get_db),
    current_user: dict = Depends(get_current_user)
):
    agent = await db.delivery_agents.find_one({"id": agent_id})
    if not agent:
        raise HTTPException(status_code=404, detail="Delivery agent not found")
    
    await db.delivery_agents.update_one(
        {"id": agent_id},
        {"$set": {"status": status_data.get("status"), "updatedAt": datetime.utcnow()}}
    )
    
    return {"message": "Agent status updated successfully"}