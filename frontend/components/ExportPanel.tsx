'use client';

import { useState } from 'react';
import { SubtitleSegment, StyleConfig } from '@/lib/types';
import { burnSubtitles, downloadSRT, downloadVTT } from '@/lib/api';

interface ExportPanelProps {
  videoId: string;
  segments: SubtitleSegment[];
  style: StyleConfig;
  tikTokStyle: boolean;
}

type ExportStatus = 'idle' | 'loading' | 'done' | 'error';

function triggerDownload(blob: Blob | string, filename: string, mime: string) {
  const url = typeof blob === 'string'
    ? URL.createObjectURL(new Blob([blob], { type: mime }))
    : URL.createObjectURL(blob);
  const a = Object.assign(document.createElement('a'), { href: url, download: filename });
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 5000);
}

export default function ExportPanel({ videoId, segments, style, tikTokStyle }: ExportPanelProps) {
  const [videoStatus, setVideoStatus] = useState<ExportStatus>('idle');
  const [srtStatus,   setSrtStatus]   = useState<ExportStatus>('idle');
  const [vttStatus,   setVttStatus]   = useState<ExportStatus>('idle');
  const [error,       setError]       = useState<string | null>(null);

  const handleVideoExport = async () => {
    setVideoStatus('loading');
    setError(null);
    try {
      const blob = await burnSubtitles(videoId, segments, style, tikTokStyle);
      triggerDownload(blob, 'subtitled_video.mp4', 'video/mp4');
      setVideoStatus('done');
    } catch (e) {
      setError(e instanceof Error ? e.message : 'שגיאה בייצוא');
      setVideoStatus('error');
    }
  };

  const handleSRT = async () => {
    setSrtStatus('loading');
    try {
      const text = await downloadSRT(segments);
      triggerDownload(text, 'subtitles.srt', 'text/plain');
      setSrtStatus('done');
    } catch { setSrtStatus('error'); }
  };

  const handleVTT = async () => {
    setVttStatus('loading');
    try {
      const text = await downloadVTT(segments);
      triggerDownload(text, 'subtitles.vtt', 'text/vtt');
      setVttStatus('done');
    } catch { setVttStatus('error'); }
  };

  return (
    <div className="space-y-4">
      <div>
        <h3 className="text-sm font-semibold text-text-primary">ייצוא</h3>
        <p className="text-xs text-text-muted mt-0.5">{segments.length} כתוביות מוכנות לייצוא</p>
      </div>

      {error && (
        <div className="flex items-start gap-2 p-3 rounded-xl bg-red-500/10 border border-red-500/20 text-sm text-red-400">
          <svg className="w-4 h-4 flex-shrink-0 mt-0.5" fill="currentColor" viewBox="0 0 20 20">
            <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
          </svg>
          {error}
        </div>
      )}

      {/* Main export button */}
      <button
        onClick={handleVideoExport}
        disabled={videoStatus === 'loading'}
        className="btn-accent w-full py-4 rounded-xl text-base flex items-center justify-center gap-3"
      >
        {videoStatus === 'loading' ? (
          <>
            <svg className="w-5 h-5 animate-spin" fill="none" viewBox="0 0 24 24">
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
            </svg>
            שורף כתוביות לסרטון...
          </>
        ) : videoStatus === 'done' ? (
          <>
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
            </svg>
            הסרטון הורד בהצלחה
          </>
        ) : (
          <>
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                d="M15 10l4.553-2.069A1 1 0 0121 8.87v6.26a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z" />
            </svg>
            הורד סרטון עם כתוביות (MP4)
          </>
        )}
      </button>

      <div className="grid grid-cols-2 gap-2">
        <ExportSecondaryBtn
          label="הורד SRT"
          status={srtStatus}
          icon={
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
            </svg>
          }
          onClick={handleSRT}
        />
        <ExportSecondaryBtn
          label="הורד VTT"
          status={vttStatus}
          icon={
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                d="M7 21h10a2 2 0 002-2V9.414a1 1 0 00-.293-.707l-5.414-5.414A1 1 0 0012.586 3H7a2 2 0 00-2 2v14a2 2 0 002 2z" />
            </svg>
          }
          onClick={handleVTT}
        />
      </div>

      <div className="pt-2 border-t border-dark-border space-y-1.5">
        {[
          { icon: '🎯', text: `${segments.length} כתוביות יוצרו` },
          { icon: '🎨', text: `פונט ${style.fontFamily} · ${style.fontSize}px` },
          { icon: tikTokStyle ? '📱' : '🎬', text: tikTokStyle ? 'מצב TikTok מופעל' : 'כתוביות רגילות' },
          { icon: '📍', text: `מיקום: ${style.position === 'bottom' ? 'תחתון' : style.position === 'top' ? 'עליון' : 'אמצע'}` },
        ].map((item, i) => (
          <div key={i} className="flex items-center gap-2 text-xs text-text-muted">
            <span>{item.icon}</span>
            <span>{item.text}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

function ExportSecondaryBtn({ label, status, icon, onClick }: {
  label: string;
  status: ExportStatus;
  icon: React.ReactNode;
  onClick: () => void;
}) {
  return (
    <button
      onClick={onClick}
      disabled={status === 'loading'}
      className="btn-ghost py-3 px-4 rounded-xl text-sm flex items-center justify-center gap-2 disabled:opacity-40"
    >
      {status === 'loading' ? (
        <svg className="w-4 h-4 animate-spin" fill="none" viewBox="0 0 24 24">
          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
          <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
        </svg>
      ) : status === 'done' ? (
        <svg className="w-4 h-4 text-emerald-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
        </svg>
      ) : icon}
      {label}
    </button>
  );
}
