'use client';

import { useState, useCallback, useRef } from 'react';
import DropZone from '@/components/DropZone';
import ApiKeyInput from '@/components/ApiKeyInput';
import SettingsPanel from '@/components/SettingsPanel';
import VideoPreview from '@/components/VideoPreview';
import SubtitleEditor from '@/components/SubtitleEditor';
import StylePanel from '@/components/StylePanel';
import ExportPanel from '@/components/ExportPanel';
import { SubtitleSegment, StyleConfig, AppStep } from '@/lib/types';
import { uploadAndTranscribe } from '@/lib/api';

const DEFAULT_STYLE: StyleConfig = {
  fontSize:          32,
  fontFamily:        'Arial',
  bold:              false,
  italic:            false,
  allCaps:           false,
  textColor:         '#FFFFFF',
  strokeColor:       '#000000',
  strokeWidth:       2,
  shadowBlur:        0,
  hasBackground:     false,
  backgroundColor:   '#000000',
  backgroundOpacity: 0.85,
  position:          'bottom',
  positionY:         0.85,
  letterSpacing:     0,
};

const STEPS: { id: AppStep; label: string }[] = [
  { id: 'upload',     label: 'העלאה' },
  { id: 'processing', label: 'עיבוד' },
  { id: 'edit',       label: 'עריכה' },
];

