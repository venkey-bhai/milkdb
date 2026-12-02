
from dotenv import load_dotenv
load_dotenv()

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.db.database import Base, engine

from app.routers import (
    admin,
    auth,
    customer,
    loan,
    milk_entry,
    report,
    sales,
    settings,
    websocket
)

app = FastAPI(
    title="Milk Buyer Management System",
    version="1.0.0"
)

# CORS Configuration
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "https://milkdb-peach.vercel.app",
        "https://milkdb-lvre.vercel.app",
        "https://milkdb.onrender.com",
        "http://localhost:3000",
        "http://localhost:3002",
        "http://127.0.0.1:3000",
        "http://192.168.16.1:3000",
    ],
    allow_origin_regex=r"https://.*\.vercel\.app",
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Register Routers
app.include_router(auth.router)
app.include_router(customer.router)
app.include_router(milk_entry.router)
app.include_router(report.router)
app.include_router(admin.router)
app.include_router(sales.router)
app.include_router(loan.router)
app.include_router(settings.router)
app.include_router(websocket.router)


# Root Endpoint
@app.get("/")
def root():
    return {
        "message": "Milk Buyer Management System API is running",
        "status": "success"
    }


# Health Check
@app.get("/health")
def health():
    return {
        "status": "healthy",
        "message": "API is running"
    }
