import { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import { Settings, Save } from 'lucide-react';
import { guildsApi } from '../services/api.js';
import { useToast } from '../hooks/useToast.jsx';
import PageHeader from '../components/ui/PageHeader.jsx';
import Toggle from '../components/ui/Toggle.jsx';

const FEATURES = [
  { key: 'gaming', label: '🎮 Gaming System', desc: 'Games, XP, leveling, and tournaments' },
  { key: 'economy', label: '💰 Economy System', desc: 'Coins, daily rewards, and shop' },
  { key: 'moderation', label: '🛡️ Moderation', desc: 'Mod commands and logging' },
  { key: 'automod', label: '🤖 Auto Moderation', desc: 'Automated spam and content filtering' },
  { key: 'tickets', label: '🎫 Ticket System', desc: 'Support ticket channels' },
  { key: 'giveaways', label: '🎉 Giveaways', desc: 'Giveaway creation and management' },
  { key: 'leveling', label: '⬆️ Leveling', desc: 'Level-up notifications and roles' },
];

export default function SettingsPage() {
  const { guildId } = useParams();
  const toast = useToast();
  const [settings, setSettings] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    guildsApi.get(guildId)
      .then((res) => setSettings(res.data.settings || {}))
      .catch(() => toast.error('Failed to load settings'))
      .finally(() => setLoading(false));
  }, [guildId]);

  const save = async () => {
    setSaving(true);
    try {
      await guildsApi.updateSettings(guildId, {
        welcomeChannel: settings.welcomeChannel,
        goodbyeChannel: settings.goodbyeChannel,
        welcomeMessage: settings.welcomeMessage,
        goodbyeMessage: settings.goodbyeMessage,
        welcomeEnabled: settings.welcomeEnabled,
        goodbyeEnabled: settings.goodbyeEnabled,
        logChannel: settings.logChannel,
        features: settings.features,
      });
      toast.success('Settings saved!');
    } catch (err) {
      toast.error(err.response?.data?.error || 'Failed to save settings');
    } finally {
      setSaving(false);
    }
  };

  const update = (key, value) => setSettings((p) => ({ ...p, [key]: value }));
  const updateFeature = (key, value) => setSettings((p) => ({
    ...p,
    features: { ...p?.features, [key]: value },
  }));

  if (loading) return <div className="animate-pulse space-y-4">{Array.from({length:4}).map((_,i)=><div key={i} className="h-24 card rounded-2xl" />)}</div>;

  return (
    <div className="space-y-6">
      <PageHeader
        icon={<Settings size={22} />}
        title="Bot Settings"
        description="Configure RAVIX for this server"
        action={
          <button onClick={save} disabled={saving} className="btn-primary">
            <Save size={15} />
            {saving ? 'Saving...' : 'Save Changes'}
          </button>
        }
      />

      {/* Feature toggles */}
      <div className="card p-5 space-y-4">
        <h3 className="section-title">🔧 Feature Toggles</h3>
        <p className="text-xs text-text-muted">Enable or disable major bot features for this server.</p>
        <div className="space-y-4 divide-y divide-border">
          {FEATURES.map((f) => (
            <div key={f.key} className="pt-4 first:pt-0">
              <Toggle
                enabled={settings?.features?.[f.key] ?? true}
                onChange={(v) => updateFeature(f.key, v)}
                label={f.label}
                description={f.desc}
              />
            </div>
          ))}
        </div>
      </div>

      {/* Welcome */}
      <div className="card p-5 space-y-4">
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
              <input className="input" placeholder="Channel ID" value={settings?.welcomeChannel ?? ''}
                onChange={(e) => update('welcomeChannel', e.target.value)} />
            </div>
            <div>
              <label className="text-xs text-text-muted font-medium mb-1.5 block">Welcome Message</label>
              <textarea className="input min-h-[80px] resize-none" value={settings?.welcomeMessage ?? ''}
                onChange={(e) => update('welcomeMessage', e.target.value)} />
              <p className="text-xs text-text-muted mt-1">Variables: {'{user}'}, {'{username}'}, {'{server}'}, {'{count}'}</p>
            </div>
          </>
        )}
        <Toggle
          enabled={settings?.goodbyeEnabled ?? false}
          onChange={(v) => update('goodbyeEnabled', v)}
          label="Enable Goodbye Messages"
        />
        {settings?.goodbyeEnabled && (
          <div>
            <label className="text-xs text-text-muted font-medium mb-1.5 block">Goodbye Channel ID</label>
            <input className="input" placeholder="Channel ID" value={settings?.goodbyeChannel ?? ''}
              onChange={(e) => update('goodbyeChannel', e.target.value)} />
          </div>
        )}
      </div>

      {/* Log channel */}
      <div className="card p-5 space-y-4">
        <h3 className="section-title">📋 Log Channels</h3>
        <div>
          <label className="text-xs text-text-muted font-medium mb-1.5 block">Moderation Log Channel ID</label>
          <input className="input" placeholder="Channel ID" value={settings?.logChannel ?? ''}
            onChange={(e) => update('logChannel', e.target.value)} />
        </div>
      </div>
    </div>
  );
}
