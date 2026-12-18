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
  onSongUpdated?: () => void;
}

export function SongDialog({ song, isOpen, onClose, onSongUpdated }: SongDialogProps) {
  const [copySuccess, setCopySuccess] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [editTitle, setEditTitle] = useState(song.title);
  const [editLyrics, setEditLyrics] = useState(song.lyrics);
  const [editError, setEditError] = useState('');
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
    // Reset edit state when dialog opens/closes
    if (isOpen) {
      setEditTitle(song.title);
      setEditLyrics(song.lyrics || '');
      setIsEditing(false);
      setIsDeleting(false);
      setEditError('');
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isOpen, song.title, song.lyrics]);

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

  const handleEdit = async () => {
    setEditError('');
    try {
      const response = await fetch(`/api/songs/${song.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: editTitle,
          lyrics: editLyrics,
        }),
      });

      if (response.ok) {
        if (onSongUpdated) {
          onSongUpdated();
        }
        setIsEditing(false);
      } else {
        const error = await response.json();
        throw new Error(error.error || 'Failed to update song');
      }
    } catch (error: any) {
      setEditError(error.message);
    }
  };

  const handleDelete = async () => {
    if (!confirm('Are you sure you want to delete this song? This action cannot be undone.')) {
      return;
    }

    setIsDeleting(true);
    try {
      const response = await fetch(`/api/songs/${song.id}`, {
        method: 'DELETE',
      });

      if (response.ok) {
        onClose();
        if (onSongUpdated) {
          onSongUpdated();
        }
      } else {
        const error = await response.json();
        throw new Error(error.error || 'Failed to delete song');
      }
    } catch (error: any) {
      alert('Error deleting song: ' + error.message);
    } finally {
      setIsDeleting(false);
    }
  };

  // Handle escape key and backdrop click
  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Escape') {
      if (isEditing) {
        setIsEditing(false);
      } else if (isDeleting) {
        setIsDeleting(false);
      } else {
        onClose();
      }
    }
  };

  const handleBackdropClick = (e: React.MouseEvent) => {
    if (e.target === e.currentTarget) {
      if (isEditing) {
        setIsEditing(false);
      } else if (isDeleting) {
        setIsDeleting(false);
      } else {
        onClose();
      }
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
        <h3 id="dt">{isEditing ? 'Edit Song' : song.title}</h3>

        {!isEditing && !isDeleting && (
          <>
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
              <button className="btn alt" onClick={() => setIsEditing(true)}>
                Edit
              </button>
              <button className="btn alt" style={{ color: '#c00' }} onClick={() => setIsDeleting(true)}>
                Delete
              </button>
              <button className="btn alt" onClick={onClose}>
                Close
              </button>
            </div>
          </>
        )}

        {isEditing && (
          <div className="edit-form">
            <label className="full" htmlFor="edit-title">
              Title
              <input
                id="edit-title"
                required
                placeholder="Song title"
                value={editTitle}
                onChange={(e) => setEditTitle(e.target.value)}
              />
            </label>
            <label className="full" htmlFor="edit-lyrics">
              Lyrics
              <textarea
                id="edit-lyrics"
                required
                placeholder="Paste or type the lyrics here"
                value={editLyrics}
                onChange={(e) => setEditLyrics(e.target.value)}
              ></textarea>
            </label>
            {editError && <p className="error">{editError}</p>}
            <div className="row">
              <button className="btn" onClick={handleEdit}>
                Save changes
              </button>
              <button className="btn alt" onClick={() => setIsEditing(false)}>
                Cancel
              </button>
            </div>
          </div>
        )}

        {isDeleting && (
          <div className="delete-confirm">
            <p>Are you sure you want to delete <strong>"{song.title}"</strong>?</p>
            <p className="warning">This action cannot be undone.</p>
            <div className="row">
              <button className="btn" style={{ background: '#c00' }} onClick={handleDelete} disabled={isDeleting}>
                {isDeleting ? 'Deleting...' : 'Yes, delete'}
              </button>
              <button className="btn alt" onClick={() => setIsDeleting(false)} disabled={isDeleting}>
                Cancel
              </button>
            </div>
          </div>
        )}
      </div>
    </dialog>
  );
}