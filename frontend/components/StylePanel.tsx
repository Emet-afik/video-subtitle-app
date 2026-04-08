'use client';

import { StyleConfig, FONT_FAMILIES } from '@/lib/types';

interface StylePanelProps {
  style: StyleConfig;
  onChange: (s: StyleConfig) => void;
  tikTokStyle: boolean;
  onTikTokStyleChange: (v: boolean) => void;
}

// ── Quick presets ─────────────────────────────────────────────────────────────
const PRESETS = [
  {
    label: 'לבן על שחור', sub: 'קלאסי',
    preview: { bg: '#000', text: '#fff' },
    apply: { textColor:'#FFFFFF', strokeWidth:0, hasBackground:true, backgroundColor:'#000000', backgroundOpacity:1, bold:false, shadowBlur:0 },
  },
  {
    label: 'שחור על לבן', sub: 'קריאות מקסימלית',
    preview: { bg: '#fff', text: '#000' },
    apply: { textColor:'#000000', strokeWidth:0, hasBackground:true, backgroundColor:'#FFFFFF', backgroundOpacity:1, bold:false, shadowBlur:0 },
  },
  {
    label: 'לבן + מתאר', sub: 'ללא רקע',
    preview: { bg: 'transparent', text: '#fff' },
    apply: { textColor:'#FFFFFF', strokeColor:'#000000', strokeWidth:3, hasBackground:false, shadowBlur:0 },
  },
  {
    label: 'צהוב קולנוע', sub: 'עם צל',
    preview: { bg: 'transparent', text: '#FACC15' },
    apply: { textColor:'#FACC15', strokeColor:'#000000', strokeWidth:2, hasBackground:false, shadowBlur:8 },
  },
  {
    label: 'Bold לבן', sub: 'TikTok style',
    preview: { bg: 'transparent', text: '#fff' },
    apply: { textColor:'#FFFFFF', strokeColor:'#000000', strokeWidth:3, bold:true, hasBackground:false, shadowBlur:4 },
  },
  {
    label: 'Impact שחור', sub: 'Meme style',
    preview: { bg: 'transparent', text: '#fff' },
    apply: { textColor:'#FFFFFF', strokeColor:'#000000', strokeWidth:4, bold:false, fontFamily:'Impact', hasBackground:false, shadowBlur:0 },
  },
] as const;

// ── Shared UI atoms ───────────────────────────────────────────────────────────

function Toggle({ label, sub, on, onChange }: { label:string; sub?:string; on:boolean; onChange:(v:boolean)=>void }) {
  return (
    <button type="button" onClick={() => onChange(!on)}
      className="flex items-center justify-between w-full group">
      <div className="text-right">
        <p className="text-sm font-medium text-text-primary">{label}</p>
        {sub && <p className="text-[11px] text-text-muted mt-0.5">{sub}</p>}
      </div>
      <div className={`relative w-11 h-6 rounded-full flex-shrink-0 transition-colors duration-200 ${on ? 'bg-gradient-accent' : 'bg-dark-border'}`}>
        <span className={`absolute top-0.5 w-5 h-5 rounded-full bg-white shadow transition-all duration-200 ${on ? 'right-0.5' : 'right-5'}`} />
      </div>
    </button>
  );
}

function Swatch({ label, value, onChange }: { label:string; value:string; onChange:(v:string)=>void }) {
  return (
    <div className="flex items-center gap-2">
      <span className="text-xs text-text-secondary flex-1">{label}</span>
      <label className="relative w-8 h-8 rounded-lg border-2 border-dark-border cursor-pointer overflow-hidden hover:border-accent-purple transition-colors flex-shrink-0" style={{ backgroundColor: value }}>
        <input type="color" value={value} onChange={e => onChange(e.target.value)} className="absolute inset-0 opacity-0 w-full h-full cursor-pointer" />
      </label>
      <span className="text-[11px] font-mono text-text-muted w-14 text-left" dir="ltr">{value}</span>
    </div>
  );
}

function Slider({ label, value, min, max, step=1, unit='', onChange }:
  { label:string; value:number; min:number; max:number; step?:number; unit?:string; onChange:(v:number)=>void }) {
  return (
    <div className="space-y-1.5">
      <div className="flex justify-between text-xs">
        <span className="text-text-secondary">{label}</span>
        <span className="text-text-primary font-medium tabular-nums">{value}{unit}</span>
      </div>
      <input type="range" min={min} max={max} step={step} value={value} onChange={e => onChange(parseFloat(e.target.value))} />
    </div>
  );
}

