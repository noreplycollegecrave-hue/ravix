import { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import { Coins, Save, TrendingUp, Users } from 'lucide-react';
import { economyApi } from '../services/api.js';
import { useToast } from '../hooks/useToast.jsx';
import PageHeader from '../components/ui/PageHeader.jsx';
import Toggle from '../components/ui/Toggle.jsx';

export default function EconomyPage() {
  const { guildId } = useParams();
  const toast = useToast();
  const [settings, setSettings] = useState(null);
  const [wallets, setWallets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    Promise.all([
      economyApi.getSettings(guildId),
      economyApi.wallets(guildId, { limit: 10 }),
    ])
      .then(([settingsRes, walletsRes]) => {
        setSettings(settingsRes.data);
        setWallets(walletsRes.data.wallets || []);
      })
      .catch(() => toast.error('Failed to load economy data'))
      .finally(() => setLoading(false));
  }, [guildId]);

  const save = async () => {
    setSaving(true);
    try {
      await economyApi.updateSettings(guildId, settings);
      toast.success('Economy settings saved!');
    } catch (err) {
      toast.error(err.response?.data?.error || 'Failed to save');
    } finally {
      setSaving(false);
    }
  };

  const update = (key, value) => setSettings((p) => ({ ...p, [key]: value }));

  const symbol = settings?.currencySymbol ?? '🪙';
  const name = settings?.currencyName ?? 'Coins';

  if (loading) return <div className="animate-pulse space-y-4">{Array.from({length:3}).map((_,i)=><div key={i} className="h-32 card rounded-2xl" />)}</div>;

  return (
    <div className="space-y-6">
      <PageHeader
        icon={<Coins size={22} />}
        title="Economy"
        description={`Configure the ${name} system for this server`}
        action={
          <button onClick={save} disabled={saving} className="btn-primary">
            <Save size={15} />
            {saving ? 'Saving...' : 'Save Changes'}
          </button>
        }
      />

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="card p-5 space-y-5">
          <h3 className="section-title">⚙️ General Settings</h3>
          <Toggle
            enabled={settings?.enabled ?? true}
            onChange={(v) => update('enabled', v)}
            label="Enable Economy System"
          />
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="text-xs text-text-muted font-medium mb-1.5 block">Currency Name</label>
              <input className="input" value={settings?.currencyName ?? 'Coins'}
                onChange={(e) => update('currencyName', e.target.value)} />
            </div>
            <div>
              <label className="text-xs text-text-muted font-medium mb-1.5 block">Symbol</label>
              <input className="input" maxLength="5" value={settings?.currencySymbol ?? '🪙'}
                onChange={(e) => update('currencySymbol', e.target.value)} />
            </div>
          </div>
          <div>
            <label className="text-xs text-text-muted font-medium mb-1.5 block">Starting Balance</label>
            <input type="number" min="0" className="input"
              value={settings?.startingBalance ?? 100}
              onChange={(e) => update('startingBalance', parseInt(e.target.value))} />
          </div>
        </div>

        <div className="card p-5 space-y-5">
          <h3 className="section-title">💰 Reward Ranges</h3>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="text-xs text-text-muted font-medium mb-1.5 block">Daily Min</label>
              <input type="number" min="1" className="input" value={settings?.dailyMin ?? 100}
                onChange={(e) => update('dailyMin', parseInt(e.target.value))} />
            </div>
            <div>
              <label className="text-xs text-text-muted font-medium mb-1.5 block">Daily Max</label>
              <input type="number" min="1" className="input" value={settings?.dailyMax ?? 300}
                onChange={(e) => update('dailyMax', parseInt(e.target.value))} />
            </div>
            <div>
              <label className="text-xs text-text-muted font-medium mb-1.5 block">Work Min</label>
              <input type="number" min="1" className="input" value={settings?.workMin ?? 50}
                onChange={(e) => update('workMin', parseInt(e.target.value))} />
            </div>
            <div>
              <label className="text-xs text-text-muted font-medium mb-1.5 block">Work Max</label>
              <input type="number" min="1" className="input" value={settings?.workMax ?? 200}
                onChange={(e) => update('workMax', parseInt(e.target.value))} />
            </div>
          </div>
        </div>
      </div>

      {/* Top wallets */}
      <div className="card overflow-hidden">
        <div className="p-5 border-b border-border flex items-center gap-2">
          <Users size={16} className="text-primary" />
          <h3 className="section-title">Top Wallets</h3>
        </div>
        {wallets.length === 0 ? (
          <p className="p-5 text-text-muted text-sm">No wallets yet.</p>
        ) : (
          <div>
            {wallets.map((wallet, i) => (
              <div key={wallet._id} className="table-row flex items-center gap-4 px-5 py-3">
                <span className="text-sm text-text-muted w-6">#{i + 1}</span>
                <div className="flex-1">
                  <p className="text-sm font-medium text-text-primary">{wallet.username}</p>
                </div>
                <span className="text-sm font-bold font-stat text-pink">
                  {symbol} {wallet.balance.toLocaleString()}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
