'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useApp } from '@/lib/context';
import { TASTE_ARCHETYPES, type TasteArchetype } from '@/lib/types';
import MobileBackLink from '@/components/MobileBackLink';

function SettingsSection({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="rounded-2xl bg-surface border border-border p-5">
      <h2 className="text-xs font-semibold uppercase tracking-wider text-muted mb-4">{title}</h2>
      {children}
    </div>
  );
}

export default function SettingsPage() {
  const router = useRouter();
  const { currentUser, logout, updateUser } = useApp();
  const [displayName, setDisplayName] = useState(currentUser?.displayName || '');
  const [bio, setBio] = useState(currentUser?.bio || '');
  const [archetype, setArchetype] = useState<TasteArchetype>(currentUser?.tasteArchetype || 'Emotional Damage Dealer');
  const [saved, setSaved] = useState(false);
  const [isSaving, setIsSaving] = useState(false);

  const handleSave = async () => {
    setIsSaving(true);
    try {
      await updateUser({
        displayName,
        bio,
        tasteArchetype: archetype
      });
      setSaved(true);
      setTimeout(() => setSaved(false), 2000);
    } catch (err) {
      console.error('Failed to save settings:', err);
    } finally {
      setIsSaving(false);
    }
  };

  const handleLogout = () => {
    logout();
    router.push('/');
  };

  return (
    <div className="space-y-5 sm:space-y-6 max-w-2xl mx-auto">
      <div>
        <MobileBackLink label="Profile" href="/profile" />
        <h1 className="text-2xl sm:text-3xl font-bold text-bone font-editorial">Settings</h1>
        <p className="text-xs sm:text-sm text-muted mt-1">Manage your profile and preferences.</p>
      </div>

      {/* Profile */}
      <SettingsSection title="Profile">
        <div className="space-y-4">
          <div>
            <label className="block text-xs text-muted uppercase tracking-wider mb-1.5">Display Name</label>
            <input type="text" value={displayName} onChange={e => setDisplayName(e.target.value)} placeholder="Your name" />
          </div>
          <div>
            <label className="block text-xs text-muted uppercase tracking-wider mb-1.5">Username</label>
            <input type="text" value={currentUser?.username || ''} disabled className="text-muted/50" />
          </div>
          <div>
            <label className="block text-xs text-muted uppercase tracking-wider mb-1.5">Bio</label>
            <textarea value={bio} onChange={e => setBio(e.target.value)} placeholder="Tell people what kind of recs to expect." className="h-20 resize-none text-sm" maxLength={160} />
            <div className="text-right text-sm text-muted">{bio.length}/160</div>
          </div>
        </div>
      </SettingsSection>

      {/* Taste archetype */}
      <SettingsSection title="Taste Archetype">
        <p className="text-xs text-muted mb-3">This tells people what to expect from your recs.</p>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
          {TASTE_ARCHETYPES.map(type => (
            <button key={type} onClick={() => setArchetype(type)}
              className={`min-h-[44px] px-3.5 py-2.5 rounded-xl border text-left text-xs font-medium transition-all btn-press ${
                archetype === type ? 'bg-cinema-red border-cinema-red text-bone' : 'bg-ink border-border text-muted hover:text-bone'
              }`}>{type}</button>
          ))}
        </div>
      </SettingsSection>

      {/* Notifications */}
      <SettingsSection title="Notifications">
        <div className="space-y-4">
          {[
            { label: 'New recommendations', desc: 'When someone sends you a rec' },
            { label: 'Verdicts', desc: 'When someone rates one of your recs' },
            { label: 'Nudges', desc: 'When your crew pings you to watch something' },
            { label: 'Badge earned', desc: 'When you earn a new stamp or badge' },
          ].map(item => (
            <div key={item.label} className="flex items-center justify-between gap-4">
              <div className="min-w-0">
                <p className="text-xs sm:text-sm font-medium text-bone">{item.label}</p>
                <p className="text-xs text-muted">{item.desc}</p>
              </div>
              <label htmlFor={item.label} className="relative inline-flex items-center cursor-pointer shrink-0 py-2">
                <input type="checkbox" defaultChecked className="sr-only peer" id={item.label} />
                <div className="w-11 h-6 bg-warm-grey rounded-full peer peer-checked:bg-cinema-red transition-colors after:content-[''] after:absolute after:top-[10px] after:left-[2px] after:bg-white after:rounded-full after:h-5 after:w-5 after:transition-transform peer-checked:after:translate-x-5" />
              </label>
            </div>
          ))}
        </div>
      </SettingsSection>

      {/* Account */}
      <SettingsSection title="Account">
          <div className="pt-0">
            <h3 className="text-xs font-semibold text-cinema-red uppercase tracking-wider mb-2">Delete Account</h3>
            <p className="text-xs text-muted leading-relaxed">
              To permanently delete your account and all associated data, please email <a href={`mailto:${process.env.NEXT_PUBLIC_PRIVACY_EMAIL || 'recdclub0@gmail.com'}`} className="text-bone hover:underline break-all">{process.env.NEXT_PUBLIC_PRIVACY_EMAIL || 'recdclub0@gmail.com'}</a> from the email connected to your Rec&apos;d Club account.
            </p>
          </div>
      </SettingsSection>

      {/* Save + logout */}
      <div className="flex flex-col-reverse sm:flex-row justify-between items-stretch sm:items-center gap-3 pt-2">
        <button onClick={handleLogout} className="min-h-[44px] px-4 py-2 text-xs font-semibold text-muted hover:text-cinema-red transition-colors">
          Sign out
        </button>
        <button 
          onClick={handleSave}
          disabled={isSaving}
          className={`min-h-[46px] px-6 py-2.5 rounded-xl text-sm font-semibold btn-press transition-all ${
            saved ? 'bg-cinema-red/20 text-cinema-red border border-cinema-red/30' : 'bg-cinema-red text-bone hover:bg-cinema-red/90'
          }`}
        >
          {isSaving ? 'Saving...' : saved ? 'Saved ✓' : 'Save Changes'}
        </button>
      </div>
    </div>
  );
}
