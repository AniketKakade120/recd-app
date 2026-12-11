import React from 'react';
import { Title } from '../../lib/types';
import { Check, Search } from 'lucide-react';

interface CandidatePickerProps {
  candidates: Title[];
  onSelect: (title: Title) => void;
  onManualSearch: () => void;
}

export const CandidatePicker: React.FC<CandidatePickerProps> = ({
  candidates,
  onSelect,
  onManualSearch,
}) => {
  return (
    <div className="p-4 space-y-3.5 animate-in fade-in duration-300">
      <div>
        <h2 className="font-editorial text-lg font-bold text-bone">
          Which one are you watching?
        </h2>
        <p className="text-xs text-muted">
          We found multiple possible titles matching this page.
        </p>
      </div>

      <div className="space-y-2 max-h-[380px] overflow-y-auto pr-1">
        {candidates.map((c) => (
          <button
            key={c.id}
            onClick={() => onSelect(c)}
            className="w-full flex items-center gap-3 p-2.5 rounded-xl bg-surface hover:bg-surface-hover border border-border hover:border-cinema-red/40 text-left transition-all btn-press group"
          >
            {c.posterUrl ? (
              <img src={c.posterUrl} alt={c.title} className="poster-thumb" />
            ) : (
              <div className="poster-thumb flex items-center justify-center p-1 text-[9px] text-muted text-center bg-ink">
                No Poster
              </div>
            )}

            <div className="flex-1 min-w-0">
              <h3 className="font-bold text-sm text-bone group-hover:text-cinema-red transition-colors truncate">
                {c.title}
              </h3>
              <p className="text-xs text-muted mt-0.5">
                {c.releaseYear} · {c.format || (c.type === 'series' ? 'Series' : 'Movie')}
              </p>
              {c.genres && c.genres.length > 0 && (
                <p className="text-[10px] text-muted/60 truncate mt-0.5">
                  {c.genres.slice(0, 2).join(', ')}
                </p>
              )}
            </div>

            <div className="w-7 h-7 rounded-full bg-ink border border-border flex items-center justify-center group-hover:border-cinema-red/50 transition-colors shrink-0">
              <Check size={12} className="text-muted group-hover:text-cinema-red" />
            </div>
          </button>
        ))}
      </div>

      <div className="pt-2 text-center border-t border-border/50">
        <button
          onClick={onManualSearch}
          className="inline-flex items-center gap-1.5 text-xs text-muted hover:text-bone transition-colors"
        >
          <Search size={12} />
          <span>None of these? Search manually</span>
        </button>
      </div>
    </div>
  );
};
