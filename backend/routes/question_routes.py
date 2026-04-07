import os
from fastapi import APIRouter, HTTPException
from bson import ObjectId
from bson.errors import InvalidId
import logging
from datetime import datetime

from backend.database import get_database
from backend.models import GenerateQuestionsRequest, GenerateQuestionsResponse, InterviewQuestion
from backend.services.ai_service import generate_questions_with_langchain

logger = logging.getLogger(__name__)
router = APIRouter()


@router.post(
    "/generate-questions",
    response_model=GenerateQuestionsResponse,
    summary="Generate AI Interview Questions from Resume",
)
async def generate_questions(request: GenerateQuestionsRequest):

    # 1. Validate ObjectId
    try:
        object_id = ObjectId(request.resume_id)
    except InvalidId:
        raise HTTPException(
            status_code=400,
            detail=f"Invalid resume_id format: '{request.resume_id}'"
        )

    # 2. Fetch resume from MongoDB
    db = get_database()
    resume_doc = await db.resumes.find_one({"_id": object_id})

    if not resume_doc:
        raise HTTPException(
            status_code=404,
            detail="Resume not found. Please upload a resume first via /api/upload-resume"
        )

    extracted_text = resume_doc.get("extracted_text", "")
    if not extracted_text.strip():
        raise HTTPException(
            status_code=422,
            detail="Resume has no extractable text. Please re-upload a valid PDF."
        )

    # 3. Call Gemini API
    try:
        raw_questions = generate_questions_with_langchain(
            resume_text=extracted_text,
            num_questions=request.num_questions,
            difficulty=request.difficulty,
            focus_areas=request.focus_areas,
        )
    except ValueError as e:
        raise HTTPException(status_code=503, detail=str(e))
    except RuntimeError as e:
        raise HTTPException(status_code=502, detail=str(e))

    # 4. Parse into models
    questions: list[InterviewQuestion] = []
    for i, q in enumerate(raw_questions):
        questions.append(
            InterviewQuestion(
                question_number=q.get("question_number", i + 1),
                category=q.get("category", "Technical"),
                difficulty=q.get("difficulty", "medium"),
                question=q.get("question", ""),
                hint=q.get("hint"),
            )
        )

    # 5. Store session in MongoDB
    generated_at = datetime.utcnow()

    session_doc = {
        "resume_id": request.resume_id,
        "resume_filename": resume_doc.get("filename", "unknown"),
        "questions": [q.dict() for q in questions],
        "total_questions": len(questions),
        "requested_difficulty": request.difficulty,
        "focus_areas": request.focus_areas or [],
        "generated_at": generated_at,
        "source": os.getenv("GEMINI_MODEL", "gemini-1.5"),
    }

    result = await db.question_sessions.insert_one(session_doc)
    session_id = str(result.inserted_id)

    logger.info(f"Stored session {session_id} with {len(questions)} questions for resume {request.resume_id}")

    return GenerateQuestionsResponse(
        session_id=session_id,
        resume_id=request.resume_id,
        questions=questions,
        total_questions=len(questions),
        generated_at=generated_at.isoformat(),
        message=f"Gemini generated {len(questions)} questions successfully!",
    )


@router.get("/sessions", summary="List Past Question Sessions")
async def list_sessions():
    db = get_database()
    sessions = []
    async for doc in (
        db.question_sessions.find({}, {"questions": 0})
        .sort("generated_at", -1)
        .limit(20)
    ):
        doc["_id"] = str(doc["_id"])
        sessions.append(doc)
    return {"sessions": sessions, "count": len(sessions)}


@router.get("/sessions/{session_id}", summary="Get Session with Questions")
async def get_session(session_id: str):
    try:
        object_id = ObjectId(session_id)
    except InvalidId:
        raise HTTPException(status_code=400, detail=f"Invalid session_id: '{session_id}'")

    db = get_database()
    doc = await db.question_sessions.find_one({"_id": object_id})

    if not doc:
        raise HTTPException(status_code=404, detail="Session not found.")

    doc["_id"] = str(doc["_id"])
    return doc