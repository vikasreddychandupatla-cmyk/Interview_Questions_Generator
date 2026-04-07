from fastapi import APIRouter, UploadFile, File, HTTPException
import logging
from datetime import datetime

from backend.database import get_database
from backend.models import ResumeUploadResponse
from backend.services.pdf_service import extract_text_from_pdf

logger = logging.getLogger(__name__)
router = APIRouter()

@router.post("/upload-resume", response_model=ResumeUploadResponse,
    summary="Upload a PDF Resume")
async def upload_resume(file: UploadFile = File(...)):
    # Validate file type
    if not file.filename.lower().endswith(".pdf"):
        raise HTTPException(status_code=400,
            detail="Only PDF files are accepted.")

    # Read bytes
    pdf_bytes = await file.read()
    if len(pdf_bytes) == 0:
        raise HTTPException(status_code=400, detail="File is empty.")
    if len(pdf_bytes) > 10 * 1024 * 1024:
        raise HTTPException(status_code=400, detail="File exceeds 10MB limit.")

    # Extract text
    try:
        extracted_text = extract_text_from_pdf(pdf_bytes)
    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))

    if len(extracted_text.strip()) < 50:
        raise HTTPException(status_code=400,
            detail="Extracted text too short. Use a text-based PDF.")

    # Store in MongoDB
    db = get_database()
    resume_doc = {
        "filename": file.filename,
        "extracted_text": extracted_text,
        "file_size_bytes": len(pdf_bytes),
        "uploaded_at": datetime.utcnow(),
    }
    result = await db.resumes.insert_one(resume_doc)
    resume_id = str(result.inserted_id)

    return ResumeUploadResponse(
        resume_id=resume_id,
        filename=file.filename,
        extracted_text_preview=extracted_text[:300],
        total_characters=len(extracted_text),
        message="Resume uploaded! Use resume_id to generate questions."
    )

@router.get("/resumes", summary="List All Resumes")
async def list_resumes():
    db = get_database()
    resumes = []
    async for doc in db.resumes.find(
            {}, {"extracted_text": 0}).sort("uploaded_at", -1).limit(20):
        doc["_id"] = str(doc["_id"])
        resumes.append(doc)
    return {"resumes": resumes, "count": len(resumes)}