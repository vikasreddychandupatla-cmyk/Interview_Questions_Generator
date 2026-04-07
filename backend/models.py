from pydantic import BaseModel, Field
from typing import List, Optional
from datetime import datetime

class ResumeUploadResponse(BaseModel):
    resume_id: str
    filename: str
    extracted_text_preview: str
    total_characters: int
    message: str

class GenerateQuestionsRequest(BaseModel):
    resume_id: str = Field(..., description="ID from upload-resume response")
    num_questions: Optional[int] = Field(default=10, ge=3, le=25)
    difficulty: Optional[str] = Field(default="mixed")
    focus_areas: Optional[List[str]] = Field(default=None)

    class Config:
        json_schema_extra = {
            "example": {
                "resume_id": "64f8a2b1c3d4e5f6a7b8c9d0",
                "num_questions": 10,
                "difficulty": "mixed",
                "focus_areas": ["Python", "Machine Learning"]
            }
        }

class InterviewQuestion(BaseModel):
    question_number: int
    category: str
    difficulty: str
    question: str
    hint: Optional[str] = None

class GenerateQuestionsResponse(BaseModel):
    session_id: str
    resume_id: str
    questions: List[InterviewQuestion]
    total_questions: int
    generated_at: str
    message: str