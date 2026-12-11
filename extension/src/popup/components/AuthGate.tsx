import React, { useState } from 'react';
import { APP_BASE_URL } from '../../lib/config';
import { Sparkles, ArrowRight, AlertCircle, RefreshCw, Copy, Check, Globe } from 'lucide-react';

interface AuthGateProps {
  onLogin: () => Promise<void>;
  onSyncWeb?: () => Promise<boolean>;
}

export const AuthGate: React.FC<AuthGateProps> = ({ onLogin, onSyncWeb }) => {
  const [connecting, setConnecting] = useState(false);
  const [syncing, setSyncing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  const redirectUrl = typeof chrome !== 'undefined' && chrome.identity?.getRedirectURL 
    ? chrome.identity.getRedirectURL() 
    : '';

  const handleConnect = async () => {
    setConnecting(true);
    setError(null);
    try {
      await onLogin();
    } catch (err: any) {
      console.error('Login error:', err);
      setError(err?.message || 'Could not connect. Please try again.');
    } finally {
      setConnecting(false);
    }
  };

  const handleSyncWeb = async () => {
    if (!onSyncWeb) return;
    setSyncing(true);
    setError(null);
    try {
      const success = await onSyncWeb();
      if (!success) {
        setError('No active Rec\'d Club session detected. Click "Open Rec\'d Club" to make sure you are logged in, then click Sync again.');
      }
    } catch (err: any) {
      setError(err?.message || 'Failed to sync session from web tab.');
    } finally {
      setSyncing(false);
    }
  };

  const copyRedirectUrl = () => {
    if (!redirectUrl) return;
    navigator.clipboard.writeText(redirectUrl);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const openWebLogin = () => {
    chrome.tabs.create({ url: `${APP_BASE_URL}/home` });
  };

  const openAbout = () => {
    chrome.tabs.create({ url: `${APP_BASE_URL}` });
  };

  return (
    <div className="flex flex-col items-center justify-between min-h-[480px] p-6 text-center animate-in fade-in duration-300">
      {/* Top Emblem */}
      <div className="pt-4 flex flex-col items-center">
        <div className="relative w-16 h-16 rounded-full bg-surface border border-cinema-red/40 flex items-center justify-center mb-5 glow-red">
          <span className="font-editorial text-3xl font-bold text-bone">
            R<span className="text-cinema-red">&apos;</span>
          </span>
          <div className="absolute -inset-1 rounded-full border border-cinema-red/20 animate-pulse pointer-events-none" />
        </div>

        <h1 className="font-editorial text-2xl font-bold text-bone mb-2 leading-tight">
          Your movie diary,<br />wherever you watch.
        </h1>
        <p className="text-xs text-muted leading-relaxed max-w-[270px]">
          Log what you watched or send a pick to your crew, right from the page you&apos;re on.
        </p>
      </div>

      {/* Error alert with Supabase hint & copy button */}
      {error && (
        <div className="w-full flex flex-col gap-2 p-3 my-2 rounded-xl bg-cinema-red/10 border border-cinema-red/30 text-left text-xs text-bone animate-in fade-in">
          <div className="flex items-start gap-2">
            <AlertCircle size={15} className="text-cinema-red shrink-0 mt-0.5" />
            <span className="leading-snug">{error}</span>
          </div>

          {error.includes('No active Rec\'d Club session') && (
            <button
              onClick={openWebLogin}
              className="mt-1 py-1.5 px-3 bg-white/10 hover:bg-white/20 rounded-lg text-xs font-medium text-bone transition-colors flex items-center justify-center gap-1.5 self-start"
            >
              <Globe size={12} />
              <span>Open recdclub.in tab</span>
            </button>
          )}

          {redirectUrl && (
            <div className="mt-1 pt-2 border-t border-cinema-red/20 text-[11px] text-muted flex flex-col gap-1.5">
              <span>Whitelisted Redirect URI in Supabase:</span>
              <div className="flex items-center gap-1.5 bg-black/40 p-1.5 rounded border border-white/10 font-mono text-[10px] select-all break-all">
                <span className="flex-1 truncate">{redirectUrl}</span>
                <button
                  onClick={copyRedirectUrl}
                  className="p-1 hover:text-bone text-muted transition-colors shrink-0"
                  title="Copy Redirect URI"
                >
                  {copied ? <Check size={12} className="text-green-400" /> : <Copy size={12} />}
                </button>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Action bottom */}
      <div className="w-full pb-2 flex flex-col gap-3">
        <button
          onClick={handleConnect}
          disabled={connecting || syncing}
          className="w-full py-3.5 px-4 btn-primary btn-press text-xs font-black uppercase tracking-wider flex items-center justify-center gap-2.5 disabled:opacity-50 shadow-lg"
        >
          {connecting ? (
            <>
              <div className="w-3.5 h-3.5 border-2 border-bone/30 border-t-bone rounded-full animate-spin" />
              <span>Connecting Google...</span>
            </>
          ) : (
            <>
              <Sparkles size={14} />
              <span>Connect with Google</span>
            </>
          )}
        </button>

        {onSyncWeb && (
          <button
            onClick={handleSyncWeb}
            disabled={connecting || syncing}
            className="w-full py-3.5 px-4 btn-secondary btn-press text-xs font-bold uppercase tracking-wider flex items-center justify-center gap-2.5 disabled:opacity-50 shadow-sm"
          >
            {syncing ? (
              <>
                <RefreshCw size={14} className="animate-spin text-muted" />
                <span>Checking open tabs...</span>
              </>
            ) : (
              <>
                <Globe size={14} className="text-muted" />
                <span>Sync with Rec&apos;d Club Tab</span>
              </>
            )}
          </button>
        )}

        <div className="flex items-center justify-between pt-1 px-1 text-[11px]">
          <button
            onClick={openWebLogin}
            className="text-muted hover:text-bone transition-colors underline underline-offset-2"
          >
            Log in on Web
          </button>
          <button
            onClick={openAbout}
            className="flex items-center gap-1 text-muted hover:text-bone transition-colors group"
          >
            <span>What is Rec&apos;d Club?</span>
            <ArrowRight size={10} className="group-hover:translate-x-0.5 transition-transform" />
          </button>
        </div>
      </div>
    </div>
  );
};
