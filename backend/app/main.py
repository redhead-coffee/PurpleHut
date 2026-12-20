
import logging
import os
import shutil
import subprocess
import tempfile

from pathlib import Path
from typing import Literal

import httpx
from dotenv import load_dotenv
from fastapi import FastAPI, File, HTTPException, UploadFile
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import Response
from pydantic import BaseModel, Field


# Load environment variables from backend/.env
load_dotenv(
    Path(__file__).resolve().parents[1] / ".env",
    override=True
)

app = FastAPI(
    title="PurpleHut API",
    version="0.1.0"
)


logger = logging.getLogger(__name__)

MAX_FILE_SIZE = 25 * 1024 * 1024

OPENROUTER_API_KEY = os.getenv("OPENROUTER_API_KEY")
OPENROUTER_MODEL = os.getenv("OPENROUTER_MODEL", "openrouter/free")
OPENROUTER_URL = "https://openrouter.ai/api/v1/chat/completions"

LIBREOFFICE_PATH = os.getenv(
    "PURPLEHUT_LIBREOFFICE_PATH",
    r"C:\Program Files\LibreOffice\program\soffice.exe"
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:3000",
        "http://127.0.0.1:3000",
        "http://192.168.248.1:3000",
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


# AI RESUME ASSISTANT

class ResumeAIRequest(BaseModel):
    action: Literal[
        "generate_summary",
        "improve_summary",
        "improve_project",
        "improve_experience",
        "suggest_skills"
    ]

    content: str = Field(default="", max_length=8000)
    resume_context: str = Field(default="", max_length=12000)
    target_role: str = Field(default="", max_length=200)
    tone: Literal[
        "professional",
        "confident",
        "concise"
    ] = "professional"


RESUME_PROMPTS = {
    "generate_summary": (
        "Write a professional resume summary using the supplied "
        "resume information. Highlight relevant strengths and "
        "experience. Do not invent qualifications."
    ),
    "improve_summary": (
        "Rewrite the supplied professional summary to improve "
        "clarity, impact, and professional presentation. "
        "Preserve the original facts."
    ),
    "improve_project": (
        "Rewrite the project description for a professional resume. "
        "Emphasize the problem, implementation, technologies, "
        "and measurable outcomes where provided. "
        "Never invent metrics or achievements."
    ),
    "improve_experience": (
        "Improve the work experience description using concise, "
        "action-oriented resume language. Preserve the actual "
        "responsibilities and achievements."
    ),
    "suggest_skills": (
        "Suggest relevant technical and professional skills based "
        "on the supplied resume information. Only suggest skills "
        "reasonably supported by the user's background. "
        "Return a concise list."
    ),
}


@app.post("/api/ai/resume-assistant")
async def resume_ai_assistant(request: ResumeAIRequest):

    if not OPENROUTER_API_KEY:
        raise HTTPException(
            status_code=503,
            detail="AI service is not configured."
        )

    if request.action != "generate_summary" and not request.content.strip() and not request.resume_context.strip():
        raise HTTPException(
            status_code=400,
            detail="Please provide resume information."
        )

    system_prompt = """
You are PurpleHut's AI Resume Assistant.

Your job is to help users write clear, professional,
accurate and ATS-friendly resumes.

Rules:
- Never fabricate education, experience, skills or achievements.
- Never invent statistics, percentages or measurable results.
- Preserve the user's actual meaning and information.
- Use clear, concise and professional language.
- Avoid generic buzzwords and unnecessary adjectives.
- Return only the requested resume content.
- Do not include introductory commentary or explanations.
"""

    user_prompt = f"""
Task:
{RESUME_PROMPTS[request.action]}

Target role:
{request.target_role or "Not specified"}

Preferred tone:
{request.tone}

Existing content:
{request.content or "No existing content provided."}

Additional resume context:
{request.resume_context or "No additional context provided."}

Generate the requested output.
"""

    payload = {
        "model": OPENROUTER_MODEL,
        "messages": [
            {
                "role": "system",
                "content": system_prompt
            },
            {
                "role": "user",
                "content": user_prompt
            }
        ],
        "temperature": 0.6,
        "max_tokens": 700,
        "stream": False
    }

    try:
        async with httpx.AsyncClient(timeout=60.0) as client:
            response = await client.post(
                OPENROUTER_URL,
                headers={
                    "Authorization": f"Bearer {OPENROUTER_API_KEY}",
                    "Content-Type": "application/json",
                    "X-Title": "PurpleHut AI Resume Assistant"
                },
                json=payload
            )

        if response.status_code == 401:
            raise HTTPException(
                status_code=502,
                detail="AI provider authentication failed. Check the API configuration."
            )

        if response.status_code == 402:
            raise HTTPException(
                status_code=502,
                detail="AI provider credits are insufficient."
            )

        if response.status_code == 429:
            raise HTTPException(
                status_code=503,
                detail="AI provider rate limit reached. Please try again later."
            )

        if response.status_code >= 400:
            logger.error(
                "OpenRouter request failed: status=%s body=%s",
                response.status_code,
                response.text[:1000]
            )
            raise HTTPException(
                status_code=502,
                detail="The AI provider could not process your request."
            )

        result = response.json()

        choice = (result.get("choices") or [{}])[0]
        message = choice.get("message") or {}

        suggestion = message.get("content") or ""

        logger.warning(
            "OpenRouter response diagnostics: model=%s, finish_reason=%s, message_keys=%s, reasoning_present=%s",
            result.get("model"),
            choice.get("finish_reason"),
            list(message.keys()),
            bool(message.get("reasoning"))
        )
        if not isinstance(suggestion, str) or not suggestion.strip():
            raise HTTPException(
                status_code=502,
                detail="The AI provider returned an empty response."
            )

        return {
            "success": True,
            "suggestion": suggestion.strip(),
            "model": result.get("model", OPENROUTER_MODEL)
        }

    except HTTPException:
        raise

    except httpx.TimeoutException:
        raise HTTPException(
            status_code=504,
            detail="AI request timed out. Please try again."
        )

    except httpx.RequestError:
        logger.exception("OpenRouter connection error")
        raise HTTPException(
            status_code=502,
            detail="Unable to connect to the AI provider."
        )

    except Exception:
        logger.exception("Unexpected AI resume assistant error")
        raise HTTPException(
            status_code=500,
            detail="An unexpected error occurred."
        )


# EXISTING PURPLEHUT ENDPOINTS
def get_libreoffice_path() -> str:
    if Path(LIBREOFFICE_PATH).is_file():
        return LIBREOFFICE_PATH

    executable = shutil.which("soffice") or shutil.which("libreoffice")

    if executable:
        return executable

    raise HTTPException(
        status_code=503,
        detail="LibreOffice is not available on the server."
    )


@app.get("/")
async def root():
    return {
        "message": "Welcome to PurpleHut API",
        "status": "running",
        "docs": "/docs",
        "health": "/health"
    }


@app.get("/health")
async def health():
    return {
        "status": "ok",
        "service": "purplehut-api"
    }


@app.post("/api/convert/word-to-pdf")
async def word_to_pdf(file: UploadFile = File(...)):

    filename = file.filename or ""

    if Path(filename).suffix.lower() != ".docx":
        raise HTTPException(
            status_code=400,
            detail="Only DOCX files are supported."
        )

    content = await file.read(MAX_FILE_SIZE + 1)

    if not content:
        raise HTTPException(
            status_code=400,
            detail="The uploaded file is empty."
        )

    if len(content) > MAX_FILE_SIZE:
        raise HTTPException(
            status_code=413,
            detail="File size exceeds the 25 MB limit."
        )

    if not content.startswith(b"PK"):
        raise HTTPException(
            status_code=400,
            detail="The uploaded file does not appear to be a valid DOCX document."
        )

    await file.close()

    soffice = get_libreoffice_path()

    try:
        with tempfile.TemporaryDirectory(prefix="purplehut_") as temp:
            temp_dir = Path(temp)

            input_path = temp_dir / "document.docx"
            output_path = temp_dir / "document.pdf"
            profile_path = temp_dir / "lo_profile"

            input_path.write_bytes(content)

            command = [
                soffice,
                "--headless",
                "--nologo",
                "--nodefault",
                "--nofirststartwizard",
                f"-env:UserInstallation={profile_path.as_uri()}",
                "--convert-to",
                "pdf",
                "--outdir",
                str(temp_dir),
                str(input_path),
            ]

            try:
                result = subprocess.run(
                    command,
                    capture_output=True,
                    text=True,
                    timeout=60,
                    check=False,
                )
            except subprocess.TimeoutExpired:
                raise HTTPException(
                    status_code=504,
                    detail="Document conversion timed out."
                )

            if result.returncode != 0 or not output_path.is_file():
                logger.error(
                    "LibreOffice conversion failed: %s %s",
                    result.stdout,
                    result.stderr,
                )

                raise HTTPException(
                    status_code=422,
                    detail="Unable to convert this document. Please check that the DOCX file is valid."
                )

            pdf_content = output_path.read_bytes()

            if not pdf_content.startswith(b"%PDF-"):
                raise HTTPException(
                    status_code=500,
                    detail="The conversion produced an invalid PDF."
                )

        return Response(
            content=pdf_content,
            media_type="application/pdf",
            headers={
                "Content-Disposition": 'attachment; filename="purplehut-converted.pdf"',
                "Content-Length": str(len(pdf_content)),
            },
        )

    except HTTPException:
        raise

    except Exception:
        logger.exception("Unexpected Word-to-PDF conversion error")

        raise HTTPException(
            status_code=500,
            detail="An unexpected error occurred during conversion."
        )
