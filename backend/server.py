from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from contextlib import asynccontextmanager
from database import connect_db, close_db

# Import routes
from routes import auth, customer, vendor, admin, delivery

@asynccontextmanager
async def lifespan(app: FastAPI):
    # Startup
    await connect_db()
    yield
    # Shutdown
    await close_db()

app = FastAPI(title="Milkflix API", version="1.0.0", lifespan=lifespan)

# CORS middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Health check
@app.get("/api/health")
async def health_check():
    return {"status": "healthy", "service": "Milkflix API"}

# Include routers
app.include_router(auth.router, prefix="/api/auth", tags=["Authentication"])
app.include_router(customer.router, prefix="/api/customer", tags=["Customer"])
app.include_router(vendor.router, prefix="/api/vendor", tags=["Vendor"])
app.include_router(admin.router, prefix="/api/admin", tags=["Admin"])
app.include_router(delivery.router, prefix="/api/delivery", tags=["Delivery"])

if __name__ == "__main__":
    import uvicorn
    uvicorn.run("server:app", host="0.0.0.0", port=8001, reload=True)