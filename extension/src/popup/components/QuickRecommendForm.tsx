import React, { useState, useEffect } from 'react';
import { Title, CrewMember, Group, StampType } from '../../lib/types';
import { APP_BASE_URL } from '../../lib/config';
import { saveDraft, getDraft, clearDraft } from '../../lib/storage';
import { api } from '../../lib/api';
import { ArrowLeft, Send, Search, Users, User, Sparkles, UserPlus, Loader2, X, Check } from 'lucide-react';

interface QuickRecommendFormProps {
  title: Title;
  crew: CrewMember[];
  groups: Group[];
  onBack: () => void;
  onSubmit: (recData: {
    recipientUserId?: string;
    groupId?: string;
    reason: string;
    confidenceScore: number;
    moodTags: string[];
    primaryStamp?: StampType;
  }) => Promise<void>;
}

const MOODS = [
  'Comfort Watch',
  'Feel-good',
  'Intense',
  'Emotional',
  'Funny',
  'Dark',
  'Weird',
  'Mind-bending',
  'Slow Burn',
  'Prestige',
  'Cult pick',
];

function getConfidenceLabel(val: number): string {
  if (val <= 30) return 'Risky take';
  if (val <= 60) return 'I see the vision';
  if (val <= 85) return 'Pretty confident';
  return 'Certified good call';
}