function Section({ title, children }: { title:string; children:React.ReactNode }) {
  return (
    <div className="space-y-3">
      <p className="text-[11px] font-semibold uppercase tracking-wider text-text-muted">{title}</p>
      {children}
    </div>
  );
}

function IconToggle({ label, on, onChange, icon }: { label:string; on:boolean; onChange:(v:boolean)=>void; icon:React.ReactNode }) {
  return (
    <button type="button" onClick={() => onChange(!on)}
      className={`flex flex-col items-center gap-1 px-3 py-2 rounded-xl border text-xs font-semibold transition-all duration-200
        ${on ? 'border-accent-purple bg-accent-purple/15 text-accent-purple' : 'border-dark-border bg-dark-surface text-text-secondary hover:border-accent-purple/40'}`}>
      {icon}
      {label}
    </button>
  );
}

// ── Main component ────────────────────────────────────────────────────────────

export default function StylePanel({ style, onChange, tikTokStyle, onTikTokStyleChange }: StylePanelProps) {
  const set = <K extends keyof StyleConfig>(k: K, v: StyleConfig[K]) => onChange({ ...style, [k]: v });

  const applyPreset = (p: typeof PRESETS[number]) => onChange({ ...style, ...p.apply });

  // Live preview text style
  const previewStyle: React.CSSProperties = {
    fontSize:      `${Math.min(style.fontSize, 24)}px`,
    fontFamily:    style.fontFamily,
    fontWeight:    style.bold ? 700 : 400,
    fontStyle:     style.italic ? 'italic' : 'normal',
    color:         style.textColor,
    letterSpacing: style.letterSpacing ? `${style.letterSpacing}px` : undefined,
    textTransform: style.allCaps ? 'uppercase' : undefined,
    textShadow:    style.shadowBlur > 0 ? `2px 2px ${style.shadowBlur}px rgba(0,0,0,0.9)` : undefined,
    ...(style.strokeWidth > 0 && { WebkitTextStroke: `${style.strokeWidth}px ${style.strokeColor}` }),
    ...(style.hasBackground && {
      padding: '4px 12px',
      background: style.backgroundColor + Math.round(style.backgroundOpacity * 255).toString(16).padStart(2,'0'),
      borderRadius: '5px',
    }),
  };

  return (
    <div className="space-y-5 pb-2">

      {/* TikTok mode */}
      <div className="bg-gradient-card border border-accent-purple/20 rounded-xl p-4">
        <Toggle label="מצב TikTok / Reels" sub="הדגשת מילה בזמן אמת לפי הדיבור" on={tikTokStyle} onChange={onTikTokStyleChange} />
      </div>

      {/* Quick presets */}
      <Section title="סגנונות מהירים">
        <div className="grid grid-cols-2 gap-2">
          {PRESETS.map(p => (
            <button key={p.label} onClick={() => applyPreset(p)}
              className="flex items-center gap-2.5 px-3 py-2.5 rounded-xl border border-dark-border bg-dark-surface hover:border-accent-purple/50 hover:bg-dark-hover transition-all duration-200 text-right">
              <div className="w-9 h-7 rounded flex-shrink-0 flex items-center justify-center text-xs font-bold border border-dark-border"
                style={{
                  background: p.preview.bg === 'transparent'
                    ? 'repeating-conic-gradient(#2a2a3a 0% 25%, #13131a 0% 50%) 0 0 / 8px 8px'
                    : p.preview.bg,
                  color: p.preview.text,
                }}>
                Aa
              </div>
              <div>
                <p className="text-xs font-semibold text-text-primary leading-none">{p.label}</p>
                <p className="text-[10px] text-text-muted mt-0.5">{p.sub}</p>
              </div>
            </button>
          ))}
        </div>
      </Section>

      {/* Position */}
      <Section title="מיקום">
        <div className="grid grid-cols-3 gap-2">
          {(['top','middle','bottom'] as const).map(pos => {
            const labels = { top:'עליון', middle:'אמצע', bottom:'תחתון' };
            const icons  = { top:'M3 4h18M3 8h18M3 12h12', middle:'M3 12h18M3 8h12M3 16h12', bottom:'M3 20h18M3 16h18M3 12h12' };
            return (
              <button key={pos} onClick={() => set('position', pos)}
                className={`py-2.5 rounded-xl border text-xs font-semibold flex flex-col items-center gap-1 transition-all duration-200
                  ${style.position === pos ? 'border-accent-purple bg-accent-purple/15 text-accent-purple' : 'border-dark-border bg-dark-surface text-text-secondary hover:border-accent-purple/40'}`}>
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d={icons[pos]} />
                </svg>
                {labels[pos]}
              </button>
            );
          })}
        </div>
        <Slider label="כוונון אנכי" value={Math.round(style.positionY * 100)} min={0} max={100} unit="%" onChange={v => set('positionY', v / 100)} />
      </Section>

      {/* Font */}
      <Section title="טיפוגרפיה">
        <div className="space-y-1.5">
          <p className="text-xs text-text-secondary">פונט</p>
          <select value={style.fontFamily} onChange={e => set('fontFamily', e.target.value)}
            className="w-full input-base rounded-lg px-3 py-2 text-sm appearance-none">
            {FONT_FAMILIES.map(f => <option key={f.value} value={f.value} style={{ fontFamily: f.value }}>{f.label}</option>)}
          </select>
        </div>

        <Slider label="גודל" value={style.fontSize} min={16} max={96} unit="px" onChange={v => set('fontSize', v)} />
        <Slider label="רווח בין אותיות" value={style.letterSpacing} min={-2} max={12} unit="px" onChange={v => set('letterSpacing', v)} />

        {/* Bold / Italic / AllCaps row */}
        <div className="grid grid-cols-3 gap-2">
          <IconToggle label="Bold" on={style.bold} onChange={v => set('bold', v)}
            icon={<span className="font-bold text-base leading-none">B</span>} />
          <IconToggle label="Italic" on={style.italic} onChange={v => set('italic', v)}
            icon={<span className="italic font-semibold text-base leading-none">I</span>} />
          <IconToggle label="CAPS" on={style.allCaps} onChange={v => set('allCaps', v)}
            icon={<span className="text-[11px] font-bold leading-none tracking-wide">AA</span>} />
        </div>
      </Section>

      {/* Colors & stroke */}
      <Section title="צבעים ומתאר">
        <Swatch label="צבע טקסט"  value={style.textColor}   onChange={v => set('textColor', v)} />
        <Swatch label="צבע מתאר"  value={style.strokeColor} onChange={v => set('strokeColor', v)} />
        <Slider label="עובי מתאר" value={style.strokeWidth} min={0} max={8} unit="px" onChange={v => set('strokeWidth', v)} />
      </Section>

      {/* Shadow */}
      <Section title="צל">
        <div className="grid grid-cols-3 gap-2">
          {[{ label:'ללא', v:0 }, { label:'רך', v:4 }, { label:'חזק', v:10 }].map(s => (
            <button key={s.v} onClick={() => set('shadowBlur', s.v)}
              className={`py-2 rounded-xl border text-xs font-semibold transition-all duration-200
                ${style.shadowBlur === s.v ? 'border-accent-purple bg-accent-purple/15 text-accent-purple' : 'border-dark-border bg-dark-surface text-text-secondary hover:border-accent-purple/40'}`}>
              {s.label}
            </button>
          ))}
        </div>
      </Section>

      {/* Background box */}
      <Section title="רקע">
        <Toggle label="תיבת רקע" on={style.hasBackground} onChange={v => set('hasBackground', v)} />
        {style.hasBackground && (
          <div className="space-y-2 animate-slide-up">
            <Swatch label="צבע רקע" value={style.backgroundColor} onChange={v => set('backgroundColor', v)} />
            <Slider label="עוצמה" value={Math.round(style.backgroundOpacity * 100)} min={10} max={100} unit="%" onChange={v => set('backgroundOpacity', v / 100)} />
          </div>
        )}
      </Section>

      {/* Live preview */}
      <div className="border border-dark-border rounded-xl bg-[#0a0a0a] flex items-center justify-center" style={{ minHeight: '68px' }}>
        <p style={previewStyle}>תצוגה מקדימה של כתובית</p>
      </div>
    </div>
  );
}
