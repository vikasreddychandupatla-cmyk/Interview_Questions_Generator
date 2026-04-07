export interface ResumeUploadResponse {
  resume_id: string;
  filename: string;
  extracted_text_preview: string;
  total_characters: number;
  message: string;
}

export interface InterviewQuestion {
  question_number: number;
  category: "Technical" | "Behavioral" | "Project-Based" | "Experience";
  difficulty: "easy" | "medium" | "hard";
  question: string;
  hint?: string;
}

export interface GenerateQuestionsResponse {
  session_id: string;
  resume_id: string;
  questions: InterviewQuestion[];
  total_questions: number;
  generated_at: string;
  message: string;
}

export interface GenerateQuestionsRequest {
  resume_id: string;
  num_questions?: number;
  difficulty?: "easy" | "medium" | "hard" | "mixed";
  focus_areas?: string[];
}

const API_BASE = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000/api";

export async function uploadResume(file: File): Promise<ResumeUploadResponse> {
  const formData = new FormData();
  formData.append("file", file);
  const response = await fetch(`${API_BASE}/upload-resume`, {
    method: "POST",
    body: formData,
  });
  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.detail || "Failed to upload resume");
  }
  return response.json();
}

export async function generateQuestions(
  request: GenerateQuestionsRequest
): Promise<GenerateQuestionsResponse> {
  const response = await fetch(`${API_BASE}/generate-questions`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(request),
  });
  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.detail || "Failed to generate questions");
  }
  return response.json();
}