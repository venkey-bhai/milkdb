from dotenv import load_dotenv
load_dotenv()

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.db.database import Base, engine
from app.routers import admin, auth, customer, loan, milk_entry, report, sales, websocket

app = FastAPI(title="Milk Buyer Management System")

# Create tables if they do not exist
Base.metadata.create_all(bind=engine)

# CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:3000",
        "http://localhost:3002",
        "http://127.0.0.1:3000",
        "http://192.168.16.1:3000",
        "https://milkdb-lvre.vercel.app",
         "https://milkdb.onrender.com"/
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Routers
app.include_router(auth.router)
app.include_router(customer.router)
app.include_router(milk_entry.router)
app.include_router(report.router)
app.include_router(admin.router)
app.include_router(sales.router)
app.include_router(loan.router)
app.include_router(websocket.router)


@app.get("/")
def root():
    return {"message": "API is running"}
