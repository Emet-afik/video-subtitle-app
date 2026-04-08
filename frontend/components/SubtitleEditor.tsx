'use client';

import { useState, useRef, useCallback } from 'react';
import { SubtitleSegment } from '@/lib/types';

interface SubtitleEditorProps {
  segments: SubtitleSegment[];
  onChange: (segments: SubtitleSegment[]) => void;
  currentTime: number;
  onSeek: (t: number) => void;
  tikTokStyle?: boolean;
}

function fmtTime(s: number): string {
  const m = Math.floor(s / 60), sec = (s % 60).toFixed(2);
  return `${m}:${sec.padStart(5, '0')}`;
}
function parseTime(str: string): number {
  const p = str.split(':');
  return p.length === 2 ? parseFloat(p[0]) * 60 + parseFloat(p[1]) : parseFloat(str) || 0;
}

// ── Segment card ──────────────────────────────────────────────────────────────

function SegmentCard({
  segment, isActive, activeWordIdx, onUpdate, onDelete, onSeek, onMoveUp, onMoveDown, isFirst, isLast,
}: {
  segment: SubtitleSegment;
  isActive: boolean;
  activeWordIdx: number;
  onUpdate: (s: SubtitleSegment) => void;
  onDelete: () => void;
  onSeek: (t: number) => void;
  onMoveUp: () => void;
  onMoveDown: () => void;
  isFirst: boolean;
  isLast: boolean;
}) {
  const [editStart, setEditStart] = useState(false);
  const [editEnd,   setEditEnd]   = useState(false);
  const [sv, setSv] = useState('');
  const [ev, setEv] = useState('');

  const commitStart = () => { onUpdate({ ...segment, start: parseTime(sv) }); setEditStart(false); };
  const commitEnd   = () => { onUpdate({ ...segment, end:   parseTime(ev) }); setEditEnd(false);   };

  return (
    <div
      onClick={() => onSeek(segment.start)}
      className={`rounded-xl border p-3 transition-all duration-200 cursor-pointer group
        bg-dark-card hover:bg-dark-hover
        ${isActive ? 'segment-active shadow-[0_0_20px_rgba(124,58,237,0.12)]' : 'border-dark-border'}`}
    >
      {/* ── Top row: index + times + actions ── */}
      <div className="flex items-center gap-2 mb-2">
        <span className={`w-5 h-5 rounded-full flex items-center justify-center text-[10px] font-bold flex-shrink-0
          ${isActive ? 'bg-gradient-accent text-white' : 'bg-dark-surface text-text-muted'}`}>
          {segment.id + 1}
        </span>

        <div className="flex items-center gap-1 text-[11px] font-mono text-text-secondary flex-1" dir="ltr">
          {editStart ? (
            <input autoFocus dir="ltr"
              className="input-base rounded px-1.5 py-0.5 text-[11px] font-mono w-[72px]"
              value={sv} onChange={e => setSv(e.target.value)}
              onBlur={commitStart} onKeyDown={e => e.key === 'Enter' && commitStart()}
              onClick={e => e.stopPropagation()} />
          ) : (
            <button onClick={e => { e.stopPropagation(); setSv(fmtTime(segment.start)); setEditStart(true); }}
              className="px-1 py-0.5 rounded hover:bg-dark-hover hover:text-accent-purple transition-colors">
              {fmtTime(segment.start)}
            </button>
          )}
          <span className="text-text-muted">→</span>
          {editEnd ? (
            <input autoFocus dir="ltr"
              className="input-base rounded px-1.5 py-0.5 text-[11px] font-mono w-[72px]"
              value={ev} onChange={e => setEv(e.target.value)}
              onBlur={commitEnd} onKeyDown={e => e.key === 'Enter' && commitEnd()}
              onClick={e => e.stopPropagation()} />
          ) : (
            <button onClick={e => { e.stopPropagation(); setEv(fmtTime(segment.end)); setEditEnd(true); }}
              className="px-1 py-0.5 rounded hover:bg-dark-hover hover:text-accent-purple transition-colors">
              {fmtTime(segment.end)}
            </button>
          )}
          <span className="text-text-muted mr-auto">{(segment.end - segment.start).toFixed(1)}s</span>
        </div>

        <div className="flex items-center gap-0.5 opacity-0 group-hover:opacity-100 transition-opacity">
          {!isFirst && (
            <button onClick={e => { e.stopPropagation(); onMoveUp(); }}
              className="p-1 rounded text-text-muted hover:text-text-primary hover:bg-dark-surface transition-colors">
              <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 15l7-7 7 7" />
              </svg>
            </button>
          )}
          {!isLast && (
            <button onClick={e => { e.stopPropagation(); onMoveDown(); }}
              className="p-1 rounded text-text-muted hover:text-text-primary hover:bg-dark-surface transition-colors">
              <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
              </svg>
            </button>
          )}
          <button onClick={e => { e.stopPropagation(); onDelete(); }}
            className="p-1 rounded text-text-muted hover:text-red-400 hover:bg-red-500/10 transition-colors">
            <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
            </svg>
          </button>
        </div>
      </div>

      {/* ── Word-level highlight (TikTok mode) ── */}
      {isActive && activeWordIdx >= 0 && segment.words && segment.words.length > 0 && (
        <div className="flex flex-wrap gap-1 mb-2 px-1">
          {segment.words.map((w, i) => (
            <span key={i}
              className={`px-1.5 py-0.5 rounded text-xs transition-all duration-75
                ${i === activeWordIdx
                  ? 'bg-yellow-400/20 text-yellow-300 font-bold ring-1 ring-yellow-400/50'
                  : 'text-text-muted'}`}>
              {w.word}
            </span>
          ))}
        </div>
      )}

      {/* ── Editable text ── */}
      <textarea
        value={segment.text}
        onClick={e => e.stopPropagation()}
        onChange={e => onUpdate({ ...segment, text: e.target.value })}
        rows={2}
        dir="auto"
        className="w-full bg-dark-surface/60 border border-dark-border rounded-lg px-3 py-2
          text-sm text-text-primary resize-none outline-none leading-relaxed
          focus:border-accent-purple focus:bg-dark-surface transition-all duration-200"
      />
    </div>
  );
}

