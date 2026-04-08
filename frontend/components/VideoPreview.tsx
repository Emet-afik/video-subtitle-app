'use client';

import { useRef, useEffect, useState, useCallback } from 'react';
import { SubtitleSegment, StyleConfig } from '@/lib/types';

interface SeekCmd { time: number; seq: number; }

interface VideoPreviewProps {
  videoUrl: string;
  segments: SubtitleSegment[];
  style: StyleConfig;
  tikTokStyle: boolean;
  onTimeUpdate: (t: number) => void;
  onDurationLoad: (d: number) => void;
  seekCmd?: SeekCmd;
}

export default function VideoPreview({
  videoUrl, segments, style, tikTokStyle,
  onTimeUpdate, onDurationLoad, seekCmd,
}: VideoPreviewProps) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const rafRef   = useRef<number | null>(null);

  const [currentTime, setCurrentTime] = useState(0);
  const [duration,    setDuration]    = useState(0);
  const [playing,     setPlaying]     = useState(false);
  const [vidW,        setVidW]        = useState(16);
  const [vidH,        setVidH]        = useState(9);

  // ── Seek ──────────────────────────────────────────────────────────────────
  useEffect(() => {
    if (seekCmd && videoRef.current) {
      videoRef.current.currentTime = seekCmd.time;
      setCurrentTime(seekCmd.time);
    }
  }, [seekCmd]);

  // ── RAF loop for TikTok frame-accuracy ────────────────────────────────────
  useEffect(() => {
    if (!tikTokStyle) {
      if (rafRef.current) { cancelAnimationFrame(rafRef.current); rafRef.current = null; }
      return;
    }
    const tick = () => {
      if (videoRef.current) {
        const t = videoRef.current.currentTime;
        setCurrentTime(t);
        onTimeUpdate(t);
      }
      rafRef.current = requestAnimationFrame(tick);
    };
    rafRef.current = requestAnimationFrame(tick);
    return () => { if (rafRef.current) { cancelAnimationFrame(rafRef.current); rafRef.current = null; } };
  }, [tikTokStyle, onTimeUpdate]);

  const handleTimeUpdate = useCallback(() => {
    if (tikTokStyle) return;
    const t = videoRef.current?.currentTime ?? 0;
    setCurrentTime(t);
    onTimeUpdate(t);
  }, [tikTokStyle, onTimeUpdate]);

  const handleMeta = useCallback(() => {
    const v = videoRef.current;
    if (!v) return;
    setDuration(v.duration);
    setVidW(v.videoWidth  || 16);
    setVidH(v.videoHeight || 9);
    onDurationLoad(v.duration);
  }, [onDurationLoad]);

  // ── Active segment & word ─────────────────────────────────────────────────
  const activeSeg = segments.find(s => currentTime >= s.start && currentTime <= s.end) ?? null;

  const buildContent = () => {
    if (!activeSeg) return null;

    if (tikTokStyle && activeSeg.words && activeSeg.words.length > 0) {
      return (
        <span>
          {activeSeg.words.map((w, i) => {
            const nextStart = activeSeg.words[i + 1]?.start ?? activeSeg.end;
            const isActive  = currentTime >= w.start && currentTime < nextStart;
            const display   = style.allCaps ? w.word.toUpperCase() : w.word;
            return (
              <span key={i} style={isActive ? {
                color:      '#FACC15',
                fontWeight: 800,
                fontSize:   `${style.fontSize + 6}px`,
                textShadow: '0 0 18px rgba(250,204,21,0.8)',
              } : undefined}>
                {display}{' '}
              </span>
            );
          })}
        </span>
      );
    }

    const display = style.allCaps ? activeSeg.text.toUpperCase() : activeSeg.text;
    return <span>{display}</span>;
  };

  // ── Position ──────────────────────────────────────────────────────────────
  const posStyle = (): React.CSSProperties => {
    const base: React.CSSProperties = { position: 'absolute', left: '4%', right: '4%', textAlign: 'center', zIndex: 10 };
    if (style.position === 'top')         base.top    = `${Math.round((1 - style.positionY) * 10 + 4)}%`;
    else if (style.position === 'middle') { base.top = '50%'; base.transform = 'translateY(-50%)'; }
    else                                  base.bottom = `${Math.round((1 - style.positionY) * 30 + 3)}%`;
    return base;
  };

  // ── Text style ────────────────────────────────────────────────────────────
  const buildShadow = () => {
    const parts: string[] = [];
    if (style.strokeWidth > 0) {
      const d = style.strokeWidth;
      parts.push(`-${d}px -${d}px 0 ${style.strokeColor}`, `${d}px -${d}px 0 ${style.strokeColor}`,
                 `-${d}px  ${d}px 0 ${style.strokeColor}`, `${d}px  ${d}px 0 ${style.strokeColor}`);
    }
    if (style.shadowBlur > 0) parts.push(`3px 3px ${style.shadowBlur}px rgba(0,0,0,0.85)`);
    return parts.join(', ') || undefined;
  };

  const txtStyle: React.CSSProperties = {
    display:       'inline-block',
    fontSize:      `${style.fontSize}px`,
    fontFamily:    style.fontFamily,
    fontWeight:    style.bold ? 700 : 400,
    fontStyle:     style.italic ? 'italic' : 'normal',
    color:         style.textColor,
    lineHeight:    1.35,
    wordBreak:     'break-word',
    letterSpacing: style.letterSpacing ? `${style.letterSpacing}px` : undefined,
    textShadow:    buildShadow(),
    ...(style.hasBackground && {
      padding:      '5px 14px',
      background:   style.backgroundColor +
                    Math.round(style.backgroundOpacity * 255).toString(16).padStart(2, '0'),
      borderRadius: '6px',
    }),
  };

  return (
    <div
      className="relative w-full bg-black rounded-2xl overflow-hidden select-none"
      style={{ aspectRatio: `${vidW} / ${vidH}` }}
    >
      <video
        ref={videoRef}
        src={videoUrl}
        className="absolute inset-0 w-full h-full object-contain"
        onTimeUpdate={handleTimeUpdate}
        onLoadedMetadata={handleMeta}
        onPlay={() => setPlaying(true)}
        onPause={() => setPlaying(false)}
        onClick={() => videoRef.current?.[playing ? 'pause' : 'play']()}
        playsInline
      />

      {/* Subtitle overlay */}
      {activeSeg && (
        <div style={posStyle()}>
          <p style={txtStyle}>{buildContent()}</p>
        </div>
      )}

      {/* Play button */}
      {!playing && (
        <button
          onClick={() => videoRef.current?.play()}
          className="absolute inset-0 flex items-center justify-center bg-black/25 hover:bg-black/35 transition-colors group"
          style={{ paddingBottom: '44px' }}
        >
          <div className="w-14 h-14 rounded-full bg-white/15 backdrop-blur-sm border border-white/25 flex items-center justify-center group-hover:scale-110 transition-transform">
            <svg className="w-6 h-6 text-white ml-1" fill="currentColor" viewBox="0 0 24 24">
              <path d="M8 5v14l11-7z" />
            </svg>
          </div>
        </button>
      )}

      {/* Timeline */}
      <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/80 to-transparent px-3 pb-2 pt-5">
        <input
          type="range" min={0} max={duration || 100} step={0.05} value={currentTime}
          onChange={e => {
            const t = parseFloat(e.target.value);
            if (videoRef.current) videoRef.current.currentTime = t;
            setCurrentTime(t);
          }}
          className="w-full" style={{ height: '3px' }}
        />
        <div className="flex justify-between mt-1 text-[11px] text-white/60">
          <span>{fmt(currentTime)}</span>
          <span>{fmt(duration)}</span>
        </div>
      </div>
    </div>
  );
}

function fmt(s: number) {
  const m = Math.floor(s / 60), sec = Math.floor(s % 60);
  return `${m}:${sec.toString().padStart(2, '0')}`;
}
