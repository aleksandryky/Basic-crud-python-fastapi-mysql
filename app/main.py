from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles

from app.config import settings
from app.routers import employee

app = FastAPI(
    title=settings.app_name,
    description="Basic Employee CRUD API with FastAPI and MySQL",
    version="1.0.0",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(employee.router, prefix="/api")


@app.get("/api/health")
def health_check():
    return {"status": "ok", "app": settings.app_name}


app.mount("/", StaticFiles(directory="frontend", html=True), name="frontend")
