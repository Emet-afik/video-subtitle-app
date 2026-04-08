import { SubtitleSegment, StyleConfig, TranscribeResponse } from './types';

const API_BASE = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000';

export async function uploadAndTranscribe(
  file: File,
  apiKey: string,
  targetLanguage: string,
  customPrompt: string,
  sourceLanguage: string,
  onProgress?: (status: string) => void,
): Promise<TranscribeResponse> {
  onProgress?.('מעלה סרטון לשרת...');

  const formData = new FormData();
  formData.append('video', file);
  formData.append('api_key', apiKey);
  formData.append('target_language', targetLanguage);
  formData.append('custom_prompt', customPrompt);
  formData.append('source_language', sourceLanguage);

  onProgress?.('מעבד שמע ומתמלל עם Whisper AI...');

  const response = await fetch(`${API_BASE}/api/upload`, {
    method: 'POST',
    body: formData,
  });

  if (!response.ok) {
    let detail = 'שגיאה בעיבוד הסרטון';
    try { const err = await response.json(); detail = err.detail || detail; } catch {}
    throw new Error(detail);
  }

  const data = await response.json();
  return {
    videoId:  data.video_id,
    duration: data.duration,
    segments: data.segments.map((s: any) => ({
      id:    s.id,
      start: s.start,
      end:   s.end,
      text:  s.text,
      words: s.words ?? [],
    })),
    language: data.language,
  };
}

function styleToApi(style: StyleConfig) {
  return {
    font_size:          style.fontSize,
    font_family:        style.fontFamily,
    bold:               style.bold,
    italic:             style.italic,
    all_caps:           style.allCaps,
    text_color:         style.textColor,
    stroke_color:       style.strokeColor,
    stroke_width:       style.strokeWidth,
    shadow_blur:        style.shadowBlur,
    has_background:     style.hasBackground,
    background_color:   style.backgroundColor,
    background_opacity: style.backgroundOpacity,
    position:           style.position,
    position_y:         style.positionY,
    letter_spacing:     style.letterSpacing,
  };
}

export async function burnSubtitles(
  videoId: string,
  segments: SubtitleSegment[],
  style: StyleConfig,
  tikTokStyle: boolean,
): Promise<Blob> {
  const response = await fetch(`${API_BASE}/api/burn-subtitles`, {
    method:  'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      video_id:     videoId,
      segments:     segments.map(s => ({
        id: s.id, start: s.start, end: s.end, text: s.text, words: s.words ?? [],
      })),
      style:        styleToApi(style),
      tiktok_style: tikTokStyle,
    }),
  });

  if (!response.ok) {
    let detail = 'שגיאה בייצוא הסרטון';
    try { const err = await response.json(); detail = err.detail || detail; } catch {}
    throw new Error(detail);
  }
  return response.blob();
}

export async function downloadSRT(segments: SubtitleSegment[]): Promise<string> {
  const response = await fetch(`${API_BASE}/api/download-srt`, {
    method: 'POST', headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ segments }),
  });
  if (!response.ok) throw new Error('Failed to generate SRT');
  return response.text();
}

export async function downloadVTT(segments: SubtitleSegment[]): Promise<string> {
  const response = await fetch(`${API_BASE}/api/download-vtt`, {
    method: 'POST', headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ segments }),
  });
  if (!response.ok) throw new Error('Failed to generate VTT');
  return response.text();
}
