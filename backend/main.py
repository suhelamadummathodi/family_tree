import os
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from database import Base, engine
from routers import persons, marriages, tree

Base.metadata.create_all(bind=engine)

app = FastAPI(title="Family Tree API")

# CORS for dev
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Static for uploaded photos
UPLOAD_DIR = os.getenv("UPLOAD_DIR", "uploads")
os.makedirs(UPLOAD_DIR, exist_ok=True)
app.mount("/static", StaticFiles(directory=UPLOAD_DIR), name="static")

app.include_router(persons.router, prefix="/api")
app.include_router(marriages.router, prefix="/api")
app.include_router(tree.router, prefix="/api")

@app.get("/health")
def health():
    return {"status": "ok"}