export const QuickRecommendForm: React.FC<QuickRecommendFormProps> = ({
  title,
  crew,
  groups,
  onBack,
  onSubmit,
}) => {
  const [targetType, setTargetType] = useState<'friend' | 'group'>('friend');
  const [recipientUserId, setRecipientUserId] = useState<string | null>(null);
  const [selectedPerson, setSelectedPerson] = useState<CrewMember | null>(null);
  const [groupId, setGroupId] = useState<string | null>(null);
  const [searchFilter, setSearchFilter] = useState('');
  const [discoveredPeople, setDiscoveredPeople] = useState<CrewMember[]>([]);
  const [isSearchingPeople, setIsSearchingPeople] = useState(false);
  const [reason, setReason] = useState('');
  const [confidence, setConfidence] = useState(75);
  const [selectedMoods, setSelectedMoods] = useState<string[]>([]);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Restore draft
  useEffect(() => {
    getDraft(`rec-${title.id}`).then((draft) => {
      if (draft) {
        if (draft.recipientUserId) {
          setRecipientUserId(draft.recipientUserId);
          const matched = crew.find((c) => c.id === draft.recipientUserId);
          if (matched) setSelectedPerson(matched);
        }
        if (draft.groupId) {
          setGroupId(draft.groupId);
          setTargetType('group');
        }
        if (draft.reason) setReason(draft.reason);
        if (draft.confidenceScore) setConfidence(draft.confidenceScore);
        if (draft.moodTags) setSelectedMoods(draft.moodTags);
      }
    });
  }, [title.id, crew]);

  // Live Rec'd Club member search
  useEffect(() => {
    if (targetType !== 'friend') return;
    const cleanQuery = searchFilter.trim();
    if (!cleanQuery) {
      setDiscoveredPeople([]);
      setIsSearchingPeople(false);
      return;
    }

    setIsSearchingPeople(true);
    const timer = setTimeout(async () => {
      try {
        const results = await api.searchPeople(cleanQuery);
        setDiscoveredPeople(results);
      } catch (err) {
        console.warn('People search error:', err);
      } finally {
        setIsSearchingPeople(false);
      }
    }, 250);

    return () => clearTimeout(timer);
  }, [searchFilter, targetType]);

  // Persist draft
  useEffect(() => {
    if (reason || recipientUserId || groupId) {
      saveDraft(`rec-${title.id}`, {
        recipientUserId: recipientUserId || undefined,
        groupId: groupId || undefined,
        reason,
        confidenceScore: confidence,
        moodTags: selectedMoods,
      });
    }
  }, [title.id, recipientUserId, groupId, reason, confidence, selectedMoods]);

  const toggleMood = (mood: string) => {
    if (selectedMoods.includes(mood)) {
      setSelectedMoods(selectedMoods.filter((m) => m !== mood));
    } else if (selectedMoods.length < 3) {
      setSelectedMoods([...selectedMoods, mood]);
    }
  };

  const matchingCrew = crew.filter(
    (c) =>
      c.displayName.toLowerCase().includes(searchFilter.toLowerCase()) ||
      c.username.toLowerCase().includes(searchFilter.toLowerCase())
  );

  // Combine crew matches and discovered Rec'd Club users (deduplicated)
  const combinedPeople: CrewMember[] = [
    ...matchingCrew,
    ...discoveredPeople.filter((p) => !crew.some((c) => c.id === p.id)),
  ];

  const filteredGroups = groups.filter((g) =>
    g.name.toLowerCase().includes(searchFilter.toLowerCase())
  );

  const selectedGroup = groups.find((g) => g.id === groupId);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!recipientUserId && !groupId) {
      setError('Please select a friend or crew to recommend to.');
      return;
    }

    if (!reason.trim()) {
      setError('Please tell them why you are recommending this.');
      return;
    }

    setSubmitting(true);
    setError(null);
    try {
      await onSubmit({
        recipientUserId: recipientUserId || undefined,
        groupId: groupId || undefined,
        reason: reason.trim(),
        confidenceScore: confidence,
        moodTags: selectedMoods,
        primaryStamp: confidence >= 86 ? 'Certified Good Call' : undefined,
      });
      await clearDraft(`rec-${title.id}`);
    } catch (err: any) {
      console.error('Recommend error:', err);
      setError(err?.message || 'Failed to send recommendation.');
    } finally {
      setSubmitting(false);
    }
  };

  const openFindPeople = () => {
    chrome.tabs.create({ url: `${APP_BASE_URL}/explore` });
  };

  return (
    <form onSubmit={handleSubmit} className="p-4 space-y-4 animate-in">
      {/* Top Header */}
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
          Recommend Pick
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
            Recommending
          </span>
          <h3 className="font-editorial text-sm font-bold text-bone truncate leading-tight">
            {title.title}
          </h3>
          <p className="text-xs text-muted font-medium mt-1">
            {title.releaseYear} · {title.format || (title.type === 'series' ? 'Series' : 'Movie')}
          </p>
        </div>
      </div>

      {/* Recipient Selection */}
      <div>
        <label className="block text-[11px] font-bold text-muted uppercase tracking-widest mb-1.5 font-sans">
          Who would this land for?
        </label>

        {/* Tab switch */}
        <div className="flex bg-surface rounded-xl border border-border p-1 mb-2.5">
          <button
            type="button"
            onClick={() => {
              setTargetType('friend');
              setGroupId(null);
              setSearchFilter('');
            }}
            className={`flex-1 py-1.5 text-xs font-bold rounded-lg flex items-center justify-center gap-1.5 transition-all ${
              targetType === 'friend'
                ? 'bg-elevated text-bone shadow-sm border border-border-strong'
                : 'text-muted hover:text-bone'
            }`}
          >
            <User size={12} /> Friend
          </button>
          <button
            type="button"
            onClick={() => {
              setTargetType('group');
              setRecipientUserId(null);
              setSelectedPerson(null);
              setSearchFilter('');
            }}
            className={`flex-1 py-1.5 text-xs font-bold rounded-lg flex items-center justify-center gap-1.5 transition-all ${
              targetType === 'group'
                ? 'bg-elevated text-bone shadow-sm border border-border-strong'
                : 'text-muted hover:text-bone'
            }`}
          >
            <Users size={12} /> Crew / Group
          </button>
        </div>

        {/* CASE 1: Friend is selected -> search bar and list are closed */}
        {targetType === 'friend' && selectedPerson ? (
          <div className="p-3 rounded-2xl bg-gradient-to-r from-cinema-red/15 via-surface to-surface border border-cinema-red/50 text-bone shadow-md flex items-center justify-between animate-in fade-in zoom-in-95 duration-150">
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="w-8 h-8 rounded-full bg-warm-grey border border-cinema-red/30 overflow-hidden shrink-0 flex items-center justify-center text-xs font-bold text-bone">
                {selectedPerson.avatarUrl ? (
                  <img src={selectedPerson.avatarUrl} alt="" className="w-full h-full object-cover" />
                ) : (
                  selectedPerson.displayName.charAt(0).toUpperCase()
                )}
              </div>
              <div className="min-w-0">
                <div className="flex items-center gap-1.5 flex-wrap">
                  <span className="text-xs font-bold text-bone truncate">{selectedPerson.displayName}</span>
                  <span className="text-[10px] text-muted truncate">@{selectedPerson.username}</span>
                </div>
                {selectedPerson.tasteArchetype && (
                  <span className="text-[10px] text-cinema-red block truncate font-medium mt-0.5">
                    {selectedPerson.tasteArchetype}
                  </span>
                )}
              </div>
            </div>
            <button
              type="button"
              onClick={() => {
                setRecipientUserId(null);
                setSelectedPerson(null);
                setSearchFilter('');
              }}
              className="px-2.5 py-1 rounded-lg bg-white/5 hover:bg-white/10 text-[11px] font-semibold text-muted hover:text-bone border border-border transition-colors flex items-center gap-1 shrink-0 ml-2"
              title="Change recipient"
            >
              <span>Change</span>
              <X size={12} />
            </button>
          </div>
        ) : targetType === 'group' && groupId ? (
          /* CASE 2: Group is selected -> search bar and list are closed */
          <div className="p-3 rounded-2xl bg-gradient-to-r from-cinema-red/15 via-surface to-surface border border-cinema-red/50 text-bone shadow-md flex items-center justify-between animate-in fade-in zoom-in-95 duration-150">
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="w-8 h-8 rounded-xl bg-cinema-red/20 border border-cinema-red/40 shrink-0 flex items-center justify-center text-xs font-black text-cinema-red">
                #
              </div>
              <div className="min-w-0">
                <span className="text-xs font-bold text-bone truncate block">
                  {selectedGroup?.name || 'Selected Crew'}
                </span>
                {selectedGroup?.vibe && (
                  <span className="text-[10px] text-muted block truncate mt-0.5">
                    {selectedGroup.vibe}
                  </span>
                )}
              </div>
            </div>
            <button
              type="button"
              onClick={() => {
                setGroupId(null);
                setSearchFilter('');
              }}
              className="px-2.5 py-1 rounded-lg bg-white/5 hover:bg-white/10 text-[11px] font-semibold text-muted hover:text-bone border border-border transition-colors flex items-center gap-1 shrink-0 ml-2"
              title="Change crew"
            >
              <span>Change</span>
              <X size={12} />
            </button>
          </div>
        ) : (
          /* CASE 3: Nothing selected -> Search input and list are open */
          <div className="space-y-2 animate-in fade-in duration-150">
            {/* Premium Search Bar with guaranteed icon clearance and clear button */}
            <div className="relative flex items-center">
              <Search
                size={14}
                className="absolute left-3 text-muted/60 pointer-events-none shrink-0"
              />
              <input
                type="text"
                value={searchFilter}
                onChange={(e) => setSearchFilter(e.target.value)}
                placeholder={targetType === 'friend' ? 'Search friends or @username...' : 'Search crews...'}
                style={{
                  paddingLeft: '34px',
                  paddingRight: (isSearchingPeople || searchFilter) ? '34px' : '12px',
                }}
                className="w-full bg-surface/90 hover:bg-surface border border-border focus:border-cinema-red/80 rounded-xl py-2 text-xs text-bone placeholder:text-muted/40 outline-none transition-all shadow-inner"
              />
              {isSearchingPeople ? (
                <Loader2 size={13} className="absolute right-3 text-cinema-red animate-spin pointer-events-none" />
              ) : searchFilter ? (
                <button
                  type="button"
                  onClick={() => setSearchFilter('')}
                  className="absolute right-2.5 text-muted hover:text-bone p-1 rounded-md hover:bg-white/5 transition-colors"
                  title="Clear search"
                >
                  <X size={12} />
                </button>
              ) : null}
            </div>

            {/* List of targets */}
            <div className="max-h-[140px] overflow-y-auto space-y-1.5 pr-1">
              {targetType === 'friend' ? (
                combinedPeople.length > 0 ? (
                  combinedPeople.map((f) => {
                    const isCrew = crew.some((c) => c.id === f.id);
                    return (
                      <button
                        key={f.id}
                        type="button"
                        onClick={() => {
                          setRecipientUserId(f.id);
                          setSelectedPerson(f);
                          setSearchFilter('');
                        }}
                        className="w-full flex items-center justify-between p-2 rounded-xl border border-border bg-surface text-muted hover:text-bone hover:border-border-strong text-left text-xs transition-all btn-press"
                      >
                        <div className="flex items-center gap-2.5 truncate min-w-0">
                          <div className="w-6 h-6 rounded-full bg-warm-grey flex items-center justify-center text-[10px] text-bone shrink-0 overflow-hidden font-bold">
                            {f.avatarUrl ? (
                              <img src={f.avatarUrl} alt="" className="w-full h-full object-cover" />
                            ) : (
                              f.displayName.charAt(0).toUpperCase()
                            )}
                          </div>
                          <div className="min-w-0 truncate">
                            <div className="flex items-center gap-1.5">
                              <span className="truncate text-xs font-semibold text-bone">{f.displayName}</span>
                              <span className="text-[10px] text-muted/70 truncate">@{f.username}</span>
                              {isCrew && (
                                <span className="text-[9px] uppercase tracking-wider px-1.5 py-0.2 rounded-full bg-white/10 text-muted font-bold">
                                  Crew
                                </span>
                              )}
                            </div>
                            {f.tasteArchetype && (
                              <p className="text-[10px] text-muted/60 truncate">{f.tasteArchetype}</p>
                            )}
                          </div>
                        </div>
                      </button>
                    );
                  })
                ) : searchFilter.trim().length > 0 ? (
                  <div className="p-3 text-center rounded-xl bg-surface/50 border border-border/80 text-xs text-muted">
                    {isSearchingPeople ? (
                      <p className="text-xs">Searching Rec&apos;d Club members...</p>
                    ) : (
                      <p className="text-xs">No member found for &ldquo;{searchFilter}&rdquo;</p>
                    )}
                  </div>
                ) : (
                  <div className="p-3.5 text-center rounded-xl bg-surface/50 border border-border/80 text-xs text-muted">
                    <p className="mb-1 text-xs font-medium text-bone">Search anyone on Rec&apos;d Club</p>
                    <p className="mb-2 text-[11px] text-muted/70">Type their name or @username above to send this pick.</p>
                    <button
                      type="button"
                      onClick={openFindPeople}
                      className="inline-flex items-center gap-1.5 py-1 px-3 rounded-lg bg-white/5 hover:bg-white/10 text-xs text-bone font-semibold border border-border transition-colors"
                    >
                      <UserPlus size={12} className="text-cinema-red" />
                      <span>Explore Rec&apos;d Club</span>
                    </button>
                  </div>
                )
              ) : filteredGroups.length > 0 ? (
                filteredGroups.map((g) => (
                  <button
                    key={g.id}
                    type="button"
                    onClick={() => {
                      setGroupId(g.id);
                      setSearchFilter('');
                    }}
                    className="w-full flex items-center justify-between p-2 rounded-xl border border-border bg-surface text-muted hover:text-bone hover:border-border-strong text-left text-xs transition-all btn-press"
                  >
                    <div className="flex items-center gap-2.5 truncate">
                      <div className="w-5 h-5 rounded-md bg-cinema-red/20 flex items-center justify-center text-[10px] text-cinema-red font-bold shrink-0">
                        #
                      </div>
                      <span className="truncate text-xs">{g.name}</span>
                    </div>
                  </button>
                ))
              ) : (
                <div className="p-3 text-center text-xs text-muted">No groups found.</div>
              )}
            </div>
          </div>
        )}
      </div>

      {/* Make your case (Reason) */}
      <div>
        <div className="flex justify-between items-center mb-1">
          <label className="text-[11px] font-bold text-muted uppercase tracking-widest font-sans">
            Why this pick?
          </label>
          <span className="text-[10px] font-mono text-muted/60">{reason.length}/200</span>
        </div>
        <textarea
          value={reason}
          onChange={(e) => setReason(e.target.value.slice(0, 200))}
          placeholder="Tell them why this feels like their kind of watch..."
          rows={3}
          className="w-full bg-surface border border-border focus:border-cinema-red rounded-xl p-3 text-xs text-bone placeholder:text-muted/40 outline-none transition-all resize-none leading-relaxed"
        />
      </div>

      {/* Confidence Slider with Dynamic Cinema Red Track */}
      <div className="py-3 px-4 rounded-2xl bg-surface/70 border border-border">
        <div className="flex justify-between items-center mb-1">
          <span className="text-[11px] font-bold text-muted uppercase tracking-widest font-sans">
            Confidence
          </span>
          <span className="text-xs font-bold text-cinema-red">
            {confidence}% · {getConfidenceLabel(confidence)}
          </span>
        </div>
        <input
          type="range"
          min="10"
          max="100"
          value={confidence}
          onChange={(e) => setConfidence(parseInt(e.target.value, 10))}
          style={{
            background: `linear-gradient(to right, #EA3333 0%, #EA3333 ${confidence}%, rgba(243, 241, 235, 0.12) ${confidence}%, rgba(243, 241, 235, 0.12) 100%)`
          }}
          className="w-full cursor-pointer"
        />
      </div>

      {/* Mood tags */}
      <div>
        <div className="flex justify-between items-center mb-1.5">
          <label className="text-[11px] font-bold text-muted uppercase tracking-widest font-sans">
            Mood Tags
          </label>
          <span className="text-[10px] text-muted/60 font-mono">{selectedMoods.length}/3 selected</span>
        </div>
        <div className="flex flex-wrap gap-1.5 justify-start">
          {MOODS.map((mood) => {
            const isSelected = selectedMoods.includes(mood);
            return (
              <button
                key={mood}
                type="button"
                onClick={() => toggleMood(mood)}
                className={`stamp-chip btn-press ${isSelected ? 'active' : ''}`}
              >
                {mood}
              </button>
            );
          })}
        </div>
      </div>

      {/* Error if any */}
      {error && (
        <div className="p-3 rounded-xl bg-cinema-red/10 border border-cinema-red/30 text-xs text-bone animate-in">
          {error}
        </div>
      )}

      {/* Primary Submit CTA */}
      <div className="pt-2">
        <button
          type="submit"
          disabled={submitting || (!recipientUserId && !groupId)}
          className="w-full py-3.5 px-5 btn-primary btn-press text-xs font-black uppercase tracking-widest flex items-center justify-center gap-2.5 disabled:opacity-50 shadow-lg shadow-cinema-red/25"
        >
          {submitting ? (
            <>
              <div className="w-4 h-4 border-2 border-bone/30 border-t-bone rounded-full animate-spin" />
              <span>Sending Recommendation...</span>
            </>
          ) : (
            <>
              <Send size={14} />
              <span>Send Pick to Crew</span>
            </>
          )}
        </button>
      </div>
    </form>
  );
};
