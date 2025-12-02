from fastapi import APIRouter, HTTPException, Depends
from models.product import ProductCreate, ProductResponse, Product
from models.order import OrderStatusUpdate, TrackingEvent
from middleware.auth import get_current_user, require_role
from motor.motor_asyncio import AsyncIOMotorDatabase
from database import get_db
from typing import List
from datetime import datetime, timedelta

router = APIRouter(dependencies=[Depends(require_role(["vendor"]))])

@router.get("/dashboard")
async def get_dashboard(
    db: AsyncIOMotorDatabase = Depends(get_db),
    current_user: dict = Depends(get_current_user)
):
    # Get vendor profile
    vendor = await db.vendors.find_one({"ownerUserId": current_user["id"]})
    if not vendor:
        raise HTTPException(status_code=404, detail="Vendor profile not found")
    
    # Get today's orders
    today_start = datetime.now().replace(hour=0, minute=0, second=0, microsecond=0)
    today_orders_cursor = db.orders.find({
        "vendorId": vendor["id"],
        "createdAt": {"$gte": today_start}
    })
    today_orders = await today_orders_cursor.to_list(length=1000)
    
    # Calculate today's revenue
    today_revenue = sum(order.get("total", 0) for order in today_orders)
    
    return {
        "ordersToday": len(today_orders),
        "activeSubscriptions": vendor.get("activeSubscriptions", 0),
        "revenueToday": round(today_revenue, 2),
        "onTimeDeliveryScore": vendor.get("onTimeDeliveryScore", 0),
        "rating": vendor.get("rating", 0),
        "totalOrders": vendor.get("totalOrders", 0)
    }

@router.post("/products")
async def create_product(
    product_data: ProductCreate,
    db: AsyncIOMotorDatabase = Depends(get_db),
    current_user: dict = Depends(get_current_user)
):
    # Get vendor
    vendor = await db.vendors.find_one({"ownerUserId": current_user["id"]})
    if not vendor:
        raise HTTPException(status_code=404, detail="Vendor profile not found")
    
    product = Product(
        vendorId=vendor["id"],
        **product_data.model_dump()
    )
    
    product_dict = product.model_dump()
    product_dict['createdAt'] = product.createdAt
    product_dict['updatedAt'] = product.updatedAt
    
    await db.products.insert_one(product_dict)
    
    return {"message": "Product created successfully", "product": product_dict}

@router.get("/products")
async def get_products(
    db: AsyncIOMotorDatabase = Depends(get_db),
    current_user: dict = Depends(get_current_user)
):
    vendor = await db.vendors.find_one({"ownerUserId": current_user["id"]})
    if not vendor:
        raise HTTPException(status_code=404, detail="Vendor profile not found")
    
    products_cursor = db.products.find({"vendorId": vendor["id"]})
    products = await products_cursor.to_list(length=100)
    return products

@router.patch("/products/{product_id}")
async def update_product(
    product_id: str,
    product_data: dict,
    db: AsyncIOMotorDatabase = Depends(get_db),
    current_user: dict = Depends(get_current_user)
):
    vendor = await db.vendors.find_one({"ownerUserId": current_user["id"]})
    if not vendor:
        raise HTTPException(status_code=404, detail="Vendor profile not found")
    
    product = await db.products.find_one({"id": product_id, "vendorId": vendor["id"]})
    if not product:
        raise HTTPException(status_code=404, detail="Product not found")
    
    product_data["updatedAt"] = datetime.utcnow()
    await db.products.update_one({"id": product_id}, {"$set": product_data})
    
    return {"message": "Product updated successfully"}

@router.delete("/products/{product_id}")
async def delete_product(
    product_id: str,
    db: AsyncIOMotorDatabase = Depends(get_db),
    current_user: dict = Depends(get_current_user)
):
    vendor = await db.vendors.find_one({"ownerUserId": current_user["id"]})
    if not vendor:
        raise HTTPException(status_code=404, detail="Vendor profile not found")
    
    result = await db.products.update_one(
        {"id": product_id, "vendorId": vendor["id"]},
        {"$set": {"isActive": False, "updatedAt": datetime.utcnow()}}
    )
    
    if result.modified_count == 0:
        raise HTTPException(status_code=404, detail="Product not found")
    
    return {"message": "Product deleted successfully"}

@router.get("/orders")
async def get_orders(
    status: str = None,
    db: AsyncIOMotorDatabase = Depends(get_db),
    current_user: dict = Depends(get_current_user)
):
    vendor = await db.vendors.find_one({"ownerUserId": current_user["id"]})
    if not vendor:
        raise HTTPException(status_code=404, detail="Vendor profile not found")
    
    query = {"vendorId": vendor["id"]}
    if status:
        query["status"] = status
    
    orders_cursor = db.orders.find(query).sort("createdAt", -1)
    orders = await orders_cursor.to_list(length=200)
    return orders

@router.patch("/orders/{order_id}")
async def update_order(
    order_id: str,
    update_data: OrderStatusUpdate,
    db: AsyncIOMotorDatabase = Depends(get_db),
    current_user: dict = Depends(get_current_user)
):
    vendor = await db.vendors.find_one({"ownerUserId": current_user["id"]})
    if not vendor:
        raise HTTPException(status_code=404, detail="Vendor profile not found")
    
    order = await db.orders.find_one({"id": order_id, "vendorId": vendor["id"]})
    if not order:
        raise HTTPException(status_code=404, detail="Order not found")
    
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
    
    await db.orders.update_one(
        {"id": order_id},
        {
            "$set": update_dict,
            "$push": {"trackingEvents": tracking_event}
        }
    )
    
    return {"message": "Order updated successfully"}

@router.get("/analytics")
async def get_analytics(
    db: AsyncIOMotorDatabase = Depends(get_db),
    current_user: dict = Depends(get_current_user)
):
    vendor = await db.vendors.find_one({"ownerUserId": current_user["id"]})
    if not vendor:
        raise HTTPException(status_code=404, detail="Vendor profile not found")
    
    # Get last 30 days orders
    thirty_days_ago = datetime.now() - timedelta(days=30)
    orders_cursor = db.orders.find({
        "vendorId": vendor["id"],
        "createdAt": {"$gte": thirty_days_ago}
    })
    orders = await orders_cursor.to_list(length=1000)
    
    total_revenue = sum(order.get("total", 0) for order in orders)
    delivered_orders = [o for o in orders if o.get("status") == "delivered"]
    
    return {
        "totalOrders": len(orders),
        "deliveredOrders": len(delivered_orders),
        "totalRevenue": round(total_revenue, 2),
        "activeSubscriptions": vendor.get("activeSubscriptions", 0),
        "rating": vendor.get("rating", 0),
        "qualityScore": vendor.get("qualityScore", 0)
    }