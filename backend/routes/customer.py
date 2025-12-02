from fastapi import APIRouter, HTTPException, Depends, Query
from models.vendor import VendorResponse
from models.product import ProductResponse
from models.subscription import SubscriptionCreate, SubscriptionUpdate, SubscriptionResponse
from models.order import OrderCreate, OrderResponse, OrderItem, TrackingEvent
from middleware.auth import get_current_user, require_role
from motor.motor_asyncio import AsyncIOMotorDatabase
from database import get_db
from typing import List, Optional
from datetime import datetime

router = APIRouter(dependencies=[Depends(require_role(["customer"]))])

@router.get("/vendors")
async def get_vendors(
    pincode: Optional[str] = Query(None),
    db: AsyncIOMotorDatabase = Depends(get_db),
    current_user: dict = Depends(get_current_user)
):
    # Get approved vendors
    query = {"status": "approved"}
    
    if pincode:
        query["serviceAreas"] = {
            "$elemMatch": {
                "type": "pincode",
                "values": pincode
            }
        }
    
    vendors_cursor = db.vendors.find(query)
    vendors = await vendors_cursor.to_list(length=100)
    
    # Sort by quality score and rating
    vendors_sorted = sorted(vendors, key=lambda x: (x.get("qualityScore", 0) + x.get("rating", 0)), reverse=True)
    
    return [{"id": v["id"], "brandName": v["brandName"], "description": v["description"], 
             "logoUrl": v.get("logoUrl"), "rating": v.get("rating", 0), "qualityScore": v.get("qualityScore", 0),
             "onTimeDeliveryScore": v.get("onTimeDeliveryScore", 0)} for v in vendors_sorted]

@router.get("/products")
async def get_products(
    vendorId: str = Query(...),
    db: AsyncIOMotorDatabase = Depends(get_db),
    current_user: dict = Depends(get_current_user)
):
    products_cursor = db.products.find({"vendorId": vendorId, "isActive": True})
    products = await products_cursor.to_list(length=100)
    return products

@router.post("/subscriptions")
async def create_subscription(
    subscription_data: SubscriptionCreate,
    db: AsyncIOMotorDatabase = Depends(get_db),
    current_user: dict = Depends(get_current_user)
):
    from models.subscription import SubscriptionPlan
    
    # Get user's address
    user = await db.users.find_one({"id": current_user["id"]})
    address = next((addr for addr in user.get("addresses", []) if addr["id"] == subscription_data.addressId), None)
    if not address:
        raise HTTPException(status_code=404, detail="Address not found")
    
    # Create subscription
    subscription = SubscriptionPlan(
        customerId=current_user["id"],
        **subscription_data.model_dump()
    )
    
    sub_dict = subscription.model_dump()
    sub_dict['startDate'] = subscription.startDate.isoformat()
    if subscription.endDate:
        sub_dict['endDate'] = subscription.endDate.isoformat()
    sub_dict['skipDates'] = [d.isoformat() for d in subscription.skipDates]
    sub_dict['createdAt'] = subscription.createdAt
    sub_dict['updatedAt'] = subscription.updatedAt
    
    await db.subscriptions.insert_one(sub_dict)
    
    # Update vendor's active subscriptions count
    await db.vendors.update_one(
        {"id": subscription_data.vendorId},
        {"$inc": {"activeSubscriptions": 1}}
    )
    
    return {"message": "Subscription created successfully", "subscription": sub_dict}

@router.get("/subscriptions")
async def get_subscriptions(
    db: AsyncIOMotorDatabase = Depends(get_db),
    current_user: dict = Depends(get_current_user)
):
    subs_cursor = db.subscriptions.find({"customerId": current_user["id"]})
    subscriptions = await subs_cursor.to_list(length=100)
    return subscriptions

@router.patch("/subscriptions/{subscription_id}")
async def update_subscription(
    subscription_id: str,
    update_data: SubscriptionUpdate,
    db: AsyncIOMotorDatabase = Depends(get_db),
    current_user: dict = Depends(get_current_user)
):
    subscription = await db.subscriptions.find_one({"id": subscription_id, "customerId": current_user["id"]})
    if not subscription:
        raise HTTPException(status_code=404, detail="Subscription not found")
    
    update_dict = {k: v for k, v in update_data.model_dump(exclude_unset=True).items() if v is not None}
    if "skipDates" in update_dict:
        update_dict["skipDates"] = [d.isoformat() if hasattr(d, 'isoformat') else d for d in update_dict["skipDates"]]
    update_dict["updatedAt"] = datetime.utcnow()
    
    await db.subscriptions.update_one({"id": subscription_id}, {"$set": update_dict})
    
    return {"message": "Subscription updated successfully"}

