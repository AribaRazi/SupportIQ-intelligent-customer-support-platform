
from contextlib import asynccontextmanager
from app.routes import ai
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.routes import ai

from app.routes import tickets, predictions

# ML model loading
from app.services.classification import load_models

# Database imports
from app.database import Base, engine

# Import database models so SQLAlchemy registers them
from app.models.ticket import Ticket


@asynccontextmanager
async def lifespan(app: FastAPI):

    # 1. Load trained ML models
    load_models()

    print("SupportIQ ML models loaded successfully!")

    # 2. Create MySQL tables if they don't exist
    Base.metadata.create_all(bind=engine)

    print("SupportIQ database tables initialized!")

    yield

    print("SupportIQ backend shutting down...")


app = FastAPI(
    title="SupportIQ API",
    description="AI-Powered Customer Support Intelligence Platform",
    version="1.0.0",
    lifespan=lifespan
)


# Frontend connection
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


# Register API routes
app.include_router(
    tickets.router,
    prefix="/api/tickets",
    tags=["Tickets"]
)

app.include_router(
    predictions.router,
    prefix="/api/predict",
    tags=["Predictions"]
)

app.include_router(
    ai.router,
    prefix="/api/ai",
    tags=["AI Support"]
)

@app.get("/")
def home():
    return {
        "message": "Welcome to SupportIQ API",
        "status": "Running"
    }


@app.get("/health")
def health_check():
    return {
        "status": "healthy"
    }
