import { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import { Bot, Save } from 'lucide-react';
import { moderationApi } from '../services/api.js';
import { useToast } from '../hooks/useToast.jsx';
import PageHeader from '../components/ui/PageHeader.jsx';
import Toggle from '../components/ui/Toggle.jsx';

export default function AutoModPage() {
  const { guildId } = useParams();
  const toast = useToast();
  const [settings, setSettings] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    moderationApi.getSettings(guildId)
      .then((res) => setSettings(res.data.automod || {}))
      .catch(() => toast.error('Failed to load automod settings'))
      .finally(() => setLoading(false));
  }, [guildId]);

  const save = async () => {
    setSaving(true);
    try {
      await moderationApi.updateAutomod(guildId, settings);
      toast.success('AutoMod settings saved!');
    } catch (err) {
      toast.error(err.response?.data?.error || 'Failed to save');
    } finally {
      setSaving(false);
    }
  };

  const update = (key, value) => setSettings((p) => ({ ...p, [key]: value }));
  const updateNested = (parent, key, value) => setSettings((p) => ({
    ...p, [parent]: { ...p?.[parent], [key]: value },
  }));

  if (loading) return <div className="animate-pulse space-y-4">{Array.from({length:4}).map((_,i)=><div key={i} className="h-24 card rounded-2xl" />)}</div>;

  const MODULES = [
    {
      key: 'antiSpam', label: 'Anti-Spam', emoji: '🚫',
      description: 'Delete messages when a user sends too many too quickly',
      fields: [
        { key: 'maxMessages', label: 'Max messages in window', type: 'number', min: 2, max: 20 },
        { key: 'windowMs', label: 'Window (ms)', type: 'number', min: 1000, max: 60000 },
      ],
    },
    {
      key: 'antiLinks', label: 'Anti-Links', emoji: '🔗',
      description: 'Block external links in messages',
      fields: [],
    },
    {
      key: 'antiInvites', label: 'Anti-Invites', emoji: '📨',
      description: 'Block Discord server invite links',
      fields: [],
    },
    {
      key: 'capsFilter', label: 'Caps Filter', emoji: '🔤',
      description: 'Delete messages with excessive caps lock',
      fields: [
        { key: 'threshold', label: 'Caps threshold (%)', type: 'number', min: 50, max: 100 },
        { key: 'minLength', label: 'Min message length', type: 'number', min: 5, max: 50 },
      ],
    },
    {
      key: 'mentionSpam', label: 'Mention Spam', emoji: '📢',
      description: 'Prevent users from mass-mentioning others',
      fields: [
        { key: 'maxMentions', label: 'Max mentions per message', type: 'number', min: 1, max: 20 },
      ],
    },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        icon={<Bot size={22} />}
        title="Auto Moderation"
        description="Automatically handle spam, links, and content violations"
        action={
          <button onClick={save} disabled={saving} className="btn-primary">
            <Save size={15} />
            {saving ? 'Saving...' : 'Save Changes'}
          </button>
        }
      />

      {/* Master toggle */}
      <div className="card p-5">
        <Toggle
          enabled={settings?.enabled ?? false}
          onChange={(v) => update('enabled', v)}
          label="Enable Auto Moderation"
          description="When disabled, all automod rules are paused"
        />
      </div>

      {/* Module cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {MODULES.map((mod) => (
          <div key={mod.key} className={`card p-5 space-y-4 transition-opacity ${settings?.enabled ? '' : 'opacity-60 pointer-events-none'}`}>
            <Toggle
              enabled={settings?.[mod.key]?.enabled ?? false}
              onChange={(v) => updateNested(mod.key, 'enabled', v)}
              label={`${mod.emoji} ${mod.label}`}
              description={mod.description}
            />
            {settings?.[mod.key]?.enabled && mod.fields.map((field) => (
              <div key={field.key}>
                <label className="text-xs text-text-muted font-medium mb-1.5 block">{field.label}</label>
                <input
                  type={field.type}
                  min={field.min}
                  max={field.max}
                  className="input"
                  value={settings?.[mod.key]?.[field.key] ?? ''}
                  onChange={(e) => updateNested(mod.key, field.key, parseInt(e.target.value))}
                />
              </div>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}
