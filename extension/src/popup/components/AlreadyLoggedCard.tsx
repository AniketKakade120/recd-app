import React from 'react';
import { Title, JournalEntry } from '../../lib/types';
import { APP_BASE_URL } from '../../lib/config';
import { Bookmark, Send, ExternalLink, Calendar, Star, Sparkles } from 'lucide-react';

interface AlreadyLoggedCardProps {
  title: Title;
  entry: JournalEntry;
  onEdit: () => void;
  onRecommend: () => void;
  onBack: () => void;
}

export const AlreadyLoggedCard: React.FC<AlreadyLoggedCardProps> = ({
  title,
  entry,
  onEdit,
  onRecommend,
  onBack,
}) => {
  const openWebJournal = () => {
    chrome.tabs.create({ url: `${APP_BASE_URL}/journal` });
  };

  return (
    <div className="flex-1 flex flex-col justify-between p-4 min-h-[460px] animate-in fade-in duration-300">
      <div className="space-y-3">
        {/* Top Header Tag */}
        <div className="flex items-center justify-between">
          <span className="text-[10px] font-black tracking-widest uppercase text-cinema-red">
            Verdict on File
          </span>
          <span className="inline-flex items-center gap-1 text-[10px] font-bold text-bone/80 px-2 py-0.5 rounded-full bg-surface border border-border">
            <Sparkles size={11} className="text-cinema-red" />
            <span>Logged</span>
          </span>
        </div>

        {/* Small Media Card on Top */}
        <div className="flex items-center gap-3 p-2 rounded-xl card-cinematic border border-border shadow-md">
          {title.posterUrl ? (
            <img src={title.posterUrl} alt="" className="poster-thumb" />
          ) : (
            <div className="poster-thumb flex items-center justify-center text-[8px] font-bold text-muted bg-surface">
              REC
            </div>
          )}
          <div className="flex-1 min-w-0">
            <span className="text-[9px] font-black uppercase tracking-wider text-cinema-red block mb-0.5">
              In Your Journal
            </span>
            <h2 className="font-editorial text-xs font-bold text-bone truncate leading-tight">
              {title.title}
            </h2>
            <p className="text-[10px] text-muted font-medium mt-0.5">
              {title.releaseYear} · {title.format || (title.type === 'series' ? 'Series' : 'Movie')}
            </p>
          </div>
        </div>

        {/* Existing Log Details Card */}
        <div className="p-3.5 rounded-2xl bg-surface border border-border space-y-2.5">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-1.5">
              <Star size={16} className="fill-cinema-red text-cinema-red" />
              <span className="text-base font-bold text-bone">
                {entry.rating ? `${entry.rating} / 5` : 'Logged'}
              </span>
            </div>

            {entry.stamp && (
              <span className="stamp-chip active">
                {entry.stamp}
              </span>
            )}
          </div>

          {entry.shortVerdict && (
            <p className="text-xs text-bone/80 italic bg-ink/60 p-2.5 rounded-xl border border-border/40 leading-snug">
              &ldquo;{entry.shortVerdict}&rdquo;
            </p>
          )}

          {entry.watchedDate && (
            <div className="flex items-center gap-1.5 text-[11px] text-muted">
              <Calendar size={12} />
              <span>Watched on {entry.watchedDate}</span>
            </div>
          )}
        </div>
      </div>

      {/* Action Buttons: Well spaced out with gap-3.5 */}
      <div className="flex flex-col gap-3.5 my-auto py-3">
        <button
          onClick={onEdit}
          className="w-full py-3.5 px-4 btn-primary btn-press text-xs font-black uppercase tracking-wider flex items-center justify-center gap-2.5 shadow-lg"
        >
          <Bookmark size={15} />
          <span>Edit Journal Entry</span>
        </button>

        <button
          onClick={onRecommend}
          className="w-full py-3.5 px-4 btn-secondary btn-press text-xs font-bold uppercase tracking-wider flex items-center justify-center gap-2.5 shadow-sm"
        >
          <Send size={14} className="text-muted" />
          <span>Recommend this to Crew</span>
        </button>

        <button
          onClick={openWebJournal}
          className="w-full py-2 text-xs text-muted hover:text-bone transition-colors flex items-center justify-center gap-1.5"
        >
          <span>View on Rec&apos;d Club</span>
          <ExternalLink size={11} />
        </button>
      </div>
    </div>
  );
};
