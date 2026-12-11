import React, { useState, useEffect, useCallback } from 'react';
import {
  UserProfile,
  CrewMember,
  Group,
  Title,
  TitleContext,
  PopupScreen,
  DetectionResult,
} from '../lib/types';
import { api } from '../lib/api';
import { cleanMediaTitle } from '../lib/titleSanitizer';
import { loginWithGoogle, logout as authLogout, getValidAccessToken, syncSessionFromWebTab } from '../lib/auth';
import { getCachedProfile, setCachedProfile } from '../lib/storage';
import { Header } from './components/Header';
import { AuthGate } from './components/AuthGate';
import { DetectedTitleHero } from './components/DetectedTitleHero';
import { CandidatePicker } from './components/CandidatePicker';
import { ManualSearch } from './components/ManualSearch';
import { QuickLogForm } from './components/QuickLogForm';
import { QuickRecommendForm } from './components/QuickRecommendForm';
import { PendingVerdictCard } from './components/PendingVerdictCard';
import { AlreadyLoggedCard } from './components/AlreadyLoggedCard';
import { SuccessState } from './components/SuccessState';
import { Loader2, AlertCircle } from 'lucide-react';

export const App: React.FC = () => {
  const [screen, setScreen] = useState<PopupScreen>('detecting');
  const [user, setUser] = useState<UserProfile | null>(null);
  const [crew, setCrew] = useState<CrewMember[]>([]);
  const [groups, setGroups] = useState<Group[]>([]);
  
  const [detectedTitle, setDetectedTitle] = useState<Title | null>(null);
  const [candidates, setCandidates] = useState<Title[]>([]);
  const [titleContext, setTitleContext] = useState<TitleContext | null>(null);
  const [provider, setProvider] = useState<string | undefined>();
  const [rawDetectedTitle, setRawDetectedTitle] = useState<string>('');

  const [isDetecting, setIsDetecting] = useState(false);
  const [errorNotice, setErrorNotice] = useState<string | null>(null);
  const [successType, setSuccessType] = useState<'log' | 'recommend' | 'verdict'>('log');

  // Load user profile & session
  const loadUser = useCallback(async () => {
    const token = await getValidAccessToken();
    if (!token) {
      setUser(null);
      setScreen('auth_gate');
      return null;
    }

    try {
      const cached = await getCachedProfile();
      if (cached) setUser(cached);

      const me = await api.getMe();
      setUser(me.profile);
      setCrew(me.crew || []);
      setGroups(me.groups || []);
      await setCachedProfile(me.profile);
      return me.profile;
    } catch (err: any) {
      console.warn('Failed to fetch user:', err);
      if (err.message === 'UNAUTHORIZED') {
        await authLogout();
        setUser(null);
        setScreen('auth_gate');
      }
      return null;
    }
  }, []);

  // Fetch title context (Journal check & pending recs)
  const fetchTitleContext = useCallback(async (title: Title) => {
    if (!title.tmdbId) return null;
    try {
      const ctx = await api.getTitleContext(
        title.tmdbId,
        title.type === 'series' ? 'tv' : 'movie'
      );
      setTitleContext(ctx);
      return ctx;
    } catch (e) {
      console.warn('Error fetching title context:', e);
      return null;
    }
  }, []);

  // Detect active page title
  const detectActivePage = useCallback(async () => {
    setIsDetecting(true);
    setErrorNotice(null);

    chrome.runtime.sendMessage({ type: 'RECD_GET_ACTIVE_TAB_INFO' }, async (response) => {
      setIsDetecting(false);

      if (!response || !response.success || response.restricted || !response.detection) {
        // Fallback or restricted page -> show search
        setScreen('search');
        return;
      }

      const det: DetectionResult = response.detection;
      const cleanTitle = cleanMediaTitle(det.rawTitle);

      setProvider(det.provider);
      setRawDetectedTitle(cleanTitle || det.rawTitle);

      try {
        const resolution = await api.resolveTitle({
          rawTitle: cleanTitle || det.rawTitle,
          year: det.year,
          mediaType: det.mediaType,
        });

        if (resolution.confidence === 'high' && resolution.matchedTitle) {
          setDetectedTitle(resolution.matchedTitle);
          const ctx = await fetchTitleContext(resolution.matchedTitle);
          
          if (ctx?.alreadyLogged && !ctx.hasPendingRecommendation) {
            setScreen('already_logged');
          } else {
            setScreen('detected');
          }
        } else if (resolution.confidence === 'ambiguous' && resolution.candidates.length > 0) {
          setCandidates(resolution.candidates);
          setScreen('ambiguous');
        } else {
          // Low confidence -> search mode prefilled
          setCandidates(resolution.candidates || []);
          setScreen('search');
        }
      } catch (err) {
        console.error('Resolution error:', err);
        setScreen('search');
      }
    });
  }, [fetchTitleContext]);

  // Initial mount: load user or auto-sync from active recdclub.in tab
  useEffect(() => {
    loadUser().then(async (profile) => {
      if (profile) {
        detectActivePage();
      } else {
        // Automatically check if user is already logged into recdclub.in in Chrome
        const synced = await syncSessionFromWebTab();
        if (synced) {
          const loaded = await loadUser();
          if (loaded) {
            detectActivePage();
            return;
          }
        }
        setScreen('auth_gate');
      }
    });
  }, [loadUser, detectActivePage]);

  // Select title from candidate picker or manual search
  const handleSelectTitle = async (title: Title) => {
    setDetectedTitle(title);
    const ctx = await fetchTitleContext(title);
    if (ctx?.alreadyLogged && !ctx.hasPendingRecommendation) {
      setScreen('already_logged');
    } else {
      setScreen('detected');
    }
  };

  // Login handler
  const handleLogin = async () => {
    await loginWithGoogle();
    const profile = await loadUser();
    if (profile) {
      detectActivePage();
    }
  };

  // Sync web tab session handler
  const handleSyncWeb = async (): Promise<boolean> => {
    const tokens = await syncSessionFromWebTab();
    if (tokens) {
      const profile = await loadUser();
      if (profile) {
        detectActivePage();
        return true;
      }
    }
    return false;
  };

  // Logout handler
  const handleLogout = async () => {
    await authLogout();
    setUser(null);
    setScreen('auth_gate');
  };

  return (
    <div className="flex flex-col min-h-[540px] max-h-[600px] bg-ink text-bone font-sans select-none">
      <Header
        user={user}
        onLogout={handleLogout}
        onRefreshDetection={user ? detectActivePage : undefined}
        isDetecting={isDetecting}
      />

      <main className="flex-1 flex flex-col overflow-y-auto">
        {screen === 'detecting' && (
          <div className="flex flex-col items-center justify-center min-h-[460px] p-6 text-center">
            <Loader2 size={24} className="text-cinema-red animate-spin mb-3" />
            <p className="font-editorial text-base text-bone font-bold mb-1">
              Scanning page...
            </p>
            <p className="text-xs text-muted">
              Looking for movie or show details.
            </p>
          </div>
        )}

        {screen === 'auth_gate' && (
          <AuthGate onLogin={handleLogin} onSyncWeb={handleSyncWeb} />
        )}

        {screen === 'detected' && detectedTitle && (
          <DetectedTitleHero
            title={detectedTitle}
            context={titleContext}
            provider={provider}
            onLog={() => setScreen('log')}
            onRecommend={() => setScreen('recommend')}
            onGiveVerdict={() => setScreen('pending_verdict')}
            onEditJournal={() => setScreen('log')}
            onManualSearch={() => setScreen('search')}
          />
        )}

        {screen === 'ambiguous' && (
          <CandidatePicker
            candidates={candidates}
            onSelect={handleSelectTitle}
            onManualSearch={() => setScreen('search')}
          />
        )}

        {screen === 'search' && (
          <ManualSearch
            initialQuery={rawDetectedTitle}
            onSelect={handleSelectTitle}
            onBack={() => {
              if (detectedTitle) setScreen('detected');
            }}
          />
        )}

        {screen === 'log' && detectedTitle && (
          <QuickLogForm
            title={detectedTitle}
            existingEntry={titleContext?.journalEntry}
            onBack={() => setScreen(titleContext?.alreadyLogged ? 'already_logged' : 'detected')}
            onSubmit={async (data) => {
              await api.logToJournal({
                tmdbId: detectedTitle.tmdbId || parseInt(detectedTitle.id.replace('tmdb-', ''), 10) || 0,
                mediaType: detectedTitle.type === 'series' ? 'tv' : 'movie',
                title: detectedTitle.title,
                posterPath: detectedTitle.posterUrl,
                backdropPath: detectedTitle.backdropUrl,
                releaseYear: detectedTitle.releaseYear,
                genres: detectedTitle.genres,
                ...data,
              });
              setSuccessType('log');
              setScreen('success');
            }}
          />
        )}

        {screen === 'recommend' && detectedTitle && (
          <QuickRecommendForm
            title={detectedTitle}
            crew={crew}
            groups={groups}
            onBack={() => setScreen('detected')}
            onSubmit={async (data) => {
              await api.sendRecommendation({
                title: detectedTitle,
                ...data,
              });
              setSuccessType('recommend');
              setScreen('success');
            }}
          />
        )}

        {screen === 'pending_verdict' && detectedTitle && titleContext && (
          <PendingVerdictCard
            title={detectedTitle}
            recommendations={titleContext.pendingRecommendations}
            onBack={() => setScreen('detected')}
            onSubmit={async (verdict) => {
              await api.submitVerdict(verdict);
              setSuccessType('verdict');
              setScreen('success');
            }}
          />
        )}

        {screen === 'already_logged' && detectedTitle && titleContext?.journalEntry && (
          <AlreadyLoggedCard
            title={detectedTitle}
            entry={titleContext.journalEntry}
            onEdit={() => setScreen('log')}
            onRecommend={() => setScreen('recommend')}
            onBack={() => setScreen('detected')}
          />
        )}

        {screen === 'success' && detectedTitle && (
          <SuccessState
            type={successType}
            title={detectedTitle}
            onRecommendMore={() => setScreen('recommend')}
            onDone={() => setScreen('detected')}
          />
        )}
      </main>
    </div>
  );
};
