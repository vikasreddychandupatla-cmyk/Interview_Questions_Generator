from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
import uvicorn

from backend.routes import resume_routes, question_routes
from backend.database import connect_to_mongo, close_mongo_connection

app = FastAPI(
    title="AI Interview Question Generator",
    description="Upload a resume PDF and get AI-generated interview questions.",
    version="1.0.0",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000", "http://127.0.0.1:3000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.on_event("startup")
async def startup_db():
    await connect_to_mongo()

@app.on_event("shutdown")
async def shutdown_db():
    await close_mongo_connection()

app.include_router(resume_routes.router, prefix="/api", tags=["Resume Upload"])
app.include_router(question_routes.router, prefix="/api", tags=["Question Generation"])

@app.get("/", tags=["Health"])
async def root():
    return {"status": "running", "message": "API is live", "docs": "/docs"}

@app.get("/health", tags=["Health"])
async def health_check():
    return {"status": "healthy", "version": "1.0.0"}

if __name__ == "__main__":
    uvicorn.run("backend.main:app", host="0.0.0.0", port=8000, reload=True)