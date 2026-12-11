import React, { useState, useEffect, useRef } from 'react';
import { Title, StampType, LOG_STAMPS, JournalEntry } from '../../lib/types';
import { saveDraft, getDraft, clearDraft } from '../../lib/storage';
import { ArrowLeft, Check, Calendar, Globe, Lock, Sparkles, Star } from 'lucide-react';

interface QuickLogFormProps {
  title: Title;
  existingEntry?: JournalEntry | null;
  onBack: () => void;
  onSubmit: (logData: {
    rating: number;
    stamp?: StampType;
    shortVerdict?: string;
    watchedDate: string;
    visibility: 'public' | 'private' | 'crew';
  }) => Promise<void>;
}

function getRatingDescription(r: number): string {
  if (r === 5.0) return 'MASTERPIECE';
  if (r >= 4.5) return 'OUTSTANDING';
  if (r >= 4.0) return 'GREAT CALL';
  if (r >= 3.5) return 'SOLID WATCH';
  if (r >= 3.0) return 'DECENT';
  if (r >= 2.5) return 'MIXED BAG';
  if (r >= 2.0) return 'UNDERWHELMING';
  if (r >= 1.0) return 'POOR';
  if (r > 0) return 'DON’T BOTHER';
  return 'TAP TO RATE';
}

