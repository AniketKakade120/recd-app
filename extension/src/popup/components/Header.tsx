import React, { useState } from 'react';
import { UserProfile } from '../../lib/types';
import { APP_BASE_URL } from '../../lib/config';
import { LogOut, ExternalLink, RefreshCw, ChevronDown } from 'lucide-react';

interface HeaderProps {
  user: UserProfile | null;
  onLogout: () => void;
  onRefreshDetection?: () => void;
  isDetecting?: boolean;
}

export const Header: React.FC<HeaderProps> = ({
  user,
  onLogout,
  onRefreshDetection,
  isDetecting,
}) => {
  const [menuOpen, setMenuOpen] = useState(false);

  const openWeb = (path = '') => {
    chrome.tabs.create({ url: `${APP_BASE_URL}${path}` });
  };

  return (
    <header className="relative flex items-center justify-between px-4 py-3 border-b border-border bg-ink/90 backdrop-blur z-30 select-none">
      {/* Brand Logo */}
      <div 
        onClick={() => openWeb('/home')}
        className="flex items-center gap-2 cursor-pointer group select-none"
        title="Open Rec'd Club"
      >
        <img 
          src="icons/icon-32.png" 
          alt="Rec'd Club" 
          className="w-5 h-5 rounded-md shadow-sm group-hover:scale-105 transition-transform" 
        />
        <span className="font-editorial text-lg font-bold tracking-tight text-bone leading-none flex items-center gap-[0.2em] group-hover:text-white transition-colors">
          <span>Rec<span className="text-cinema-red">&apos;</span>d</span>
          <span>Club</span>
        </span>
      </div>

      {/* Right controls */}
      <div className="flex items-center gap-2">
        {onRefreshDetection && (
          <button
            onClick={onRefreshDetection}
            disabled={isDetecting}
            title="Recheck active tab"
            className={`p-1.5 rounded-full text-muted hover:text-bone hover:bg-white/5 transition-all btn-press ${
              isDetecting ? 'animate-spin text-cinema-red' : ''
            }`}
          >
            <RefreshCw size={13} />
          </button>
        )}

        {user ? (
          <div className="relative">
            <button
              onClick={() => setMenuOpen(!menuOpen)}
              className="flex items-center gap-1.5 pl-2 pr-1.5 py-1 rounded-full bg-surface hover:bg-surface-hover border border-border transition-all btn-press shadow-sm"
            >
              <div className="w-5 h-5 rounded-full overflow-hidden bg-warm-grey flex items-center justify-center text-[10px] font-bold text-bone shrink-0">
                {user.avatarUrl ? (
                  <img src={user.avatarUrl} alt="" className="w-full h-full object-cover" />
                ) : (
                  user.displayName.charAt(0).toUpperCase()
                )}
              </div>
              <span className="text-xs font-semibold text-bone max-w-[80px] truncate">
                {user.displayName.split(' ')[0]}
              </span>
              <span className="text-[9px] font-black px-1.5 py-0.5 rounded-full bg-cinema-red/15 text-cinema-red border border-cinema-red/30 tracking-wider">
                {user.tasteScore || 50}
              </span>
              <ChevronDown size={11} className="text-muted" />
            </button>

            {menuOpen && (
              <>
                <div 
                  className="fixed inset-0 z-40" 
                  onClick={() => setMenuOpen(false)} 
                />
                <div className="absolute right-0 mt-2 w-48 rounded-xl bg-elevated border border-border shadow-2xl p-2 z-50 animate-in fade-in zoom-in-95">
                  <div className="px-3 py-2 border-b border-border/50 mb-1">
                    <p className="text-xs font-bold text-bone truncate">{user.displayName}</p>
                    <p className="text-[11px] text-muted truncate">@{user.username}</p>
                  </div>

                  <button
                    onClick={() => {
                      setMenuOpen(false);
                      openWeb('/home');
                    }}
                    className="w-full flex items-center gap-2 px-3 py-2 text-xs text-bone hover:bg-surface rounded-lg transition-colors text-left"
                  >
                    <ExternalLink size={13} className="text-muted" />
                    Open Rec'd Club
                  </button>

                  <button
                    onClick={() => {
                      setMenuOpen(false);
                      openWeb('/journal');
                    }}
                    className="w-full flex items-center gap-2 px-3 py-2 text-xs text-bone hover:bg-surface rounded-lg transition-colors text-left"
                  >
                    <ExternalLink size={13} className="text-muted" />
                    Verdict Journal
                  </button>

                  <div className="my-1 border-t border-border/50" />

                  <button
                    onClick={() => {
                      setMenuOpen(false);
                      onLogout();
                    }}
                    className="w-full flex items-center gap-2 px-3 py-2 text-xs text-cinema-red hover:bg-cinema-red/10 rounded-lg transition-colors text-left"
                  >
                    <LogOut size={13} />
                    Sign out
                  </button>
                </div>
              </>
            )}
          </div>
        ) : (
          <span className="text-[11px] text-muted font-medium">Not connected</span>
        )}
      </div>
    </header>
  );
};
