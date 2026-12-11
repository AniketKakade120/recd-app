import React from 'react';
import { Title } from '../../lib/types';
import { APP_BASE_URL } from '../../lib/config';
import { Check, Send, ExternalLink, Bookmark } from 'lucide-react';

interface SuccessStateProps {
  type: 'log' | 'recommend' | 'verdict';
  title: Title;
  onRecommendMore?: () => void;
  onDone: () => void;
}

export const SuccessState: React.FC<SuccessStateProps> = ({
  type,
  title,
  onRecommendMore,
  onDone,
}) => {
  const openWeb = (path: string) => {
    chrome.tabs.create({ url: `${APP_BASE_URL}${path}` });
  };

  return (
    <div className="flex flex-col items-center justify-between min-h-[460px] p-6 text-center animate-in zoom-in-95 duration-300">
      <div className="pt-8 flex flex-col items-center">
        {/* Animated Stamp Emblem */}
        <div className="relative w-16 h-16 rounded-full bg-cinema-red/15 border border-cinema-red/40 flex items-center justify-center mb-5 glow-red">
          <Check size={28} className="text-cinema-red stroke-[2.5]" />
          <div className="absolute -inset-1 rounded-full border border-cinema-red/30 animate-ping pointer-events-none" />
        </div>

        {type === 'log' && (
          <>
            <h2 className="font-editorial text-2xl font-bold text-bone mb-2">
              Another watch,<br />another verdict.
            </h2>
            <p className="text-xs text-muted max-w-[260px] leading-relaxed">
              <span className="text-bone font-semibold">{title.title}</span> has been stamped into your personal Verdict Journal.
            </p>
          </>
        )}

        {type === 'recommend' && (
          <>
            <h2 className="font-editorial text-2xl font-bold text-bone mb-2">
              Your pick is on its way.
            </h2>
            <p className="text-xs text-muted max-w-[260px] leading-relaxed">
              Now let&apos;s see how it lands. Your taste reputation is on the line.
            </p>
          </>
        )}

        {type === 'verdict' && (
          <>
            <h2 className="font-editorial text-2xl font-bold text-bone mb-2">
              Verdict Submitted.
            </h2>
            <p className="text-xs text-muted max-w-[260px] leading-relaxed">
              Your verdict has been delivered and crew taste scores updated.
            </p>
          </>
        )}
      </div>

      {/* Action Links */}
      <div className="w-full flex flex-col gap-3 pb-2">
        {type === 'log' && onRecommendMore && (
          <button
            onClick={onRecommendMore}
            className="w-full py-3.5 px-4 btn-primary btn-press text-xs font-black uppercase tracking-wider flex items-center justify-center gap-2.5 shadow-lg"
          >
            <Send size={14} />
            <span>Recommend to Crew</span>
          </button>
        )}

        <button
          onClick={() => openWeb(type === 'log' ? '/journal' : '/home')}
          className="w-full py-3.5 px-4 btn-secondary btn-press text-xs font-bold uppercase tracking-wider flex items-center justify-center gap-2.5 shadow-sm"
        >
          <ExternalLink size={14} className="text-muted" />
          <span>View on Rec&apos;d Club</span>
        </button>

        <button
          onClick={onDone}
          className="w-full py-2 text-xs font-semibold text-muted hover:text-bone transition-colors"
        >
          Done
        </button>
      </div>
    </div>
  );
};
