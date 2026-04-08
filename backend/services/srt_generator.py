from typing import List
from models.schemas import SubtitleSegment


def _srt_time(s: float) -> str:
    h  = int(s // 3600)
    m  = int((s % 3600) // 60)
    sc = int(s % 60)
    ms = int(round((s % 1) * 1000))
    return f"{h:02d}:{m:02d}:{sc:02d},{ms:03d}"


def _vtt_time(s: float) -> str:
    h  = int(s // 3600)
    m  = int((s % 3600) // 60)
    sc = int(s % 60)
    ms = int(round((s % 1) * 1000))
    return f"{h:02d}:{m:02d}:{sc:02d}.{ms:03d}"


def generate_srt(segments: List[SubtitleSegment]) -> str:
    lines = []
    for i, seg in enumerate(segments, 1):
        lines += [
            str(i),
            f"{_srt_time(seg.start)} --> {_srt_time(seg.end)}",
            seg.text,
            "",
        ]
    return "\n".join(lines)


def generate_vtt(segments: List[SubtitleSegment]) -> str:
    lines = ["WEBVTT", ""]
    for i, seg in enumerate(segments, 1):
        lines += [
            str(i),
            f"{_vtt_time(seg.start)} --> {_vtt_time(seg.end)}",
            seg.text,
            "",
        ]
    return "\n".join(lines)
