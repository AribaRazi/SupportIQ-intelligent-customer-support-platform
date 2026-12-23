
# from contextlib import asynccontextmanager

# from fastapi import FastAPI
# from fastapi.middleware.cors import CORSMiddleware

# from app.routes import ai, tickets, predictions

# # ML model loading
# from app.services.classification import load_models

# # Database imports
# from app.database import Base, engine
# from app.models.ticket import Ticket


# @asynccontextmanager
# async def lifespan(app: FastAPI):

#     # 1. Load trained ML models
#     load_models()
#     print("SupportIQ ML models loaded successfully!")

#     # 2. Initialize MySQL tables
#     Base.metadata.create_all(bind=engine)
#     print("SupportIQ database tables initialized!")

#     yield

#     print("SupportIQ backend shutting down...")


# app = FastAPI(
#     title="SupportIQ API",
#     description="AI-Powered Customer Support Intelligence Platform",
#     version="1.0.0",
#     lifespan=lifespan
# )


# # CORS configuration
# origins = [
#     "http://localhost:5173",
#     "https://support-iq-intelligent-customer-sup-beta.vercel.app",
#     "https://support-iq-intelligent-customer-sup.vercel.app",
#     "https://support-iq-intelligent-customer-sup-zeta.vercel.app",
# ]

# app.add_middleware(
#     CORSMiddleware,
#     allow_origins=origins,
#     allow_credentials=True,
#     allow_methods=["*"],
#     allow_headers=["*"],
# )


# # Register API routes
# app.include_router(
#     tickets.router,
#     prefix="/api/tickets",
#     tags=["Tickets"]
# )

# app.include_router(
#     predictions.router,
#     prefix="/api/predict",
#     tags=["Predictions"]
# )

# app.include_router(
#     ai.router,
#     prefix="/api/ai",
#     tags=["AI Support"]
# )


# @app.get("/")
# def home():
#     return {
#         "message": "Welcome to SupportIQ API",
#         "status": "Running"
#     }


# @app.get("/health")
# def health_check():
#     return {
#         "status": "healthy"
#     }
from contextlib import asynccontextmanager

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.routes import ai, tickets, predictions

# ML model loading
from app.services.classification import load_models

# Knowledge base loading
from app.services.rag_service import collection, load_knowledge_base

# Database imports
from app.database import Base, engine
from app.models.ticket import Ticket


@asynccontextmanager
async def lifespan(app: FastAPI):

    # 1. Load trained ML models
    load_models()
    print("SupportIQ ML models loaded successfully!")

    # 2. Initialize MySQL tables
    Base.metadata.create_all(bind=engine)
    print("SupportIQ database tables initialized!")

    # 3. Load the knowledge base if it is empty
    try:
        if collection.count() == 0:
            print("Loaded chunks:", load_knowledge_base())
        else:
            print("Knowledge base already loaded:", collection.count())
    except Exception as e:
        print("Knowledge base loading failed:", repr(e))

    yield

    print("SupportIQ backend shutting down...")


app = FastAPI(
    title="SupportIQ API",
    description="AI-Powered Customer Support Intelligence Platform",
    version="1.0.0",
    lifespan=lifespan
)


# CORS configuration
origins = [
    "http://localhost:5173",
    "https://support-iq-intelligent-customer-sup-beta.vercel.app",
    "https://support-iq-intelligent-customer-sup.vercel.app",
    "https://support-iq-intelligent-customer-sup-zeta.vercel.app",
]

app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,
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
