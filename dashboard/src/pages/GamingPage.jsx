import { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import { Gamepad2, Save, Zap, Coins } from 'lucide-react';
import { gamingApi } from '../services/api.js';
import { useToast } from '../hooks/useToast.jsx';
import PageHeader from '../components/ui/PageHeader.jsx';
import Toggle from '../components/ui/Toggle.jsx';

export default function GamingPage() {
  const { guildId } = useParams();
  const toast = useToast();
  const [settings, setSettings] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    gamingApi.getSettings(guildId)
      .then((res) => setSettings(res.data))
      .catch(() => toast.error('Failed to load gaming settings'))
      .finally(() => setLoading(false));
  }, [guildId]);

  const save = async () => {
    setSaving(true);
    try {
      const res = await gamingApi.updateSettings(guildId, settings);
      setSettings(res.data);
      toast.success('Gaming settings saved!');
    } catch (err) {
      toast.error(err.response?.data?.error || 'Failed to save settings');
    } finally {
      setSaving(false);
    }
  };

  const update = (key, value) => setSettings((prev) => ({ ...prev, [key]: value }));
  const updateNested = (parent, key, value) => setSettings((prev) => ({
    ...prev,
    [parent]: { ...prev?.[parent], [key]: value },
  }));

  if (loading) return <div className="animate-pulse space-y-4">{Array.from({length:4}).map((_,i)=><div key={i} className="h-24 card rounded-2xl" />)}</div>;

  return (
    <div className="space-y-6">
      <PageHeader
        icon={<Gamepad2 size={22} />}
        title="Gaming Center"
        description="Configure XP, leveling, and coin rewards for games"
        action={
          <button onClick={save} disabled={saving} className="btn-primary">
            <Save size={15} />
            {saving ? 'Saving...' : 'Save Changes'}
          </button>
        }
      />

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* XP Settings */}
        <div className="card p-5 space-y-5">
          <div className="flex items-center gap-2">
            <Zap size={18} className="text-primary" />
            <h3 className="section-title">XP & Leveling</h3>
          </div>

          <Toggle
            enabled={settings?.xpEnabled ?? true}
            onChange={(v) => update('xpEnabled', v)}
            label="Enable XP System"
            description="Award XP for messages and game activity"
          />

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="text-xs text-text-muted font-medium mb-1.5 block">Min XP per message</label>
              <input
                type="number" min="1" max="100"
                className="input"
                value={settings?.xpPerMessage?.min ?? 5}
                onChange={(e) => updateNested('xpPerMessage', 'min', parseInt(e.target.value))}
              />
            </div>
            <div>
              <label className="text-xs text-text-muted font-medium mb-1.5 block">Max XP per message</label>
              <input
                type="number" min="1" max="100"
                className="input"
                value={settings?.xpPerMessage?.max ?? 15}
                onChange={(e) => updateNested('xpPerMessage', 'max', parseInt(e.target.value))}
              />
            </div>
          </div>

          <div>
            <label className="text-xs text-text-muted font-medium mb-1.5 block">XP Cooldown (seconds)</label>
            <input
              type="number" min="0" max="3600"
              className="input"
              value={Math.round((settings?.xpCooldownMs ?? 60000) / 1000)}
              onChange={(e) => update('xpCooldownMs', parseInt(e.target.value) * 1000)}
            />
            <p className="text-xs text-text-muted mt-1">How long before a user can earn XP again (anti-farm)</p>
          </div>
        </div>

        {/* Coin Rewards */}
        <div className="card p-5 space-y-5">
          <div className="flex items-center gap-2">
            <Coins size={18} className="text-pink" />
            <h3 className="section-title">Game Coin Rewards</h3>
          </div>

          <div>
            <label className="text-xs text-text-muted font-medium mb-1.5 block">Win Reward (coins)</label>
            <input
              type="number" min="0" max="10000"
              className="input"
              value={settings?.coinRewards?.win ?? 25}
              onChange={(e) => updateNested('coinRewards', 'win', parseInt(e.target.value))}
            />
          </div>
          <div>
            <label className="text-xs text-text-muted font-medium mb-1.5 block">Draw Reward (coins)</label>
            <input
              type="number" min="0" max="10000"
              className="input"
              value={settings?.coinRewards?.draw ?? 10}
              onChange={(e) => updateNested('coinRewards', 'draw', parseInt(e.target.value))}
            />
          </div>
          <div>
            <label className="text-xs text-text-muted font-medium mb-1.5 block">Loss Reward (coins)</label>
            <input
              type="number" min="0" max="10000"
              className="input"
              value={settings?.coinRewards?.loss ?? 0}
              onChange={(e) => updateNested('coinRewards', 'loss', parseInt(e.target.value))}
            />
          </div>
        </div>
      </div>
    </div>
  );
}