@router.post("/orders")
async def create_order(
    order_data: OrderCreate,
    db: AsyncIOMotorDatabase = Depends(get_db),
    current_user: dict = Depends(get_current_user)
):
    from models.order import Order
    
    # Get user's address
    user = await db.users.find_one({"id": current_user["id"]})
    address = next((addr for addr in user.get("addresses", []) if addr["id"] == order_data.addressId), None)
    if not address:
        raise HTTPException(status_code=404, detail="Address not found")
    
    # Calculate totals
    subtotal = sum(item.total for item in order_data.items)
    discount = 0.0
    total = subtotal - discount
    
    # Create order
    order = Order(
        customerId=current_user["id"],
        vendorId=order_data.vendorId,
        items=order_data.items,
        orderType="one_time",
        addressSnapshot=address,
        deliverySlot=order_data.deliverySlot,
        subtotal=subtotal,
        discount=discount,
        total=total,
        offerApplied=order_data.offerApplied,
        scheduledDate=order_data.scheduledDate,
        trackingEvents=[TrackingEvent(status="pending", note="Order placed")]
    )
    
    order_dict = order.model_dump()
    order_dict['scheduledDate'] = order.scheduledDate
    order_dict['createdAt'] = order.createdAt
    order_dict['updatedAt'] = order.updatedAt
    order_dict['trackingEvents'] = [{"status": e.status, "timestamp": e.timestamp, "note": e.note} for e in order.trackingEvents]
    
    await db.orders.insert_one(order_dict)
    
    # Update vendor's total orders
    await db.vendors.update_one(
        {"id": order_data.vendorId},
        {"$inc": {"totalOrders": 1}}
    )
    
    return {"message": "Order placed successfully", "order": order_dict}

@router.get("/orders")
async def get_orders(
    db: AsyncIOMotorDatabase = Depends(get_db),
    current_user: dict = Depends(get_current_user)
):
    orders_cursor = db.orders.find({"customerId": current_user["id"]}).sort("createdAt", -1)
    orders = await orders_cursor.to_list(length=100)
    return orders

@router.get("/analytics/summary")
async def get_analytics(
    db: AsyncIOMotorDatabase = Depends(get_db),
    current_user: dict = Depends(get_current_user)
):
    from datetime import datetime, timedelta
    
    # Get current month's data
    current_month_start = datetime.now().replace(day=1, hour=0, minute=0, second=0, microsecond=0)
    
    orders_cursor = db.orders.find({
        "customerId": current_user["id"],
        "createdAt": {"$gte": current_month_start},
        "status": {"$in": ["delivered", "out_for_delivery"]}
    })
    orders = await orders_cursor.to_list(length=1000)
    
    total_liters = 0
    total_spend = 0
    total_savings = 0
    
    for order in orders:
        total_spend += order.get("total", 0)
        total_savings += order.get("discount", 0)
        for item in order.get("items", []):
            if "milk" in item.get("productName", "").lower():
                total_liters += item.get("quantity", 0)
    
    avg_price_per_liter = (total_spend / total_liters) if total_liters > 0 else 0
    
    return {
        "totalLitersThisMonth": round(total_liters, 2),
        "totalSpend": round(total_spend, 2),
        "totalSavings": round(total_savings, 2),
        "avgPricePerLiter": round(avg_price_per_liter, 2),
        "ordersThisMonth": len(orders)
    }

@router.post("/addresses")
async def add_address(
    address: dict,
    db: AsyncIOMotorDatabase = Depends(get_db),
    current_user: dict = Depends(get_current_user)
):
    from models.user import Address
    import uuid
    
    new_address = Address(
        id=str(uuid.uuid4()),
        label=address.get("label", ""),
        fullAddress=address.get("fullAddress", ""),
        coordinates=address.get("coordinates"),
        pinCode=address.get("pinCode"),
        isDefault=address.get("isDefault", False)
    )
    
    # If this is the default address, unset others
    if new_address.isDefault:
        await db.users.update_one(
            {"id": current_user["id"]},
            {"$set": {"addresses.$[].isDefault": False}}
        )
    
    await db.users.update_one(
        {"id": current_user["id"]},
        {"$push": {"addresses": new_address.model_dump()}}
    )
    
    return {"message": "Address added successfully", "address": new_address}