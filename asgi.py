"""ASGI entrypoint for the interview_app backend.

Run from the repository root:
  .\venv311\Scripts\python.exe -m uvicorn asgi:app --reload
"""

from backend.main import app

if __name__ == "__main__":
    import uvicorn

    uvicorn.run("asgi:app", host="0.0.0.0", port=8000, reload=True)
