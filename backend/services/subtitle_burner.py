import os
import subprocess
import uuid
from typing import List

from models.schemas import SubtitleSegment, StyleConfig
from services.audio_extractor import get_video_dimensions


# ── Color helpers ─────────────────────────────────────────────────────────────

def _hex_to_ass(hex_color: str, alpha_byte: int = 0x00) -> str:
    """#RRGGBB → ASS &HAABBGGRR"""
    h = hex_color.lstrip("#")
    r, g, b = int(h[0:2], 16), int(h[2:4], 16), int(h[4:6], 16)
    return f"&H{alpha_byte:02X}{b:02X}{g:02X}{r:02X}"


def _opacity_to_alpha(opacity: float) -> int:
    """1.0 opaque → 0x00, 0.0 transparent → 0xFF"""
    return int((1.0 - max(0.0, min(1.0, opacity))) * 255)


# ── Time format ───────────────────────────────────────────────────────────────

def _ass_time(s: float) -> str:
    h  = int(s // 3600)
    m  = int((s % 3600) // 60)
    sc = int(s % 60)
    cs = int(round((s % 1) * 100))
    return f"{h}:{m:02d}:{sc:02d}.{cs:02d}"


# ── FFmpeg path escaping ──────────────────────────────────────────────────────

def _escape_ass_path(path: str) -> str:
    path = path.replace("\\", "\\\\")
    path = path.replace("'",  "\\'")
    path = path.replace(":",  "\\:")
    return path


def _safe_tmp_path() -> str:
    return os.path.join("/tmp", f"sub_{uuid.uuid4().hex[:14]}.ass")


# ── ASS builder ───────────────────────────────────────────────────────────────

def _build_ass(
    segments: List[SubtitleSegment],
    style: StyleConfig,
    tiktok_style: bool,
    video_width: int,
    video_height: int,
) -> str:
    primary  = _hex_to_ass(style.text_color)
    outline  = _hex_to_ass(style.stroke_color)
    bg_alpha = _opacity_to_alpha(style.background_opacity)
    back     = _hex_to_ass(style.background_color, bg_alpha) if style.has_background else "&H00000000"

    # BorderStyle: 4=opaque box, 1=outline+shadow
    border_style = 4 if style.has_background else 1

    # Shadow depth (0-3 pixels based on shadowBlur 0/4/10)
    shadow = 0
    if style.shadow_blur >= 10:
        shadow = 3
    elif style.shadow_blur >= 4:
        shadow = 1

    alignment_map = {"top": 8, "middle": 5, "bottom": 2}
    alignment = alignment_map.get(style.position, 2)

    if style.position == "bottom":
        margin_v = int(video_height * (1.0 - style.position_y) * 0.6)
    elif style.position == "top":
        margin_v = int(video_height * style.position_y * 0.4)
    else:
        margin_v = 0

    bold   = -1 if style.bold   else 0
    italic =  1 if style.italic else 0

    header = (
        "[Script Info]\n"
        "ScriptType: v4.00+\n"
        f"PlayResX: {video_width}\n"
        f"PlayResY: {video_height}\n"
        "ScaledBorderAndShadow: yes\n"
        "WrapStyle: 0\n"
        "\n"
        "[V4+ Styles]\n"
        "Format: Name, Fontname, Fontsize, PrimaryColour, SecondaryColour, "
        "OutlineColour, BackColour, Bold, Italic, Underline, StrikeOut, "
        "ScaleX, ScaleY, Spacing, Angle, BorderStyle, Outline, Shadow, "
        "Alignment, MarginL, MarginR, MarginV, Encoding\n"
        f"Style: Default,{style.font_family},{style.font_size},"
        f"{primary},&H00FFFFFF,{outline},{back},"
        f"{bold},{italic},0,0,100,100,{style.letter_spacing},0,"
        f"{border_style},{style.stroke_width},{shadow},"
        f"{alignment},10,10,{margin_v},1\n"
        "\n"
        "[Events]\n"
        "Format: Layer, Start, End, Style, Name, MarginL, MarginR, MarginV, Effect, Text\n"
    )

    events: List[str] = []

    def _prep_text(t: str) -> str:
        return t.upper() if style.all_caps else t

    if tiktok_style:
        for seg in segments:
            words = seg.words or []
            if not words:
                events.append(
                    f"Dialogue: 0,{_ass_time(seg.start)},{_ass_time(seg.end)},"
                    f"Default,,0,0,0,,{_prep_text(seg.text)}"
                )
                continue
            for wi, word in enumerate(words):
                next_start = words[wi + 1].start if wi + 1 < len(words) else seg.end
                parts = []
                for j, w in enumerate(words):
                    if j == wi:
                        # yellow, bold, slightly larger
                        parts.append(
                            f"{{\\c&H00FFFF&\\b1\\fs{style.font_size + 6}}}"
                            f"{_prep_text(w.word)}"
                            f"{{\\c{primary}\\b{bold}\\fs{style.font_size}}}"
                        )
                    else:
                        parts.append(_prep_text(w.word))
                text = " ".join(parts)
                events.append(
                    f"Dialogue: 0,{_ass_time(word.start)},{_ass_time(next_start)},"
                    f"Default,,0,0,0,,{text}"
                )
    else:
        for seg in segments:
            events.append(
                f"Dialogue: 0,{_ass_time(seg.start)},{_ass_time(seg.end)},"
                f"Default,,0,0,0,,{_prep_text(seg.text)}"
            )

    return header + "\n".join(events) + "\n"


# ── Main ──────────────────────────────────────────────────────────────────────

def _check_libass() -> None:
    """Raise a clear error if FFmpeg was compiled without libass."""
    result = subprocess.run(
        ["ffmpeg", "-filters"],
        capture_output=True, text=True
    )
    if "ass" not in result.stdout and "ass" not in result.stderr:
        raise RuntimeError(
            "FFmpeg חסר תמיכה ב-libass.\n"
            "הרץ בטרמינל: brew install ffmpeg\n"
            "ואחר כך הפעל מחדש את השרת."
        )


async def burn_subtitles(
    video_path: str,
    segments: List[SubtitleSegment],
    style: StyleConfig,
    tiktok_style: bool = False,
    output_path: str | None = None,
) -> str:
    _check_libass()
    w, h = get_video_dimensions(video_path)
    ass_content = _build_ass(segments, style, tiktok_style, w, h)

    ass_path = _safe_tmp_path()
    try:
        with open(ass_path, "w", encoding="utf-8") as f:
            f.write(ass_content)

        if not output_path:
            base = os.path.splitext(video_path)[0]
            output_path = base + "_final.mp4"

        escaped = _escape_ass_path(ass_path)
        # 1. format=yuv420p FIRST — converts 10-bit HEVC/Dolby Vision → 8-bit
        #    so the ass filter and libx264 can process it.
        # 2. filename= prefix is required on macOS FFmpeg builds; without it
        #    the filter parser treats the path as an unknown option name.
        vf_str = f"format=yuv420p,ass=filename={escaped}"

        cmd = [
            "ffmpeg",
            "-i", video_path,
            "-map", "0:v:0",   # video only — skip iPhone mebx metadata streams
            "-map", "0:a:0",   # first audio track
            "-vf", vf_str,
            "-c:v", "libx264",
            "-pix_fmt", "yuv420p",
            "-preset", "fast",
            "-crf", "22",
            "-color_primaries", "bt709",
            "-color_trc", "bt709",
            "-colorspace", "bt709",
            "-c:a", "aac",
            "-b:a", "192k",
            "-movflags", "+faststart",
            "-y",
            output_path,
        ]

        result = subprocess.run(cmd, capture_output=True, text=True)
        if result.returncode != 0:
            raise RuntimeError(f"FFmpeg failed:\n{result.stderr[-3000:]}")

        return output_path
    finally:
        if os.path.exists(ass_path):
            os.unlink(ass_path)
