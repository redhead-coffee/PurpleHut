
import logging
import os
import shutil
import subprocess
import tempfile

from pathlib import Path

from fastapi import FastAPI, File, HTTPException, UploadFile
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import Response

app = FastAPI(
    title="PurpleHut API",
    version="0.1.0"
)

logger = logging.getLogger(__name__)

MAX_FILE_SIZE = 25 * 1024 * 1024

LIBREOFFICE_PATH = os.getenv(
    "PURPLEHUT_LIBREOFFICE_PATH",
    r"C:\Program Files\LibreOffice\program\soffice.exe"
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:3000",
        "http://127.0.0.1:3000",
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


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
