import { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import { Shield, Save, AlertTriangle, Clock } from 'lucide-react';
import { moderationApi } from '../services/api.js';
import { useToast } from '../hooks/useToast.jsx';
import PageHeader from '../components/ui/PageHeader.jsx';
import Toggle from '../components/ui/Toggle.jsx';

export default function ModerationPage() {
  const { guildId } = useParams();
  const toast = useToast();
  const [settings, setSettings] = useState(null);
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    Promise.all([
      moderationApi.getSettings(guildId),
      moderationApi.logs(guildId, { limit: 10 }),
    ])
      .then(([settingsRes, logsRes]) => {
        setSettings(settingsRes.data.moderation || {});
        setLogs(logsRes.data.logs || []);
      })
      .catch(() => toast.error('Failed to load moderation data'))
      .finally(() => setLoading(false));
  }, [guildId]);

  const save = async () => {
    setSaving(true);
    try {
      await moderationApi.updateSettings(guildId, settings);
      toast.success('Moderation settings saved!');
    } catch (err) {
      toast.error(err.response?.data?.error || 'Failed to save');
    } finally {
      setSaving(false);
    }
  };

  const update = (key, value) => setSettings((p) => ({ ...p, [key]: value }));

  if (loading) return <div className="animate-pulse space-y-4">{Array.from({length:3}).map((_,i)=><div key={i} className="h-32 card rounded-2xl" />)}</div>;

  return (
    <div className="space-y-6">
      <PageHeader
        icon={<Shield size={22} />}
        title="Moderation"
        description="Configure punishment thresholds and moderation logs"
        action={
          <button onClick={save} disabled={saving} className="btn-primary">
            <Save size={15} />
            {saving ? 'Saving...' : 'Save Changes'}
          </button>
        }
      />

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="card p-5 space-y-5">
          <div className="flex items-center gap-2">
            <AlertTriangle size={18} className="text-warning" />
            <h3 className="section-title">Warning Thresholds</h3>
          </div>
          <Toggle
            enabled={settings?.enabled ?? true}
            onChange={(v) => update('enabled', v)}
            label="Enable Moderation System"
          />
          <div>
            <label className="text-xs text-text-muted font-medium mb-1.5 block">Warnings before Timeout</label>
            <input type="number" min="1" max="20" className="input"
              value={settings?.warnThresholdTimeout ?? 3}
              onChange={(e) => update('warnThresholdTimeout', parseInt(e.target.value))} />
          </div>
          <div>
            <label className="text-xs text-text-muted font-medium mb-1.5 block">Warnings before Ban</label>
            <input type="number" min="1" max="20" className="input"
              value={settings?.warnThresholdBan ?? 5}
              onChange={(e) => update('warnThresholdBan', parseInt(e.target.value))} />
          </div>
          <div>
            <label className="text-xs text-text-muted font-medium mb-1.5 block">Warning Expiry (days, 0 = never)</label>
            <input type="number" min="0" max="365" className="input"
              value={settings?.warnExpiryDays ?? 30}
              onChange={(e) => update('warnExpiryDays', parseInt(e.target.value))} />
          </div>
        </div>

        <div className="card p-5 space-y-4">
          <div className="flex items-center gap-2">
            <Clock size={18} className="text-cyan" />
            <h3 className="section-title">Recent Actions</h3>
          </div>
          {logs.length === 0 ? (
            <p className="text-text-muted text-sm">No recent moderation actions.</p>
          ) : (
            <div className="space-y-2 max-h-64 overflow-y-auto">
              {logs.map((log) => (
                <div key={log._id} className="flex items-center gap-3 py-2 border-b border-border last:border-0">
                  <span className="badge badge-warning capitalize">{log.action}</span>
                  <div className="flex-1 min-w-0">
                    <p className="text-xs text-text-primary truncate">{log.reason}</p>
                    <p className="text-xs text-text-muted">by {log.moderatorUsername}</p>
                  </div>
                  <span className="text-xs text-text-muted whitespace-nowrap">
                    {new Date(log.createdAt).toLocaleDateString()}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
