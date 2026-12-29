import { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import { Settings, Save, RotateCcw, Terminal, ShieldCheck, Globe } from 'lucide-react';
import { guildsApi, unwrapData } from '../services/api.js';
import { useToast } from '../hooks/useToast.jsx';
import PageHeader from '../components/ui/PageHeader.jsx';
import Toggle from '../components/ui/Toggle.jsx';

const TABS = [
  { key: 'general', label: 'General', icon: Globe },
  { key: 'prefix', label: 'Prefix', icon: Terminal },
  { key: 'welcome', label: 'Welcome & Goodbye', icon: Settings },
  { key: 'logging', label: 'Logging', icon: ShieldCheck },
];

export default function SettingsPage() {
  const { guildId } = useParams();
  const toast = useToast();
  const [tab, setTab] = useState('general');
  const [settings, setSettings] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [dirty, setDirty] = useState(false);

  useEffect(() => {
    guildsApi
      .getSettings(guildId)
      .then((res) => setSettings(unwrapData(res) || {}))
      .catch(() => toast.error('Failed to load settings'))
      .finally(() => setLoading(false));
  }, [guildId]);

  const update = (key, value) => {
    setDirty(true);
    setSettings((p) => ({ ...p, [key]: value }));
  };

  const validatePrefixInput = (val) => {
    if (!val || val.length === 0) return 'Prefix cannot be empty.';
    if (val.length > 5) return 'Prefix cannot exceed 5 characters.';
    if (/\s/.test(val)) return 'Prefix cannot contain whitespace.';
    if (val.startsWith('/')) return 'Prefix cannot start with "/".';
    return null;
  };

  const save = async (overrides = null) => {
    const payload = overrides || {
      prefix: settings?.prefix ?? '!',
      language: settings?.language ?? 'en',
      timezone: settings?.timezone ?? 'UTC',
      welcomeEnabled: Boolean(settings?.welcomeEnabled),
      goodbyeEnabled: Boolean(settings?.goodbyeEnabled),
      loggingEnabled: Boolean(settings?.loggingEnabled),
      gamingEnabled: settings?.gamingEnabled ?? true,
      economyEnabled: settings?.economyEnabled ?? true,
      moderationEnabled: settings?.moderationEnabled ?? true,
      welcomeChannel: settings?.welcomeChannel || null,
      goodbyeChannel: settings?.goodbyeChannel || null,
      logChannel: settings?.logChannel || null,
      welcomeMessage: settings?.welcomeMessage ?? '',
      goodbyeMessage: settings?.goodbyeMessage ?? '',
    };

    if (payload.prefix !== undefined) {
      const err = validatePrefixInput(payload.prefix);
      if (err) {
        toast.error(err);
        return;
      }
    }

    setSaving(true);
    try {
      const res = await guildsApi.updateSettings(guildId, payload);
      setSettings(unwrapData(res) || { ...settings, ...payload });
      setDirty(false);
      toast.success('Settings saved!');
    } catch (err) {
      toast.error(err.response?.data?.error?.message || err.response?.data?.error || 'Failed to save settings');
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="animate-pulse space-y-4">
        {Array.from({ length: 3 }).map((_, i) => (
          <div key={i} className="h-24 card rounded-2xl" />
        ))}
      </div>
    );
  }

  const currentPrefix = settings?.prefix ?? '!';
  const welcomePreview = String(settings?.welcomeMessage || 'Welcome to **{server}**, {user}! 🎮')
    .replaceAll('{user}', '@CyberFox')
    .replaceAll('{username}', 'CyberFox')
    .replaceAll('{server}', 'RAVIX Arena')
    .replaceAll('{memberCount}', '150')
    .replaceAll('{count}', '150')
    .replaceAll('{userId}', '123456789012345678');

  return (
    <div className="space-y-6">
      <PageHeader
        icon={<Settings size={22} />}
        title="Bot Settings"
        description="Configure RAVIX modules, prefix, welcome messages, and audit logging."
        action={
          <div className="flex items-center gap-3">
            {dirty && <span className="text-xs text-amber-400">Unsaved changes</span>}
            <button onClick={() => save()} disabled={saving} className="btn-primary">
              <Save size={15} />
              {saving ? 'Saving...' : 'Save Changes'}
            </button>
          </div>
        }
      />

      {/* Tabs */}
      <div className="flex flex-wrap gap-2">
        {TABS.map(({ key, label, icon: Icon }) => (
          <button
            key={key}
            onClick={() => setTab(key)}
            className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium border transition-colors ${
              tab === key
                ? 'bg-primary text-white border-primary'
                : 'bg-card text-text-muted border-border hover:text-text-primary'
            }`}
          >
            <Icon size={15} />
            {label}
          </button>
        ))}
      </div>

      {tab === 'general' && (
        <div className="card p-6 space-y-5">
          <h3 className="section-title">🌐 General Settings</h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="text-xs text-text-muted font-medium mb-1.5 block">Language</label>
              <select
                className="input"
                value={settings?.language ?? 'en'}
                onChange={(e) => update('language', e.target.value)}
              >
                <option value="en">English (en)</option>
              </select>
            </div>
            <div>
              <label className="text-xs text-text-muted font-medium mb-1.5 block">Timezone</label>
              <input
                className="input"
                placeholder="UTC"
                value={settings?.timezone ?? 'UTC'}
                onChange={(e) => update('timezone', e.target.value)}
              />
            </div>
          </div>
          <div className="space-y-4 pt-2 border-t border-border">
            <Toggle
              enabled={settings?.gamingEnabled ?? true}
              onChange={(v) => update('gamingEnabled', v)}
              label="🎮 Gaming System"
              description="Games, XP, leveling, and leaderboards"
            />
            <Toggle
              enabled={settings?.economyEnabled ?? true}
              onChange={(v) => update('economyEnabled', v)}
              label="💰 Economy System"
              description="RAVIX COINS, daily streaks, shop, and transfers"
            />
            <Toggle
              enabled={settings?.moderationEnabled ?? true}
              onChange={(v) => update('moderationEnabled', v)}
              label="🛡️ Moderation System"
              description="Warnings, escalation, bans, kicks, timeouts, and purge"
            />
          </div>
        </div>
      )}

      {tab === 'prefix' && (
        <div className="card p-6 space-y-4">
          <h3 className="section-title">⌨️ Command Prefix</h3>
          <p className="text-xs text-text-muted">
            Only the Discord <strong>server owner</strong> or members with <strong>Administrator</strong> permission can change the prefix.
          </p>
          <div className="max-w-xs">
            <label className="text-xs text-text-muted font-medium mb-1.5 block">Current Server Prefix (max 5 chars)</label>
            <input
              className="input font-mono"
              maxLength={5}
              value={currentPrefix}
              onChange={(e) => update('prefix', e.target.value)}
            />
          </div>
          <div className="p-3 rounded-xl bg-surface border border-border text-xs text-text-muted">
            Usage examples:{' '}
            <code className="text-cyan-400">{currentPrefix}help</code>,{' '}
            <code className="text-cyan-400">{currentPrefix}ping</code>,{' '}
            <code className="text-cyan-400">{currentPrefix}profile</code>
          </div>
          <button
            type="button"
            onClick={() => save({ prefix: '!' })}
            disabled={saving}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-surface border border-border text-xs font-medium text-text-primary hover:border-primary/50"
          >
            <RotateCcw size={14} /> Reset to Default (!)
          </button>
        </div>
      )}

      {tab === 'welcome' && (
        <div className="card p-6 space-y-5">
          <h3 className="section-title">👋 Welcome & Goodbye</h3>
          <Toggle
            enabled={settings?.welcomeEnabled ?? false}
            onChange={(v) => update('welcomeEnabled', v)}
            label="Enable Welcome Messages"
          />
          {settings?.welcomeEnabled && (
            <>
              <div>
                <label className="text-xs text-text-muted font-medium mb-1.5 block">Welcome Channel ID</label>
                <input
                  className="input"
                  placeholder="123456789012345678"
                  value={settings?.welcomeChannel ?? ''}
                  onChange={(e) => update('welcomeChannel', e.target.value)}
                />
              </div>
              <div>
                <label className="text-xs text-text-muted font-medium mb-1.5 block">Welcome Message</label>
                <textarea
                  className="input min-h-[80px] resize-none"
                  value={settings?.welcomeMessage ?? ''}
                  onChange={(e) => update('welcomeMessage', e.target.value)}
                />
                <p className="text-xs text-text-muted mt-1">
                  Variables: {'{user}'}, {'{username}'}, {'{server}'}, {'{memberCount}'}, {'{userId}'}
                </p>
              </div>
              <div className="p-3 rounded-xl bg-surface border border-border text-xs">
                <span className="text-text-muted block mb-1">Preview:</span>
                <p className="text-text-primary">{welcomePreview}</p>
              </div>
            </>
          )}
          <div className="border-t border-border pt-4 space-y-4">
            <Toggle
              enabled={settings?.goodbyeEnabled ?? false}
              onChange={(v) => update('goodbyeEnabled', v)}
              label="Enable Goodbye Messages"
            />
            {settings?.goodbyeEnabled && (
              <>
                <div>
                  <label className="text-xs text-text-muted font-medium mb-1.5 block">Goodbye Channel ID</label>
                  <input
                    className="input"
                    placeholder="123456789012345678"
                    value={settings?.goodbyeChannel ?? ''}
                    onChange={(e) => update('goodbyeChannel', e.target.value)}
                  />
                </div>
                <div>
                  <label className="text-xs text-text-muted font-medium mb-1.5 block">Goodbye Message</label>
                  <textarea
                    className="input min-h-[80px] resize-none"
                    value={settings?.goodbyeMessage ?? ''}
                    onChange={(e) => update('goodbyeMessage', e.target.value)}
                  />
                </div>
              </>
            )}
          </div>
        </div>
      )}

      {tab === 'logging' && (
        <div className="card p-6 space-y-4">
          <h3 className="section-title">📋 Server Audit Logging</h3>
          <Toggle
            enabled={settings?.loggingEnabled ?? false}
            onChange={(v) => update('loggingEnabled', v)}
            label="Enable Audit Logging"
            description="Post channel, role, moderation, and prefix updates to a log channel."
          />
          <div>
            <label className="text-xs text-text-muted font-medium mb-1.5 block">Log Channel ID</label>
            <input
              className="input"
              placeholder="123456789012345678"
              value={settings?.logChannel ?? ''}
              onChange={(e) => update('logChannel', e.target.value)}
            />
          </div>
        </div>
      )}
    </div>
  );
}
