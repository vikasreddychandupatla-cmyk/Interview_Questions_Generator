import os
import json
import re
import logging
from typing import List, Optional
from dotenv import load_dotenv

load_dotenv()
logger = logging.getLogger(__name__)


def build_prompt(resume_text, num_questions, difficulty, focus_areas):
    focus = ""
    if focus_areas:
        focus = f"\nFocus especially on: {', '.join(focus_areas)}"
    return f"""You are an expert technical interviewer.
Analyze this resume and generate exactly {num_questions} interview questions.

RESUME:
{resume_text[:4000]}

INSTRUCTIONS:
- Base questions ONLY on the resume content
- Difficulty: {difficulty}
- Mix categories: Technical, Behavioral, Project-Based, Experience
{focus}

Return ONLY a valid JSON array, no markdown, no extra text:
[
  {{
    "question_number": 1,
    "category": "Technical",
    "difficulty": "medium",
    "question": "Question text here?",
    "hint": "What to look for in the answer"
  }}
]
Generate exactly {num_questions} questions."""


def parse_ai_response(raw):
    clean = raw.strip()
    clean = re.sub(r"```json\s*", "", clean)
    clean = re.sub(r"```\s*", "", clean)
    start = clean.find("[")
    end = clean.rfind("]") + 1
    if start != -1 and end > start:
        clean = clean[start:end]
    return json.loads(clean)


def generate_questions_with_langchain(
    resume_text: str,
    num_questions: int = 10,
    difficulty: str = "mixed",
    focus_areas: Optional[List[str]] = None
) -> List[dict]:

    google_api_key = os.getenv("GOOGLE_API_KEY", "").strip()

    if not google_api_key or google_api_key == "your-google-api-key-here":
        raise ValueError(
            "GOOGLE_API_KEY is not set or is still the placeholder value. "
            "Please add your real Gemini API key to backend/.env"
        )

    try:
        from langchain_google_genai import ChatGoogleGenerativeAI
        from langchain_core.messages import HumanMessage

        logger.info("Calling Google Gemini via LangChain...")

        env_model = os.getenv("GEMINI_MODEL", "gemini-2.5-flash").strip()
        if not env_model:
            env_model = "gemini-2.5-flash"

        candidate_models = []
        for m in [env_model, "gemini-2.5-flash", "gemini-2.5-pro", "gemini-2.0-flash", "gemini-2.0-pro", "gemini-1.5"]:
            if m and m not in candidate_models:
                candidate_models.append(m)

        prompt = build_prompt(resume_text, num_questions, difficulty, focus_areas)

        last_error = None
        for model_name in candidate_models:
            logger.info(f"Trying Gemini model: {model_name}")
            try:
                llm = ChatGoogleGenerativeAI(
                    model=model_name,
                    google_api_key=google_api_key,
                    temperature=0.7,
                    max_output_tokens=4096,
                )

                response = llm.invoke([HumanMessage(content=prompt)])
                questions = parse_ai_response(response.content)

                if not questions or not isinstance(questions, list):
                    raise ValueError("Gemini returned an empty or invalid response.")

                for i, q in enumerate(questions):
                    q["question_number"] = i + 1

                logger.info(f"Gemini successfully returned {len(questions)} questions with {model_name}.")
                return questions

            except Exception as e:
                last_error = e
                msg = str(e)
                logger.warning(f"Model {model_name} failed: {msg}")
                if "NOT_FOUND" in msg or "404" in msg or "not found" in msg.lower():
                    continue
                raise RuntimeError(f"Failed to generate questions using Gemini model {model_name}: {msg}")

        raise RuntimeError(
            f"None of the candidate Gemini models succeeded. Last error: {last_error}"
        )

    except ValueError:
        raise

    except Exception as e:
        logger.error(f"Gemini API call failed: {e}")
        raise RuntimeError(
            f"Failed to generate questions using Gemini API: {str(e)}"
        )