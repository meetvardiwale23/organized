'use client';

import { useState } from 'react';

interface Song {
  id: string;
  title: string;
  dv: string;
  genre: string;
  subject: string;
  language: string;
}

interface RecentSongsProps {
  songs: Song[];
  onSongClick?: (song: Song) => void;
}

export function RecentSongs({ songs, onSongClick }: RecentSongsProps) {
  const [songsData] = useState<Song[]>(songs);

  if (songsData.length === 0) {
    return (
      <div className="empty">
        No song sits on this combination of shelves yet.
        <br />
        Add one below, or clear a shelf.
      </div>
    );
  }

  return (
    <div className="grid">
      {songsData.map((song, index) => (
        <button
          key={song.id}
          className="song"
          data-id={song.id}
          style={index > 0 ? { transform: `rotate(${(index % 3) * 0.8 - 0.4}deg)` } : {}}
          onClick={() => onSongClick?.(song)}
        >
          <b>{song.title}</b>
          {song.dv && <span className="dv">{song.dv}</span>}
          <span className="tags">
            <span className="tag d">{song.genre}</span>
            {song.subject && <span className="tag">{song.subject}</span>}
            <span className="tag">{song.language}</span>
          </span>
        </button>
      ))}
    </div>
  );
}