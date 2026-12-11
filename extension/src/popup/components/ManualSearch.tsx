import React, { useState, useEffect } from 'react';
import { Title } from '../../lib/types';
import { api } from '../../lib/api';
import { cleanMediaTitle } from '../../lib/titleSanitizer';
import { Search, ArrowLeft, Loader2, X } from 'lucide-react';

interface ManualSearchProps {
  initialQuery?: string;
  onSelect: (title: Title) => void;
  onBack: () => void;
}

export const ManualSearch: React.FC<ManualSearchProps> = ({
  initialQuery = '',
  onSelect,
  onBack,
}) => {
  const cleanInitial = cleanMediaTitle(initialQuery);

  const [query, setQuery] = useState(cleanInitial);
  const [loading, setLoading] = useState(false);
  const [results, setResults] = useState<Title[]>([]);
  const [hasSearched, setHasSearched] = useState(false);

  useEffect(() => {
    const cleanTerm = cleanMediaTitle(query) || query.trim();

    if (!cleanTerm) {
      setResults([]);
      setHasSearched(false);
      return;
    }

    const timer = setTimeout(async () => {
      setLoading(true);
      try {
        const res = await api.resolveTitle({ rawTitle: cleanTerm });
        const list = res.candidates && res.candidates.length > 0
          ? res.candidates
          : (res.matchedTitle ? [res.matchedTitle] : []);
        setResults(list);
        setHasSearched(true);
      } catch (err) {
        console.error('Search error:', err);
      } finally {
        setLoading(false);
      }
    }, 300);

    return () => clearTimeout(timer);
  }, [query]);

  return (
    <div className="p-4 space-y-3 animate-in fade-in duration-300">
      {/* Header with back */}
      <div className="flex items-center gap-2">
        <button
          onClick={onBack}
          className="p-1 rounded-lg text-muted hover:text-bone hover:bg-surface transition-colors"
        >
          <ArrowLeft size={16} />
        </button>
        <h2 className="font-editorial text-base font-bold text-bone">
          Search Movie or Show
        </h2>
      </div>

      {/* Input */}
      <div className="relative">
        <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted" />
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="e.g. La La Land, Succession, Tamasha..."
          autoFocus
          style={{ paddingLeft: '34px', paddingRight: (loading || query) ? '34px' : '12px' }}
          className="w-full bg-surface border border-border focus:border-cinema-red rounded-xl py-2.5 text-xs text-bone placeholder:text-muted/50 outline-none transition-colors"
        />
        {loading ? (
          <Loader2 size={13} className="absolute right-3 top-1/2 -translate-y-1/2 text-cinema-red animate-spin pointer-events-none" />
        ) : query ? (
          <button
            type="button"
            onClick={() => setQuery('')}
            className="absolute right-2.5 top-1/2 -translate-y-1/2 text-muted hover:text-bone p-1 rounded-md hover:bg-white/5 transition-colors"
            title="Clear search"
          >
            <X size={12} />
          </button>
        ) : null}
      </div>

      {/* Results */}
      <div className="space-y-2 max-h-[380px] overflow-y-auto pr-1">
        {results.map((item) => (
          <button
            key={item.id}
            onClick={() => onSelect(item)}
            className="w-full flex items-center gap-3 p-2 rounded-xl bg-surface hover:bg-surface-hover border border-border hover:border-cinema-red/40 text-left transition-all btn-press"
          >
            {item.posterUrl ? (
              <img src={item.posterUrl} alt={item.title} className="poster-thumb" />
            ) : (
              <div className="poster-thumb flex items-center justify-center text-[8px] text-muted text-center p-1 bg-ink">
                No Poster
              </div>
            )}

            <div className="flex-1 min-w-0">
              <h3 className="font-bold text-xs text-bone truncate">
                {item.title}
              </h3>
              <p className="text-[11px] text-muted mt-0.5">
                {item.releaseYear} · {item.format || (item.type === 'series' ? 'Series' : 'Movie')}
              </p>
              {item.genres && item.genres.length > 0 && (
                <p className="text-[10px] text-muted/60 truncate">
                  {item.genres.slice(0, 2).join(', ')}
                </p>
              )}
            </div>
          </button>
        ))}

        {hasSearched && !loading && results.length === 0 && (
          <div className="py-8 text-center text-xs text-muted">
            No matches found for &ldquo;{query}&rdquo;.
          </div>
        )}
      </div>
    </div>
  );
};
