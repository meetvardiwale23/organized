'use client';

import { useState, useEffect, useRef } from 'react';

interface Song {
  id: string;
  title: string;
  dv?: string;
  lyrics: string;
  genre: string;
  subject?: string | null;
  language: string;
  createdAt: Date;
}

interface SongDialogProps {
  song: Song;
  isOpen: boolean;
  onClose: () => void;
}

export function SongDialog({ song, isOpen, onClose }: SongDialogProps) {
  const [copySuccess, setCopySuccess] = useState(false);
  const dialogRef = useRef<HTMLDialogElement>(null);
  const lyricsRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (isOpen && dialogRef.current) {
      // Focus the dialog and scroll to lyrics when opened
      dialogRef.current.focus();
      // Small timeout to ensure dom is rendered
      setTimeout(() => {
        if (lyricsRef.current) {
          lyricsRef.current.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
      }, 100);
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const copyLyrics = async () => {
    try {
      await navigator.clipboard.writeText(song.lyrics);
      setCopySuccess(true);
      setTimeout(() => setCopySuccess(false), 2000);
    } catch {
      // Copy failed
    }
  };

  // Handle escape key and backdrop click
  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Escape') {
      onClose();
    }
  };

  const handleBackdropClick = (e: React.MouseEvent) => {
    if (e.target === e.currentTarget) {
      onClose();
    }
  };

  return (
    <dialog
      ref={dialogRef}
      id="dlg"
      aria-labelledby="dt"
      open={isOpen}
      onKeyDown={handleKeyDown}
      onClick={handleBackdropClick}
    >
      <div className="sheet">
        <h3 id="dt">{song.title}</h3>
        <div className="tags">
          <span className="tag d">{song.genre}</span>
          {song.dv && <span className="dv">{song.dv}</span>}
          {song.subject && <span className="tag">{song.subject}</span>}
          <span className="tag">{song.language}</span>
        </div>
        <div
          ref={lyricsRef}
          className="lyrics"
        >
          {song.lyrics || 'No lyrics available.'}
        </div>
        <div className="row">
          <button className="btn" onClick={copyLyrics}>
            {copySuccess ? 'Copied!' : 'Copy lyrics'}
          </button>
          <button className="btn alt" onClick={onClose}>
            Close
          </button>
        </div>
      </div>
    </dialog>
  );
}