// ── Main export ───────────────────────────────────────────────────────────────

export default function SubtitleEditor({ segments, onChange, currentTime, onSeek, tikTokStyle }: SubtitleEditorProps) {
  const activeId = segments.find(s => currentTime >= s.start && currentTime <= s.end)?.id ?? -1;

  // Find active word index within the active segment
  const activeWordIdx = useCallback((): number => {
    const seg = segments.find(s => s.id === activeId);
    if (!seg || !tikTokStyle || !seg.words?.length) return -1;
    for (let i = 0; i < seg.words.length; i++) {
      const nextStart = seg.words[i + 1]?.start ?? seg.end;
      if (currentTime >= seg.words[i].start && currentTime < nextStart) return i;
    }
    return -1;
  }, [segments, activeId, currentTime, tikTokStyle]);

  const update = useCallback((idx: number, seg: SubtitleSegment) => {
    const next = [...segments]; next[idx] = seg; onChange(next);
  }, [segments, onChange]);

  const remove = useCallback((idx: number) => {
    onChange(segments.filter((_, i) => i !== idx).map((s, i) => ({ ...s, id: i })));
  }, [segments, onChange]);

  const moveUp = useCallback((idx: number) => {
    if (idx === 0) return;
    const next = [...segments]; [next[idx-1], next[idx]] = [next[idx], next[idx-1]];
    onChange(next.map((s, i) => ({ ...s, id: i })));
  }, [segments, onChange]);

  const moveDown = useCallback((idx: number) => {
    if (idx === segments.length - 1) return;
    const next = [...segments]; [next[idx], next[idx+1]] = [next[idx+1], next[idx]];
    onChange(next.map((s, i) => ({ ...s, id: i })));
  }, [segments, onChange]);

  const addAfter = useCallback((idx: number) => {
    const prev = segments[idx], nxt = segments[idx + 1];
    const start = prev ? prev.end + 0.05 : 0;
    const end   = nxt  ? Math.min(nxt.start - 0.05, start + 2) : start + 2;
    const arr   = [...segments];
    arr.splice(idx + 1, 0, { id: 0, start, end, text: 'כתובית חדשה', words: [] });
    onChange(arr.map((s, i) => ({ ...s, id: i })));
  }, [segments, onChange]);

  const wIdx = activeWordIdx();

  return (
    <div className="flex flex-col h-full">
      <div className="flex items-center justify-between pb-3 border-b border-dark-border mb-3">
        <div>
          <p className="text-sm font-semibold text-text-primary">עריכת כתוביות</p>
          <p className="text-xs text-text-muted">{segments.length} קטעים</p>
        </div>
        <button onClick={() => addAfter(segments.length - 1)}
          className="btn-ghost text-xs px-3 py-1.5 rounded-lg flex items-center gap-1.5">
          <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
          </svg>
          הוסף
        </button>
      </div>

      <div className="flex-1 overflow-y-auto space-y-1.5">
        {segments.map((seg, idx) => (
          <div key={seg.id}>
            <SegmentCard
              segment={seg}
              isActive={seg.id === activeId}
              activeWordIdx={seg.id === activeId ? wIdx : -1}
              onUpdate={u => update(idx, u)}
              onDelete={() => remove(idx)}
              onSeek={onSeek}
              onMoveUp={() => moveUp(idx)}
              onMoveDown={() => moveDown(idx)}
              isFirst={idx === 0}
              isLast={idx === segments.length - 1}
            />
            <button onClick={() => addAfter(idx)}
              className="w-full h-4 flex items-center justify-center opacity-0 hover:opacity-100 transition-opacity text-text-muted hover:text-accent-purple text-xs">
              <div className="h-px flex-1 bg-dark-border/60" />
              <span className="mx-2 text-[10px]">+ הוסף כאן</span>
              <div className="h-px flex-1 bg-dark-border/60" />
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}
