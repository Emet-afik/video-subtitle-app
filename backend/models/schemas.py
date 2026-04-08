from pydantic import BaseModel
from typing import List, Optional


class SubtitleWord(BaseModel):
    word: str
    start: float
    end: float


class SubtitleSegment(BaseModel):
    id: int
    start: float
    end: float
    text: str
    words: Optional[List[SubtitleWord]] = []


class StyleConfig(BaseModel):
    font_size: int = 32
    font_family: str = "Arial"
    bold: bool = False
    italic: bool = False
    all_caps: bool = False
    text_color: str = "#FFFFFF"
    stroke_color: str = "#000000"
    stroke_width: int = 2
    shadow_blur: int = 0        # 0=none, maps to ASS Shadow value
    has_background: bool = False
    background_color: str = "#000000"
    background_opacity: float = 0.5
    position: str = "bottom"   # top | middle | bottom
    position_y: float = 0.85
    letter_spacing: int = 0    # maps to ASS Spacing


class ExportRequest(BaseModel):
    video_id: str
    segments: List[SubtitleSegment]
    style: StyleConfig
    tiktok_style: bool = False


class SRTRequest(BaseModel):
    segments: List[SubtitleSegment]
