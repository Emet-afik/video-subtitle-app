'use client';

import { useCallback, useState } from 'react';
import { useDropzone } from 'react-dropzone';

interface DropZoneProps {
  onFileSelect: (file: File) => void;
  selectedFile: File | null;
}

export default function DropZone({ onFileSelect, selectedFile }: DropZoneProps) {
  const [dragOver, setDragOver] = useState(false);

  const onDrop = useCallback((accepted: File[]) => {
    if (accepted[0]) onFileSelect(accepted[0]);
    setDragOver(false);
  }, [onFileSelect]);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    onDragEnter: () => setDragOver(true),
    onDragLeave: () => setDragOver(false),
    accept: { 'video/mp4': ['.mp4'], 'video/quicktime': ['.mov'] },
    maxFiles: 1,
    multiple: false,
  });

  const formatSize = (bytes: number) => {
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(0)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  };

  return (
    <div
      {...getRootProps()}
      className={`
        relative cursor-pointer rounded-2xl border-2 border-dashed
        transition-all duration-300 overflow-hidden
        ${isDragActive || dragOver
          ? 'border-accent-purple bg-gradient-card scale-[1.01] animate-pulse-glow'
          : 'border-dark-border bg-dark-surface hover:border-accent-purple/40 hover:bg-dark-card'
        }
        ${selectedFile ? 'py-5' : 'py-14'}
      `}
    >
      <input {...getInputProps()} />

      {/* Ambient glow */}
      <div
        className={`
          absolute inset-0 bg-gradient-glow opacity-0 transition-opacity duration-500 pointer-events-none
          ${isDragActive ? 'opacity-100' : ''}
        `}
      />

      {selectedFile ? (
        /* ── File selected state ── */
        <div className="flex items-center gap-4 px-6">
          <div className="w-12 h-12 rounded-xl bg-gradient-accent flex items-center justify-center flex-shrink-0 shadow-lg">
            <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                d="M15 10l4.553-2.069A1 1 0 0121 8.87v6.26a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z" />
            </svg>
          </div>
          <div className="flex-1 min-w-0 text-right">
            <p className="text-text-primary font-semibold truncate">{selectedFile.name}</p>
            <p className="text-text-secondary text-sm mt-0.5">{formatSize(selectedFile.size)}</p>
          </div>
          <div className="flex-shrink-0">
            <span className="px-3 py-1.5 rounded-full text-xs font-semibold bg-emerald-500/15 text-emerald-400 border border-emerald-500/25">
              מוכן
            </span>
          </div>
          <div className="text-text-muted text-sm hover:text-accent-purple transition-colors">
            החלף
          </div>
        </div>
      ) : (
        /* ── Empty state ── */
        <div className="flex flex-col items-center gap-4 px-6 select-none">
          <div className={`
            w-20 h-20 rounded-2xl flex items-center justify-center transition-all duration-300
            ${isDragActive
              ? 'bg-gradient-accent scale-110 shadow-2xl'
              : 'bg-dark-card border border-dark-border'
            }
          `}>
            <svg
              className={`w-9 h-9 transition-colors duration-300 ${isDragActive ? 'text-white' : 'text-text-muted'}`}
              fill="none" stroke="currentColor" viewBox="0 0 24 24"
            >
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5}
                d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
            </svg>
          </div>

          <div className="text-center">
            <p className={`text-lg font-semibold transition-colors duration-200 ${isDragActive ? 'gradient-text' : 'text-text-primary'}`}>
              {isDragActive ? 'שחרר כדי להעלות' : 'גרור ושחרר את הסרטון כאן'}
            </p>
            <p className="text-text-secondary text-sm mt-1">
              או{' '}
              <span className="text-accent-purple font-medium cursor-pointer hover:underline">
                לחץ לבחירת קובץ
              </span>
            </p>
          </div>

          <div className="flex gap-2 mt-1">
            {['.MP4', '.MOV'].map(ext => (
              <span key={ext} className="px-3 py-1 rounded-full text-xs font-semibold bg-dark-card border border-dark-border text-text-secondary">
                {ext}
              </span>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
