'use client';

import { useState, useEffect, useRef } from 'react';

export interface SimpleCategory {
  id: string;
  name: string;
  type: string;
}

export interface Song {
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
  genres?: SimpleCategory[];
  deities?: SimpleCategory[];
  languages?: SimpleCategory[];
  onSongUpdated?: (updatedSong: Song) => void;
  onSongDeleted?: (songId: string) => void;
}

function notifyToast(msg: string) {
  if (typeof window !== 'undefined' && (window as unknown as { showToast?: (m: string) => void }).showToast) {
    (window as unknown as { showToast: (m: string) => void }).showToast(msg);
  }
}

export function SongDialog({
  song,
  isOpen,
  onClose,
  genres = [],
  deities = [],
  languages = [],
  onSongUpdated,
  onSongDeleted,
}: SongDialogProps) {
  const [copySuccess, setCopySuccess] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [editTitle, setEditTitle] = useState(song.title);
  const [editLyrics, setEditLyrics] = useState(song.lyrics || '');
  const [editGenreId, setEditGenreId] = useState(
    () => genres.find(g => g.name === song.genre)?.id || ''
  );
  const [editDeityId, setEditDeityId] = useState(
    () => (song.subject ? deities.find(d => d.name === song.subject)?.id || '' : '')
  );
  const [editLanguageId, setEditLanguageId] = useState(
    () => languages.find(l => l.name === song.language)?.id || ''
  );
  const [editError, setEditError] = useState('');
  const [deleteError, setDeleteError] = useState('');
  const dialogRef = useRef<HTMLDialogElement>(null);
  const lyricsRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (isOpen && dialogRef.current) {
      dialogRef.current.focus();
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

  const handleEdit = async (e: React.FormEvent) => {
    e.preventDefault();
    setEditError('');
    if (!editTitle.trim()) {
      setEditError('Title is required.');
      return;
    }

    setIsSaving(true);
    try {
      const payload: Record<string, string | null> = {
        title: editTitle.trim(),
        lyrics: editLyrics,
      };
      if (editGenreId) payload.genreId = editGenreId;
      payload.deityId = editDeityId || null;
      if (editLanguageId) payload.languageId = editLanguageId;

      const response = await fetch(`/api/songs/${song.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || 'Failed to update song');
      }

      const updated = await response.json();
      const updatedSong: Song = {
        ...song,
        title: updated.title,
        lyrics: updated.lyrics || '',
        genre: updated.genre?.name || song.genre,
        subject: updated.deity?.name || null,
        language: updated.language?.name || song.language,
      };

      onSongUpdated?.(updatedSong);
      setIsEditing(false);
      notifyToast('Song updated!');
    } catch (error: unknown) {
      setEditError(error instanceof Error ? error.message : 'Failed to update song');
    } finally {
      setIsSaving(false);
    }
  };

  const handleDelete = async () => {
    setDeleteError('');
    setIsDeleting(true);
    try {
      const response = await fetch(`/api/songs/${song.id}`, {
        method: 'DELETE',
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || 'Failed to delete song');
      }

      onSongDeleted?.(song.id);
      onClose();
      notifyToast('Song deleted!');
    } catch (error: unknown) {
      setDeleteError(error instanceof Error ? error.message : 'Failed to delete song');
    } finally {
      setIsDeleting(false);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Escape') {
      if (isEditing) {
        setIsEditing(false);
      } else if (showDeleteConfirm) {
        setShowDeleteConfirm(false);
      } else {
        onClose();
      }
    }
  };

  const handleBackdropClick = (e: React.MouseEvent) => {
    if (e.target === e.currentTarget) {
      if (isEditing) {
        setIsEditing(false);
      } else if (showDeleteConfirm) {
        setShowDeleteConfirm(false);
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

        {!isEditing && !showDeleteConfirm && (
          <>
            <div className="tags">
              <span className="tag d">{song.genre}</span>
              {song.dv && <span className="dv">{song.dv}</span>}
              {song.subject && <span className="tag">{song.subject}</span>}
              <span className="tag">{song.language}</span>
            </div>
            <div ref={lyricsRef} className="lyrics">
              {song.lyrics || 'No lyrics available.'}
            </div>
            <div className="row">
              <button className="btn" type="button" onClick={copyLyrics}>
                {copySuccess ? 'Copied!' : 'Copy lyrics'}
              </button>
              <button className="btn alt" type="button" onClick={() => setIsEditing(true)}>
                Edit
              </button>
              <button
                className="btn alt"
                type="button"
                style={{ color: '#c00' }}
                onClick={() => setShowDeleteConfirm(true)}
              >
                Delete
              </button>
              <button className="btn alt" type="button" onClick={onClose}>
                Close
              </button>
            </div>
          </>
        )}

        {isEditing && (
          <form className="edit-form" onSubmit={handleEdit}>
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
            {genres.length > 0 && (
              <div className="edit-grid">
                <label htmlFor="edit-genre">
                  Genre
                  <select
                    id="edit-genre"
                    required
                    value={editGenreId}
                    onChange={(e) => setEditGenreId(e.target.value)}
                  >
                    <option value="">Select genre...</option>
                    {genres.map(g => (
                      <option key={g.id} value={g.id}>{g.name}</option>
                    ))}
                  </select>
                </label>
                <label htmlFor="edit-subject">
                  Subject
                  <select
                    id="edit-subject"
                    value={editDeityId}
                    onChange={(e) => setEditDeityId(e.target.value)}
                  >
                    <option value="">None</option>
                    {deities.map(d => (
                      <option key={d.id} value={d.id}>{d.name}</option>
                    ))}
                  </select>
                </label>
                <label htmlFor="edit-language">
                  Language
                  <select
                    id="edit-language"
                    required
                    value={editLanguageId}
                    onChange={(e) => setEditLanguageId(e.target.value)}
                  >
                    <option value="">Select language...</option>
                    {languages.map(l => (
                      <option key={l.id} value={l.id}>{l.name}</option>
                    ))}
                  </select>
                </label>
              </div>
            )}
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
              <button className="btn" type="submit" disabled={isSaving}>
                {isSaving ? 'Saving...' : 'Save changes'}
              </button>
              <button
                className="btn alt"
                type="button"
                disabled={isSaving}
                onClick={() => setIsEditing(false)}
              >
                Cancel
              </button>
            </div>
          </form>
        )}

        {showDeleteConfirm && (
          <div className="delete-confirm">
            <p>
              Are you sure you want to delete <strong>&ldquo;{song.title}&rdquo;</strong>?
            </p>
            <p className="warning">This action cannot be undone.</p>
            {deleteError && <p className="error">{deleteError}</p>}
            <div className="row" style={{ justifyContent: 'center' }}>
              <button
                className="btn"
                type="button"
                style={{ background: '#c00', borderColor: '#c00' }}
                onClick={handleDelete}
                disabled={isDeleting}
              >
                {isDeleting ? 'Deleting...' : 'Yes, delete'}
              </button>
              <button
                className="btn alt"
                type="button"
                onClick={() => setShowDeleteConfirm(false)}
                disabled={isDeleting}
              >
                Cancel
              </button>
            </div>
          </div>
        )}
      </div>
    </dialog>
  );
}