export default function Home() {
  const [step,          setStep]          = useState<AppStep>('upload');
  const [apiKey,        setApiKey]        = useState('');
  const [videoFile,     setVideoFile]     = useState<File | null>(null);
  const [videoUrl,      setVideoUrl]      = useState<string | null>(null);
  const [videoId,       setVideoId]       = useState<string | null>(null);
  const [segments,      setSegments]      = useState<SubtitleSegment[]>([]);
  const [style,         setStyle]         = useState<StyleConfig>(DEFAULT_STYLE);
  const [tikTokStyle,   setTikTokStyle]   = useState(false);
  const [targetLang,    setTargetLang]    = useState('Hebrew');
  const [sourceLang,    setSourceLang]    = useState('');
  const [customPrompt,  setCustomPrompt]  = useState('');
  const [currentTime,   setCurrentTime]   = useState(0);
  const [processingMsg, setProcessingMsg] = useState('');
  const [error,         setError]         = useState<string | null>(null);
  const [rightTab,      setRightTab]      = useState<'style' | 'export'>('style');

  // seekCmd: using a seq counter so clicking the same segment twice still seeks
  const seekSeq = useRef(0);
  const [seekCmd, setSeekCmd] = useState<{ time: number; seq: number } | undefined>();

  const seek = useCallback((t: number) => {
    setSeekCmd({ time: t, seq: ++seekSeq.current });
  }, []);

  const handleFileSelect = useCallback((file: File) => {
    setVideoFile(file);
    setVideoUrl(URL.createObjectURL(file));
    setError(null);
  }, []);

  const handleProcess = async () => {
    if (!videoFile || !apiKey.trim()) return;
    setError(null);
    setStep('processing');
    try {
      const result = await uploadAndTranscribe(
        videoFile, apiKey, targetLang, customPrompt, sourceLang,
        msg => setProcessingMsg(msg),
      );
      setVideoId(result.videoId);
      setSegments(result.segments);
      setStep('edit');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'שגיאה לא ידועה');
      setStep('upload');
    }
  };

  const stepIndex = STEPS.findIndex(s => s.id === step);
  const canProcess = !!videoFile && !!apiKey.trim();

  // ── Header ─────────────────────────────────────────────────────────────────
  const Header = () => (
    <header className="border-b border-dark-border bg-dark-surface/70 backdrop-blur-xl sticky top-0 z-50">
      <div className="max-w-[1600px] mx-auto px-5 py-3 flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-xl bg-gradient-accent flex items-center justify-center shadow-lg">
            <svg className="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 4v16M17 4v16M3 8h4m10 0h4M3 12h18M3 16h4m10 0h4" />
            </svg>
          </div>
          <div>
            <p className="text-base font-bold font-display gradient-text leading-none">SubAI</p>
            <p className="text-[10px] text-text-muted leading-none mt-0.5">כתוביות בינה מלאכותית</p>
          </div>
        </div>

        <div className="flex items-center gap-1.5">
          {STEPS.map((s, i) => (
            <div key={s.id} className="flex items-center gap-1.5">
              <div className={`flex items-center gap-1 px-2.5 py-1 rounded-full border text-[11px] font-semibold transition-all duration-300
                ${i < stepIndex ? 'step-done' : i === stepIndex ? 'step-active' : 'step-inactive'}`}>
                {i < stepIndex
                  ? <svg className="w-3 h-3" fill="currentColor" viewBox="0 0 20 20"><path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" /></svg>
                  : <span className="w-3 text-center">{i + 1}</span>}
                {s.label}
              </div>
              {i < STEPS.length - 1 && <div className={`w-3 h-px ${i < stepIndex ? 'bg-emerald-500' : 'bg-dark-border'}`} />}
            </div>
          ))}
        </div>

        {step === 'edit' && (
          <button onClick={() => setStep('upload')} className="btn-ghost text-xs px-3 py-1.5 rounded-lg">
            ← סרטון חדש
          </button>
        )}
        {step !== 'edit' && <div className="w-24" />}
      </div>
    </header>
  );

  // ── Upload ─────────────────────────────────────────────────────────────────
  if (step === 'upload') return (
    <div className="min-h-screen bg-dark-bg">
      <Header />
      <main className="max-w-2xl mx-auto px-6 py-14 animate-slide-up">
        <div className="text-center mb-10">
          <h2 className="text-4xl font-bold font-display leading-tight">
            תרגום כתוביות{' '}
            <span className="gradient-text">עם בינה מלאכותית</span>
          </h2>
          <p className="text-text-secondary mt-3">העלו סרטון, תרגמו בחכמה, הורידו עם כתוביות מושלמות</p>
        </div>

        <div className="space-y-4">
          <DropZone onFileSelect={handleFileSelect} selectedFile={videoFile} />
          <ApiKeyInput value={apiKey} onChange={setApiKey} />
          <SettingsPanel
            targetLanguage={targetLang} onTargetLanguageChange={setTargetLang}
            sourceLanguage={sourceLang}  onSourceLanguageChange={setSourceLang}
            customPrompt={customPrompt}  onCustomPromptChange={setCustomPrompt}
          />

          {error && (
            <div className="flex items-start gap-2 p-4 rounded-xl bg-red-500/10 border border-red-500/20 text-sm text-red-400">
              <svg className="w-4 h-4 flex-shrink-0 mt-0.5" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
              </svg>
              {error}
            </div>
          )}

          <button onClick={handleProcess} disabled={!canProcess}
            className="btn-accent w-full py-4 rounded-2xl text-lg flex items-center justify-center gap-3">
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
            </svg>
            התחל תרגום עם AI
          </button>

          {!canProcess && (
            <p className="text-center text-xs text-text-muted">
              {!videoFile ? 'נדרש: סרטון MP4 או MOV' : 'נדרש: מפתח OpenAI API'}
            </p>
          )}
        </div>

        <div className="flex flex-wrap justify-center gap-2 mt-10">
          {['Whisper AI', 'GPT-4o תרגום', 'עריכת כתוביות', 'TikTok mode', 'MP4 / SRT / VTT'].map(f => (
            <span key={f} className="px-3 py-1.5 rounded-full text-xs bg-dark-card border border-dark-border text-text-secondary">{f}</span>
          ))}
        </div>
      </main>
    </div>
  );

  // ── Processing ─────────────────────────────────────────────────────────────
  if (step === 'processing') return (
    <div className="min-h-screen bg-dark-bg">
      <Header />
      <main className="max-w-sm mx-auto px-6 py-32 flex flex-col items-center gap-8 animate-fade-in">
        <div className="relative w-24 h-24">
          <div className="absolute inset-0 rounded-full bg-gradient-accent opacity-20 animate-ping" />
          <div className="absolute inset-3 rounded-full bg-gradient-accent opacity-40 animate-pulse" />
          <div className="absolute inset-5 rounded-full bg-gradient-accent flex items-center justify-center animate-pulse-glow">
            <svg className="w-7 h-7 text-white animate-spin-slow" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5}
                d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />
            </svg>
          </div>
        </div>
        <div className="text-center">
          <h2 className="text-xl font-bold font-display gradient-text">מעבד את הסרטון</h2>
          <p className="text-text-secondary text-sm mt-1">{processingMsg || 'אנא המתן...'}</p>
        </div>
        <div className="flex gap-2">
          {[0,1,2].map(i => (
            <div key={i} className="w-2 h-2 rounded-full bg-accent-purple"
              style={{ animation: 'floatDot 1.2s ease-in-out infinite', animationDelay: `${i * 0.2}s` }} />
          ))}
        </div>
      </main>
    </div>
  );

  // ── Edit ───────────────────────────────────────────────────────────────────
  return (
    <div className="min-h-screen bg-dark-bg flex flex-col">
      <Header />

      <div className="flex-1 flex overflow-hidden max-w-[1600px] w-full mx-auto px-3 py-3 gap-3"
        style={{ height: 'calc(100vh - 56px)' }}>

        {/* ── LEFT: Subtitle list ── */}
        <div className="w-[280px] flex-shrink-0 bg-dark-surface border border-dark-border rounded-2xl flex flex-col overflow-hidden">
          <div className="px-4 py-3 border-b border-dark-border flex-shrink-0">
            <p className="text-sm font-semibold text-text-primary">כתוביות</p>
            <p className="text-xs text-text-muted">{segments.length} קטעים</p>
          </div>
          <div className="flex-1 overflow-y-auto p-3">
            <SubtitleEditor
              segments={segments}
              onChange={setSegments}
              currentTime={currentTime}
              onSeek={seek}
              tikTokStyle={tikTokStyle}
            />
          </div>
        </div>

        {/* ── CENTER: Video ── */}
        <div className="flex-1 flex flex-col gap-3 min-w-0 overflow-hidden">
          {videoUrl && (
            <div className="flex-1 flex items-center justify-center overflow-hidden">
              <div className="w-full max-h-full">
                <VideoPreview
                  videoUrl={videoUrl}
                  segments={segments}
                  style={style}
                  tikTokStyle={tikTokStyle}
                  onTimeUpdate={setCurrentTime}
                  onDurationLoad={() => {}}
                  seekCmd={seekCmd}
                />
              </div>
            </div>
          )}

          {/* TikTok badge when active */}
          {tikTokStyle && (
            <div className="flex-shrink-0 flex justify-center">
              <div className="flex items-center gap-2 px-4 py-1.5 rounded-full bg-gradient-accent text-white text-xs font-bold shadow-lg animate-pulse-glow">
                <span>📱</span> מצב TikTok פעיל — מילה מסומנת בזמן אמת
              </div>
            </div>
          )}
        </div>

        {/* ── RIGHT: Style + Export ── */}
        <div className="w-[300px] flex-shrink-0 flex flex-col gap-3">

          {/* Tab switcher */}
          <div className="bg-dark-surface border border-dark-border rounded-2xl overflow-hidden flex flex-col flex-1 min-h-0">
            <div className="flex border-b border-dark-border flex-shrink-0">
              {([['style','עיצוב'],['export','ייצוא']] as const).map(([id, label]) => (
                <button key={id} onClick={() => setRightTab(id)}
                  className={`flex-1 py-3 text-sm font-semibold border-b-2 transition-all duration-200
                    ${rightTab === id
                      ? 'border-accent-purple text-accent-purple bg-accent-purple/5'
                      : 'border-transparent text-text-secondary hover:text-text-primary hover:bg-dark-hover'}`}>
                  {label}
                  {id === 'export' && (
                    <span className="mr-1.5 inline-flex items-center justify-center w-4 h-4 rounded-full bg-accent-pink/20 text-accent-pink text-[9px] font-bold">↓</span>
                  )}
                </button>
              ))}
            </div>

            <div className="flex-1 overflow-y-auto p-4">
              {rightTab === 'style' && (
                <StylePanel
                  style={style}
                  onChange={setStyle}
                  tikTokStyle={tikTokStyle}
                  onTikTokStyleChange={setTikTokStyle}
                />
              )}
              {rightTab === 'export' && videoId && (
                <ExportPanel
                  videoId={videoId}
                  segments={segments}
                  style={style}
                  tikTokStyle={tikTokStyle}
                />
              )}
              {rightTab === 'export' && !videoId && (
                <div className="flex flex-col items-center justify-center h-32 gap-3 text-center">
                  <svg className="w-8 h-8 text-text-muted" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                  <p className="text-xs text-text-muted">לא נמצא ID לסרטון.<br/>העלה את הסרטון מחדש.</p>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
