import re
from typing import List, Optional
import openai
from models.schemas import SubtitleSegment, SubtitleWord

# Max words per subtitle chunk shown at once
CHUNK_SIZE = 4


def _chunk_segments(segments: List[SubtitleSegment]) -> List[SubtitleSegment]:
    """
    Split segments that have more than CHUNK_SIZE words into smaller timed
    sub-segments using the actual word-level timestamps from Whisper.
    If a segment has no word data, fall back to even time-splitting.
    """
    result: List[SubtitleSegment] = []
    idx = 0

    for seg in segments:
        words = seg.words or []

        # If few words or no word data, keep as-is
        if len(words) <= CHUNK_SIZE:
            result.append(SubtitleSegment(
                id=idx, start=seg.start, end=seg.end,
                text=seg.text, words=words,
            ))
            idx += 1
            continue

        # Split into chunks of CHUNK_SIZE words
        for i in range(0, len(words), CHUNK_SIZE):
            chunk_words = words[i:i + CHUNK_SIZE]
            chunk_text  = " ".join(w.word for w in chunk_words)
            chunk_start = chunk_words[0].start
            # End = next chunk start (seamless) or segment end
            if i + CHUNK_SIZE < len(words):
                chunk_end = words[i + CHUNK_SIZE].start
            else:
                chunk_end = seg.end

            result.append(SubtitleSegment(
                id=idx,
                start=chunk_start,
                end=max(chunk_end, chunk_start + 0.1),
                text=chunk_text,
                words=chunk_words,
            ))
            idx += 1

    return result


async def transcribe_and_translate(
    audio_path: str,
    api_key: str,
    target_language: str = "Hebrew",
    custom_prompt: str = "",
    source_language: Optional[str] = None,
) -> List[SubtitleSegment]:
    client = openai.AsyncOpenAI(api_key=api_key)

    # ── Step 1: Whisper with word-level timestamps ────────────────────────────
    with open(audio_path, "rb") as f:
        whisper_resp = await client.audio.transcriptions.create(
            model="whisper-1",
            file=f,
            response_format="verbose_json",
            timestamp_granularities=["word", "segment"],
            language=source_language if source_language else None,
        )

    segments: List[SubtitleSegment] = []
    raw_segs = getattr(whisper_resp, "segments", []) or []

    for i, seg in enumerate(raw_segs):
        words: List[SubtitleWord] = []
        for w in (getattr(seg, "words", []) or []):
            words.append(SubtitleWord(
                word=w.word.strip(),
                start=float(w.start),
                end=float(w.end),
            ))
        segments.append(SubtitleSegment(
            id=i,
            start=float(seg.start),
            end=float(seg.end),
            text=seg.text.strip(),
            words=words,
        ))

    # ── Step 2: Translate (skip if target is "none") ──────────────────────────
    if target_language.lower() not in ("none", "original", ""):
        segments = await _translate_segments(client, segments, target_language, custom_prompt)

    # ── Step 3: Chunk into short display units ────────────────────────────────
    segments = _chunk_segments(segments)

    return segments


async def _translate_segments(
    client: openai.AsyncOpenAI,
    segments: List[SubtitleSegment],
    target_language: str,
    custom_prompt: str,
) -> List[SubtitleSegment]:
    # Translate full segment texts (before chunking, so context is preserved)
    numbered = "\n".join(f"{i + 1}. {seg.text}" for i, seg in enumerate(segments))

    system_msg = custom_prompt.strip() if custom_prompt.strip() else (
        f"You are a professional subtitle translator. "
        f"Translate the numbered subtitle lines below into {target_language}. "
        f"Return ONLY the numbered lines in exactly the same format – no extra text."
    )

    resp = await client.chat.completions.create(
        model="gpt-4o",
        messages=[
            {"role": "system", "content": system_msg},
            {"role": "user",   "content": numbered},
        ],
        temperature=0.25,
    )

    raw = resp.choices[0].message.content or ""
    translations: dict[int, str] = {}
    for line in raw.strip().splitlines():
        m = re.match(r"^(\d+)[.)]\s*(.+)$", line.strip())
        if m:
            translations[int(m.group(1)) - 1] = m.group(2).strip()

    for i, seg in enumerate(segments):
        translated = translations.get(i, seg.text)
        seg.text = translated

        # Re-distribute word timings evenly across the translated words.
        # We keep this proportional so chunking downstream works correctly.
        translated_words = translated.split()
        if translated_words and seg.start < seg.end:
            dur  = seg.end - seg.start
            wdur = dur / len(translated_words)
            seg.words = [
                SubtitleWord(
                    word=w,
                    start=seg.start + j * wdur,
                    end=seg.start + (j + 1) * wdur,
                )
                for j, w in enumerate(translated_words)
            ]

    return segments