export const QuickLogForm: React.FC<QuickLogFormProps> = ({
  title,
  existingEntry,
  onBack,
  onSubmit,
}) => {
  const [rating, setRating] = useState<number>(existingEntry?.rating || 0);
  const [hoverRating, setHoverRating] = useState<number | null>(null);
  const [stamp, setStamp] = useState<StampType | null>((existingEntry?.stamp as StampType) || null);
  const [shortVerdict, setShortVerdict] = useState<string>(existingEntry?.shortVerdict || '');
  const [watchedDate, setWatchedDate] = useState<string>(
    existingEntry?.watchedDate || new Date().toISOString().split('T')[0]
  );
  const [visibility, setVisibility] = useState<'public' | 'private' | 'crew'>(
    existingEntry?.visibility || 'public'
  );
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const dateInputRef = useRef<HTMLInputElement>(null);

  // Restore draft if any and no existing entry
  useEffect(() => {
    if (!existingEntry) {
      getDraft(title.id).then((draft) => {
        if (draft) {
          if (draft.rating) setRating(draft.rating);
          if (draft.stamp) setStamp(draft.stamp as StampType);
          if (draft.shortVerdict) setShortVerdict(draft.shortVerdict);
          if (draft.visibility) setVisibility(draft.visibility);
        }
      });
    }
  }, [title.id, existingEntry]);

  // Persist draft on changes
  useEffect(() => {
    if (!existingEntry && rating > 0) {
      saveDraft(title.id, {
        rating,
        stamp: stamp || undefined,
        shortVerdict,
        visibility,
      });
    }
  }, [title.id, rating, stamp, shortVerdict, visibility, existingEntry]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (rating === 0) {
      setError('Please select a star rating.');
      return;
    }

    setSubmitting(true);
    setError(null);
    try {
      await onSubmit({
        rating,
        stamp: stamp || undefined,
        shortVerdict: shortVerdict.trim(),
        watchedDate,
        visibility,
      });
      await clearDraft(title.id);
    } catch (err: any) {
      console.error('Log error:', err);
      setError(err?.message || 'Failed to save to Journal.');
    } finally {
      setSubmitting(false);
    }
  };

  const activeRating = hoverRating !== null ? hoverRating : rating;

  return (
    <form onSubmit={handleSubmit} className="p-4 space-y-4 animate-in">
      {/* Top Header Bar */}
      <div className="flex items-center justify-between pb-2 border-b border-border">
        <button
          type="button"
          onClick={onBack}
          className="p-1.5 -ml-1 text-muted hover:text-bone hover:bg-white/5 rounded-full transition-colors flex items-center gap-1.5 group"
          title="Go back"
        >
          <ArrowLeft size={14} className="group-hover:-translate-x-0.5 transition-transform" />
          <span className="text-xs font-semibold">Back</span>
        </button>
        <span className="font-editorial text-sm font-bold text-bone tracking-wide">
          {existingEntry ? 'Edit Verdict' : 'Log to Journal'}
        </span>
        <div className="w-12" />
      </div>

      {/* Small Top Media Card */}
      <div className="flex items-center gap-3.5 p-3 rounded-2xl card-cinematic border border-border shadow-md">
        {title.posterUrl ? (
          <img src={title.posterUrl} alt="" className="poster-thumb" />
        ) : (
          <div className="poster-thumb flex items-center justify-center text-[9px] font-bold text-muted bg-surface">
            REC
          </div>
        )}
        <div className="flex-1 min-w-0">
          <span className="text-[10px] font-black uppercase tracking-wider text-cinema-red block mb-0.5">
            Now Logging
          </span>
          <h3 className="font-editorial text-sm font-bold text-bone truncate leading-tight">
            {title.title}
          </h3>
          <p className="text-xs text-muted font-medium mt-1">
            {title.releaseYear} · {title.type === 'series' ? 'TV Series' : 'Movie'}
            {title.genres && title.genres.length > 0 && ` · ${title.genres[0]}`}
          </p>
        </div>
      </div>

      {/* Field 1: Accessible, 100% Working Star Rating Component */}
      <div className="text-center py-3 px-4 rounded-2xl bg-surface/70 border border-border">
        <label className="block text-[11px] font-bold text-muted uppercase tracking-widest mb-2 font-sans">
          How did it land?
        </label>
        
        <div 
          className="flex justify-center items-center gap-2 select-none py-1" 
          role="group" 
          aria-label="Rating stars"
        >
          {[1, 2, 3, 4, 5].map((star) => {
            const isFilled = activeRating >= star;

            return (
              <button
                key={star}
                type="button"
                onClick={() => setRating(star)}
                onMouseEnter={() => setHoverRating(star)}
                onMouseLeave={() => setHoverRating(null)}
                className="w-10 h-10 flex items-center justify-center rounded-xl hover:bg-white/5 active:scale-90 transition-all cursor-pointer group"
                aria-label={`Rate ${star} star${star > 1 ? 's' : ''}`}
              >
                <svg
                  width="28"
                  height="28"
                  viewBox="0 0 24 24"
                  fill={isFilled ? '#EA3333' : '#1C1B1E'}
                  stroke={isFilled ? '#EA3333' : '#3E3D42'}
                  strokeWidth="1.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  className="transition-all duration-150 drop-shadow-md group-hover:scale-110"
                  style={{
                    filter: isFilled ? 'drop-shadow(0 0 8px rgba(234, 51, 51, 0.6))' : 'none',
                  }}
                >
                  <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
                </svg>
              </button>
            );
          })}
        </div>

        {/* Dynamic Rating Label */}
        <div className="mt-2 flex items-center justify-center gap-2">
          <span className="font-editorial text-sm font-bold text-cinema-red tracking-wider">
            {activeRating > 0 ? `★ ${activeRating.toFixed(1)}` : '★'}
          </span>
          <span className="text-[11px] font-black uppercase tracking-widest text-muted">
            · {getRatingDescription(activeRating)}
          </span>
        </div>
      </div>

      {/* Field 2: Signature Rubber Stamp Selector */}
      <div>
        <div className="flex items-center justify-between mb-2">
          <label className="text-[11px] font-bold text-muted uppercase tracking-widest font-sans">
            Stamp the Watch
          </label>
          <span className="text-[11px] text-muted/60 lowercase italic">optional</span>
        </div>
        <div className="flex flex-wrap gap-1.5 justify-start">
          {LOG_STAMPS.map((s) => {
            const isSelected = stamp === s;
            return (
              <button
                key={s}
                type="button"
                onClick={() => setStamp(isSelected ? null : s)}
                className={`stamp-chip btn-press ${isSelected ? 'active' : ''}`}
              >
                {s}
              </button>
            );
          })}
        </div>
      </div>

      {/* Field 3: Verdict Textarea */}
      <div>
        <div className="flex justify-between items-center mb-1.5">
          <label className="text-[11px] font-bold text-muted uppercase tracking-widest font-sans">
            Your Verdict
          </label>
          <span
            className={`text-[11px] font-mono ${
              shortVerdict.length > 250 ? 'text-cinema-red font-bold' : 'text-muted/60'
            }`}
          >
            {shortVerdict.length}/280
          </span>
        </div>
        <textarea
          value={shortVerdict}
          onChange={(e) => setShortVerdict(e.target.value.slice(0, 280))}
          placeholder="What stayed with you after watching? Drop your take..."
          rows={3}
          className="w-full bg-surface border border-border focus:border-cinema-red rounded-xl p-3 text-xs text-bone placeholder:text-muted/40 outline-none transition-all resize-none leading-relaxed"
        />
      </div>

      {/* Field 4: Metadata Row (Date & Visibility) */}
      <div className="grid grid-cols-2 gap-3 pt-1">
        <div>
          <label className="block text-[10px] font-bold text-muted uppercase tracking-wider mb-1.5">
            Watched Date
          </label>
          <div
            onClick={() => {
              try {
                dateInputRef.current?.showPicker();
              } catch {
                dateInputRef.current?.focus();
              }
            }}
            className="recd-date-field"
          >
            <Calendar size={13} className="recd-date-icon" />
            <input
              ref={dateInputRef}
              type="date"
              value={watchedDate}
              max={new Date().toISOString().split('T')[0]}
              onChange={(e) => setWatchedDate(e.target.value)}
              className="recd-date-input"
            />
          </div>
        </div>

        <div>
          <label className="block text-[10px] font-bold text-muted uppercase tracking-wider mb-1.5">
            Visibility
          </label>
          <div className="flex bg-surface rounded-xl border border-border p-1 h-9 items-center">
            <button
              type="button"
              onClick={() => setVisibility('public')}
              className={`flex-1 py-1 text-[11px] font-bold rounded-lg flex items-center justify-center gap-1.5 transition-colors ${
                visibility === 'public'
                  ? 'bg-elevated text-bone shadow-sm border border-border-strong'
                  : 'text-muted hover:text-bone'
              }`}
            >
              <Globe size={11} /> Public
            </button>
            <button
              type="button"
              onClick={() => setVisibility('private')}
              className={`flex-1 py-1 text-[11px] font-bold rounded-lg flex items-center justify-center gap-1.5 transition-colors ${
                visibility === 'private'
                  ? 'bg-elevated text-bone shadow-sm border border-border-strong'
                  : 'text-muted hover:text-bone'
              }`}
            >
              <Lock size={11} /> Private
            </button>
          </div>
        </div>
      </div>

      {/* Error alert if any */}
      {error && (
        <div className="p-3 rounded-xl bg-cinema-red/10 border border-cinema-red/30 text-xs text-bone animate-in">
          {error}
        </div>
      )}

      {/* Primary Submit CTA */}
      <div className="pt-2">
        <button
          type="submit"
          disabled={submitting || rating === 0}
          className="w-full py-3.5 px-5 btn-primary btn-press text-xs font-black uppercase tracking-widest flex items-center justify-center gap-2.5 disabled:opacity-50 shadow-lg shadow-cinema-red/25"
        >
          {submitting ? (
            <>
              <div className="w-4 h-4 border-2 border-bone/30 border-t-bone rounded-full animate-spin" />
              <span>Stamping Verdict...</span>
            </>
          ) : (
            <>
              <Sparkles size={15} />
              <span>{existingEntry ? 'Update Verdict' : 'Stamp to Journal'}</span>
            </>
          )}
        </button>
      </div>
    </form>
  );
};
