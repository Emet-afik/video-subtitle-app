import os
from typing import List

from fastapi import APIRouter, HTTPException
from fastapi.responses import FileResponse, Response

from models.schemas import ExportRequest, SRTRequest, SubtitleSegment
from services.subtitle_burner import burn_subtitles
from services.srt_generator import generate_srt, generate_vtt
from routers.transcribe import get_video_store

router = APIRouter()


@router.post("/burn-subtitles")
async def export_video(req: ExportRequest):
    video_store = get_video_store()
    video_path  = video_store.get(req.video_id)

    if not video_path or not os.path.exists(video_path):
        raise HTTPException(status_code=404, detail="Video not found. Please re-upload.")

    base   = os.path.splitext(video_path)[0]
    output = base + "_final.mp4"

    try:
        result_path = await burn_subtitles(
            video_path=video_path,
            segments=req.segments,
            style=req.style,
            tiktok_style=req.tiktok_style,
            output_path=output,
        )
        return FileResponse(
            path=result_path,
            media_type="video/mp4",
            filename="subtitled_video.mp4",
        )
    except Exception as exc:
        raise HTTPException(status_code=500, detail=str(exc))


@router.post("/download-srt")
async def download_srt(req: SRTRequest):
    content = generate_srt(req.segments)
    return Response(
        content=content.encode("utf-8"),
        media_type="text/plain; charset=utf-8",
        headers={"Content-Disposition": 'attachment; filename="subtitles.srt"'},
    )


@router.post("/download-vtt")
async def download_vtt(req: SRTRequest):
    content = generate_vtt(req.segments)
    return Response(
        content=content.encode("utf-8"),
        media_type="text/vtt; charset=utf-8",
        headers={"Content-Disposition": 'attachment; filename="subtitles.vtt"'},
    )
