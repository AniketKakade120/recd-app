import React, { useState } from 'react';
import { Title, PendingRecommendation, RecAccuracy, StampType } from '../../lib/types';
import { ArrowLeft, Check, MessageSquareQuote, Sparkles } from 'lucide-react';

interface PendingVerdictCardProps {
  title: Title;
  recommendations: PendingRecommendation[];
  onBack: () => void;
  onSubmit: (verdict: {
    recommendationId: string;
    contentRating: number;
    recommendationResult: RecAccuracy;
    stamp?: StampType;
    comment?: string;
    addToJournal?: boolean;
  }) => Promise<void>;
}

const ACCURACY_OPTIONS: RecAccuracy[] = ['Nailed it', 'Pretty close', 'Not for me'];

export const PendingVerdictCard: React.FC<PendingVerdictCardProps> = ({
  title,
  recommendations,
  onBack,
  onSubmit,
}) => {
  const [selectedRecIndex, setSelectedRecIndex] = useState(0);
  const [contentRating, setContentRating] = useState(0);
  const [accuracy, setAccuracy] = useState<RecAccuracy | null>(null);
  const [stamp, setStamp] = useState<StampType | null>(null);
  const [comment, setComment] = useState('');
  const [addToJournal, setAddToJournal] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const activeRec = recommendations[selectedRecIndex];

  // Stamps based on accuracy
  const getStampsForAccuracy = (): StampType[] => {
    if (accuracy === 'Nailed it') {
      return ['Certified Good Call', 'Worth It', 'Good Call', 'Crew Pick'];
    }
    if (accuracy === 'Pretty close') {
      return ['Risky But Worth It', 'Mixed Response', 'Not For Everyone'];
    }
    return ['Missed The Mark', 'Not For Everyone'];
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeRec) return;

    if (contentRating === 0) {
      setError('Please rate the movie/show (1-5 stars).');
      return;
    }

    if (!accuracy) {
      setError('Please specify how well they read your taste.');
      return;
    }

    setSubmitting(true);
    setError(null);
    try {
      await onSubmit({
        recommendationId: activeRec.id,
        contentRating,
        recommendationResult: accuracy,
        stamp: stamp || undefined,
        comment: comment.trim() || undefined,
        addToJournal,
      });
    } catch (err: any) {
      console.error('Verdict error:', err);
      setError(err?.message || 'Failed to submit verdict.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="p-4 space-y-4 animate-in">
      {/* Header */}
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
          Give Verdict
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
            Pending Verdict
          </span>
          <h3 className="font-editorial text-sm font-bold text-bone truncate leading-tight">
            {title.title}
          </h3>
          <p className="text-xs text-muted font-medium mt-1">
            {title.releaseYear} · {title.format || (title.type === 'series' ? 'Series' : 'Movie')}
          </p>
        </div>
      </div>

      {/* Multiple pending selector if more than 1 */}
      {recommendations.length > 1 && (
        <div className="flex gap-1.5 p-1 rounded-xl bg-surface border border-border">
          {recommendations.map((rec, idx) => (
            <button
              key={rec.id}
              type="button"
              onClick={() => setSelectedRecIndex(idx)}
              className={`flex-1 py-1 text-xs font-bold rounded-lg transition-all ${
                selectedRecIndex === idx
                  ? 'bg-elevated text-bone shadow-sm border border-border-strong'
                  : 'text-muted hover:text-bone'
              }`}
            >
              {rec.recommender.displayName}
            </button>
          ))}
        </div>
      )}

      {/* Social Context Callout */}
      {activeRec && (
        <div className="p-2.5 rounded-xl card-cinematic space-y-1.5 border border-border">
          <div className="flex items-center gap-2">
            <div className="w-5 h-5 rounded-full bg-warm-grey flex items-center justify-center text-[10px] font-bold text-bone shrink-0 overflow-hidden border border-border">
              {activeRec.recommender.avatarUrl ? (
                <img src={activeRec.recommender.avatarUrl} alt="" className="w-full h-full object-cover" />
              ) : (
                activeRec.recommender.displayName.charAt(0).toUpperCase()
              )}
            </div>
            <div className="min-w-0 flex-1">
              <span className="font-bold text-xs text-bone">{activeRec.recommender.displayName}</span>
              <span className="text-[10px] text-muted ml-1.5">
                ({activeRec.confidenceScore}% confidence)
              </span>
            </div>
          </div>

          {activeRec.reason && (
            <p className="text-xs text-bone/90 italic bg-ink/70 p-2 rounded-lg border border-border/40 leading-snug">
              &ldquo;{activeRec.reason}&rdquo;
            </p>
          )}
        </div>
      )}

      {/* Step 1: Content Rating (Clean SVG Stars) */}
      <div className="text-center py-1.5 px-3 rounded-xl bg-surface/60 border border-border">
        <label className="block text-[9px] font-bold text-muted uppercase tracking-widest mb-1 font-sans">
          How did it land for you?
        </label>
        <div className="flex justify-center items-center gap-1.5 select-none py-0.5">
          {[1, 2, 3, 4, 5].map((star) => (
            <button
              key={star}
              type="button"
              onClick={() => setContentRating(star)}
              className="star-btn p-0.5"
            >
              <svg width="28" height="28" viewBox="0 0 24 24" fill="none">
                <path
                  d="M12 2L15.09 8.26L22 9.27L17 14.14L18.18 21.02L12 17.77L5.82 21.02L7 14.14L2 9.27L8.91 8.26L12 2Z"
                  fill={star <= contentRating ? '#EA3333' : '#1F1E20'}
                  stroke={star <= contentRating ? '#EA3333' : '#353438'}
                  strokeWidth="1.2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </button>
          ))}
        </div>
        <div className="mt-1">
          <span className="font-editorial text-xs font-bold text-cinema-red tracking-wider">
            {contentRating > 0 ? `★ ${contentRating} / 5 Stars` : '★ Tap to rate'}
          </span>
        </div>
      </div>

      {/* Step 2: Rec Accuracy */}
      <div>
        <label className="block text-[10px] font-bold text-muted uppercase tracking-widest mb-1.5 font-sans">
          Did they read your taste?
        </label>
        <div className="grid grid-cols-3 gap-1.5">
          {ACCURACY_OPTIONS.map((opt) => (
            <button
              key={opt}
              type="button"
              onClick={() => {
                setAccuracy(opt);
                setStamp(null);
              }}
              className={`py-2 px-1 text-[11px] font-bold rounded-xl border transition-all btn-press ${
                accuracy === opt
                  ? 'bg-cinema-red/15 border-cinema-red text-bone shadow-sm'
                  : 'bg-surface border-border text-muted hover:text-bone hover:border-border-strong'
              }`}
            >
              {opt}
            </button>
          ))}
        </div>
      </div>

      {/* Step 3: Optional Stamp based on accuracy */}
      {accuracy && (
        <div className="animate-in">
          <label className="block text-[10px] font-bold text-muted uppercase tracking-widest mb-1.5 font-sans">
            Attach a stamp <span className="text-muted/60 lowercase italic">(optional)</span>
          </label>
          <div className="flex flex-wrap gap-1.5">
            {getStampsForAccuracy().map((s) => {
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
      )}

      {/* Step 4: Comment to Recommender */}
      <div>
        <label className="block text-[10px] font-bold text-muted uppercase tracking-widest mb-1 font-sans">
          Message to {activeRec?.recommender.displayName}
        </label>
        <textarea
          value={comment}
          onChange={(e) => setComment(e.target.value.slice(0, 200))}
          placeholder="Tell them what you thought of their recommendation..."
          rows={2}
          className="w-full bg-surface border border-border focus:border-cinema-red rounded-xl p-2.5 text-xs text-bone placeholder:text-muted/40 outline-none transition-all resize-none leading-relaxed"
        />
      </div>

      {/* Add to Journal Checkbox */}
      <label className="flex items-center gap-2 text-xs text-muted cursor-pointer select-none">
        <input
          type="checkbox"
          checked={addToJournal}
          onChange={(e) => setAddToJournal(e.target.checked)}
          className="accent-cinema-red rounded cursor-pointer"
        />
        <span className="font-medium">Also record in my Verdict Journal</span>
      </label>

      {/* Error alert */}
      {error && (
        <div className="p-2.5 rounded-xl bg-cinema-red/10 border border-cinema-red/30 text-xs text-bone animate-in">
          {error}
        </div>
      )}

      {/* Primary Submit CTA */}
      <div className="pt-1">
        <button
          type="submit"
          disabled={submitting || contentRating === 0 || !accuracy}
          className="w-full py-2.5 px-4 btn-primary btn-press text-xs font-black uppercase tracking-wider flex items-center justify-center gap-2 disabled:opacity-50 shadow-md"
        >
          {submitting ? (
            <>
              <div className="w-3.5 h-3.5 border-2 border-bone/30 border-t-bone rounded-full animate-spin" />
              <span>Submitting Verdict...</span>
            </>
          ) : (
            <>
              <Check size={14} />
              <span>Submit Verdict to Crew</span>
            </>
          )}
        </button>
      </div>
    </form>
  );
};
