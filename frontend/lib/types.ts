export interface SubtitleWord {
  word: string;
  start: number;
  end: number;
}

export interface SubtitleSegment {
  id: number;
  start: number;
  end: number;
  text: string;
  words: SubtitleWord[];
}

export interface StyleConfig {
  fontSize: number;
  fontFamily: string;
  bold: boolean;
  italic: boolean;
  allCaps: boolean;
  textColor: string;
  strokeColor: string;
  strokeWidth: number;
  shadowBlur: number;        // 0 = none, 4 = soft, 10 = strong
  hasBackground: boolean;
  backgroundColor: string;
  backgroundOpacity: number;
  position: 'top' | 'middle' | 'bottom';
  positionY: number;
  letterSpacing: number;     // px
}

export interface TranscribeResponse {
  videoId: string;
  duration: number;
  segments: SubtitleSegment[];
  language: string;
}

export type AppStep = 'upload' | 'processing' | 'edit';

export const FONT_FAMILIES = [
  { label: 'Arial',           value: 'Arial' },
  { label: 'Helvetica',       value: 'Helvetica' },
  { label: 'Impact',          value: 'Impact' },
  { label: 'Georgia',         value: 'Georgia' },
  { label: 'Times New Roman', value: 'Times New Roman' },
  { label: 'Courier New',     value: 'Courier New' },
  { label: 'Verdana',         value: 'Verdana' },
  { label: 'Tahoma',          value: 'Tahoma' },
];

export const TARGET_LANGUAGES = [
  { label: 'עברית',              value: 'Hebrew' },
  { label: 'English',            value: 'English' },
  { label: 'ערבית',              value: 'Arabic' },
  { label: 'ספרדית',             value: 'Spanish' },
  { label: 'צרפתית',             value: 'French' },
  { label: 'גרמנית',             value: 'German' },
  { label: 'פורטוגזית',          value: 'Portuguese' },
  { label: 'רוסית',              value: 'Russian' },
  { label: 'יפנית',              value: 'Japanese' },
  { label: 'סינית',              value: 'Chinese' },
  { label: 'מקור (ללא תרגום)',   value: 'none' },
];
