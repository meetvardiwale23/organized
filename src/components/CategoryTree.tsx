'use client';

import { useState } from 'react';

interface Category {
  id: string;
  name: string;
  type: string;
  parentId: string | null | undefined;
  createdAt: Date;
  updatedAt: Date;
  children?: CategoryWithSongs[];
  songCount?: number;
}

interface CategoryWithSongs extends Category {
  children?: CategoryWithSongs[];
}

interface CategoryTreeProps {
  categories: CategoryWithSongs[];
}

export function CategoryTree({ categories }: CategoryTreeProps) {
  const [expanded, setExpanded] = useState<Set<string>>(new Set());

  function toggle(categoryId: string) {
    const newSet = new Set(expanded);
    if (newSet.has(categoryId)) {
      newSet.delete(categoryId);
    } else {
      newSet.add(categoryId);
    }
    setExpanded(newSet);
  }

  function getTypeIcon(type: string) {
    switch (type) {
      case 'GENRE': return '🎶';
      case 'DEITY': return '🙏';
      case 'LANGUAGE': return '📝';
      default: return '📁';
    }
  }

  // Extract unique deities and languages from songs/categories
  const deities = Array.from(new Set(categories.flatMap(g =>
    g.children?.map(d => d.name) || []
  )));

  const languages = Array.from(new Set(categories.flatMap(g =>
    g.children?.flatMap(d => d.children?.map(l => l.name) || []) || []
  )));

  // Helper to get badge classes inline - Turbopack compatible
  function getBadgeColor(type: string) {
    switch (type) {
      case 'GENRE': return 'text-indigo-600 bg-indigo-100 dark:bg-indigo-900/30 dark:text-indigo-400';
      case 'DEITY': return 'text-purple-600 bg-purple-100 dark:bg-purple-900/30 dark:text-purple-400';
      case 'LANGUAGE': return 'text-emerald-600 bg-emerald-100 dark:bg-emerald-900/30 dark:text-emerald-400';
      default: return 'text-slate-600 bg-slate-100 dark:bg-slate-800 dark:text-slate-400';
    }
  }

  function renderCategories(items: Category[]) {
    return items.map((item) => {
      const hasChildren = item.children && item.children.length > 0;
      const isExpanded = expanded.has(item.id);

      return (
        <div key={item.id}>
          <div className="flex items-center py-2 px-3 rounded-lg hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors">
            <button
              onClick={() => toggle(item.id)}
              className="mr-2 p-1 hover:bg-slate-200 dark:hover:bg-slate-700 rounded transition-colors"
            >
              {hasChildren
                ? (isExpanded ? '▼' : '▶')
                : '○'}
            </button>
            <span className="flex-1 text-sm text-slate-700 dark:text-slate-300">
              <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium ${getBadgeColor(item.type)}`}>
                {getTypeIcon(item.type)} {item.name}
              </span>
            </span>
            {typeof item.songCount === 'number' && item.songCount > 0 && (
              <span className="ml-2 text-xs text-slate-400 dark:text-slate-500">
                ({item.songCount})
              </span>
            )}
          </div>

          {isExpanded && hasChildren && item.children && (
            <div className="ml-6 mt-1 pl-4 border-l border-slate-200 dark:border-slate-700">
              {renderCategories(item.children)}
            </div>
          )}
        </div>
      );
    });
  }

  return (
    <div className="space-y-4">
      {/* Genre Shelf */}
      <div className="shelf">
        <h3>
          <span>Genre</span>
          <button className="ren" type="button" title="Rename this shelf">Rename</button>
        </h3>
        <div className="chips">
          <button className="chip" type="button" data-k="genre" data-n="" aria-pressed="true">All</button>
          {categories.map(genre => (
            <button
              key={genre.id}
              className="chip"
              type="button"
              data-k="genre"
              data-n={genre.name}
              aria-pressed="false"
            >
              {genre.name}
            </button>
          ))}
          <form className="adder" data-k="genre">
            <input placeholder="+ Add new" aria-label="Add to Genre" maxLength={40} />
          </form>
        </div>
      </div>

      {/* Subject Shelf */}
      {deities.length > 0 && (
        <div className="shelf">
          <h3>
            <span>Subject</span>
            <button className="ren" type="button" title="Rename this shelf">Rename</button>
          </h3>
          <div className="chips">
            <button className="chip" type="button" data-k="subject" data-n="" aria-pressed="true">All</button>
            {deities.map(deity => (
              <button
                key={deity}
                className="chip"
                type="button"
                data-k="subject"
                data-n={deity}
                aria-pressed="false"
              >
                {deity}
              </button>
            ))}
            <form className="adder" data-k="subject">
              <input placeholder="+ Add new" aria-label="Add to Subject" maxLength={40} />
            </form>
          </div>
        </div>
      )}

      {/* Language Shelf */}
      {languages.length > 0 && (
        <div className="shelf">
          <h3>
            <span>Language</span>
            <button className="ren" type="button" title="Rename this shelf">Rename</button>
          </h3>
          <div className="chips">
            <button className="chip" type="button" data-k="language" data-n="" aria-pressed="true">All</button>
            {languages.map(language => (
              <button
                key={language}
                className="chip"
                type="button"
                data-k="language"
                data-n={language}
                aria-pressed="false"
              >
                {language}
              </button>
            ))}
            <form className="adder" data-k="language">
              <input placeholder="+ Add new" aria-label="Add to Language" maxLength={40} />
            </form>
          </div>
        </div>
      )}
    </div>
  );
}