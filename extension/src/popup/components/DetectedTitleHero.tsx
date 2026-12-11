import React from 'react';
import { Title, TitleContext } from '../../lib/types';
import { Bookmark, Send, Star, Search, MessageSquareQuote } from 'lucide-react';

interface DetectedTitleHeroProps {
  title: Title;
  context: TitleContext | null;
  provider?: string;
  onLog: () => void;
  onRecommend: () => void;
  onGiveVerdict?: () => void;
  onEditJournal?: () => void;
  onManualSearch: () => void;
}

export const DetectedTitleHero: React.FC<DetectedTitleHeroProps> = ({
  title,
  context,
  provider,
  onLog,
  onRecommend,
  onGiveVerdict,
  onEditJournal,
  onManualSearch,
}) => {
  const hasPendingRec = context?.hasPendingRecommendation && (context.pendingRecommendations.length > 0);
  const isAlreadyLogged = context?.alreadyLogged;

  return (
    <div className="flex-1 flex flex-col justify-between p-4 min-h-[460px] animate-in fade-in duration-300">
      {/* Top Section: Found Banner & Small Media Card on Top */}
      <div className="space-y-3">
        {/* Top Eyebrow Tag */}
        <div className="flex items-center justify-between">
          <span className="text-[10px] font-black tracking-widest uppercase text-cinema-red">
            Rec&apos;d Club found your watch
          </span>
          {provider && (
            <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-surface border border-border text-muted">
              {provider}
            </span>
          )}
        </div>

        {/* Small Media Card on Top */}
        <div className="card-cinematic p-3 rounded-2xl flex items-center gap-3.5 border border-border shadow-lg">
          {/* Small Constrained Poster */}
          {title.posterUrl ? (
            <img 
              src={title.posterUrl} 
              alt={title.title} 
              className="poster-hero" 
            />
          ) : (
            <div className={`poster-hero poster-grad-${(title.posterGradient || 1) % 5 + 1} flex items-center justify-center p-2 text-center text-[10px] font-bold text-bone/60`}>
              {title.title}
            </div>
          )}

          {/* Metadata Details */}
          <div className="flex-1 min-w-0">
            <h2 className="font-editorial text-base font-bold text-bone leading-tight mb-1 truncate">
              {title.title}
            </h2>
            <p className="text-xs text-muted mb-1.5">
              {title.releaseYear} · {title.format || (title.type === 'series' ? 'Series' : 'Movie')}
            </p>
            {title.genres && title.genres.length > 0 && (
              <p className="text-[11px] text-muted/70 truncate mb-1.5">
                {title.genres.slice(0, 3).join(', ')}
              </p>
            )}

            {title.externalRating ? (
              <div className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full bg-surface border border-border">
                <Star size={11} className="fill-cinema-red text-cinema-red" />
                <span className="text-xs font-bold text-bone">
                  {title.externalRating.toFixed(1)}
                </span>
                <span className="text-[9px] font-bold text-muted">TMDB</span>
              </div>
            ) : null}
          </div>
        </div>

        {/* Notification Banner if pending rec */}
        {hasPendingRec && (
          <div className="p-3 rounded-xl bg-cinema-red/10 border border-cinema-red/30 flex items-start gap-2.5 animate-in">
            <MessageSquareQuote size={16} className="text-cinema-red shrink-0 mt-0.5" />
            <div className="text-left flex-1 min-w-0">
              <p className="text-xs font-bold text-bone">A familiar pick</p>
              <p className="text-[11px] text-muted truncate">
                {context?.pendingRecommendations[0]?.recommender?.displayName || 'Someone'} recommended this to you.
              </p>
            </div>
          </div>
        )}

        {/* Notification Banner if already logged */}
        {isAlreadyLogged && !hasPendingRec && (
          <div className="p-3 rounded-xl bg-surface border border-border flex items-center justify-between animate-in">
            <div className="flex items-center gap-2">
              <div className="w-2 h-2 rounded-full bg-cinema-red animate-ping" />
              <span className="text-xs font-semibold text-bone">Already in your Journal</span>
            </div>
            {context?.journalEntry?.rating && (
              <span className="text-xs font-bold text-cinema-red">
                {context.journalEntry.rating} / 5 ★
              </span>
            )}
          </div>
        )}
      </div>

      {/* Middle Section: Well-spaced, Prominent Action Buttons */}
      <div className="flex flex-col gap-3.5 my-auto py-4">
        {hasPendingRec ? (
          <button
            onClick={onGiveVerdict}
            className="w-full py-3.5 px-4 btn-primary btn-press text-xs font-black uppercase tracking-wider flex items-center justify-center gap-2.5 shadow-lg"
          >
            <MessageSquareQuote size={16} />
            <span>Give Verdict</span>
          </button>
        ) : isAlreadyLogged ? (
          <button
            onClick={onEditJournal}
            className="w-full py-3.5 px-4 btn-primary btn-press text-xs font-black uppercase tracking-wider flex items-center justify-center gap-2.5 shadow-lg"
          >
            <Bookmark size={16} />
            <span>View / Edit Entry</span>
          </button>
        ) : (
          <button
            onClick={onLog}
            className="w-full py-3.5 px-4 btn-primary btn-press text-xs font-black uppercase tracking-wider flex items-center justify-center gap-2.5 shadow-lg"
          >
            <Bookmark size={16} />
            <span>Log this Watch</span>
          </button>
        )}

        <button
          onClick={onRecommend}
          className="w-full py-3.5 px-4 btn-secondary btn-press text-xs font-bold uppercase tracking-wider flex items-center justify-center gap-2.5 shadow-sm"
        >
          <Send size={15} className="text-muted" />
          <span>Recommend this</span>
        </button>
      </div>

      {/* Bottom Section: Spaced & Centered Secondary Search */}
      <div className="pt-3 pb-1 text-center border-t border-border/40">
        <button
          onClick={onManualSearch}
          className="inline-flex items-center gap-1.5 text-xs text-muted hover:text-bone transition-colors py-1 px-3 rounded-full hover:bg-white/5"
        >
          <Search size={12} />
          <span>Not the right title? Search manually</span>
        </button>
      </div>
    </div>
  );
};
