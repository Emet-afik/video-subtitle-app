import os
import uuid
import tempfile
from pathlib import Path

from fastapi import APIRouter, UploadFile, File, Form, HTTPException

from services.audio_extractor import extract_audio, get_video_duration
from services.whisper_service import transcribe_and_translate

router = APIRouter()

# Simple in-process store  { video_id → absolute file path }
# In production replace with Redis or a DB-backed store.
_video_store: dict[str, str] = {}


def get_video_store() -> dict[str, str]:
    return _video_store


@router.post("/upload")
async def upload_video(
    video: UploadFile = File(...),
    api_key: str = Form(...),
    target_language: str = Form(default="Hebrew"),
    custom_prompt: str = Form(default=""),
    source_language: str = Form(default=""),
):
    filename = video.filename or ""
    ext = Path(filename).suffix.lower()
    if ext not in (".mp4", ".mov"):
        raise HTTPException(status_code=400, detail="Only MP4 and MOV files are supported.")

    # Persist upload
    video_id = str(uuid.uuid4())
    tmp_dir  = tempfile.mkdtemp(prefix="vsub_")
    video_path = os.path.join(tmp_dir, f"{video_id}{ext}")

    content = await video.read()
    with open(video_path, "wb") as f:
        f.write(content)

    _video_store[video_id] = video_path

    audio_path: str | None = None
    try:
        audio_path = await extract_audio(video_path)
        duration   = await get_video_duration(video_path)

        segments = await transcribe_and_translate(
            audio_path=audio_path,
            api_key=api_key,
            target_language=target_language,
            custom_prompt=custom_prompt,
            source_language=source_language or None,
        )

        return {
            "video_id": video_id,
            "duration": duration,
            "language": target_language,
            "segments": [seg.model_dump() for seg in segments],
        }

    except Exception as exc:
        # Clean up video only on error (keep it for the export step on success)
        _video_store.pop(video_id, None)
        if os.path.exists(video_path):
            os.unlink(video_path)
        raise HTTPException(status_code=500, detail=str(exc))
    finally:
        if audio_path and os.path.exists(audio_path):
            os.unlink(audio_path)
