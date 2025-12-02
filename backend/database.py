from motor.motor_asyncio import AsyncIOMotorClient
import os
from dotenv import load_dotenv

load_dotenv()

# Database client
db_client = None
db = None

async def connect_db():
    global db_client, db
    mongo_url = os.getenv('MONGO_URL', 'mongodb://localhost:27017')
    db_client = AsyncIOMotorClient(mongo_url)
    db = db_client.milkflix
    
    # Create indexes
    await db.users.create_index("email", unique=True)
    await db.vendors.create_index("ownerUserId")
    await db.products.create_index("vendorId")
    await db.subscriptions.create_index("customerId")
    await db.orders.create_index("customerId")
    await db.orders.create_index("vendorId")
    
    print("✅ Connected to MongoDB")

async def close_db():
    global db_client
    if db_client:
        db_client.close()
        print("🔴 Closed MongoDB connection")

def get_db():
    return db