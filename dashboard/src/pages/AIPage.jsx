import { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import { Sparkles, Save, BookOpen, BarChart3 } from 'lucide-react';
import api, { unwrapData } from '../services/api.js';
import { useToast } from '../hooks/useToast.jsx';
import PageHeader from '../components/ui/PageHeader.jsx';
import Toggle from '../components/ui/Toggle.jsx';

export default function AIPage() {
  const { guildId } = useParams();
  const toast = useToast();
  const [config, setConfig] = useState(null);
  const [usage, setUsage] = useState(null);
  const [docs, setDocs] = useState([]);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    Promise.all([
      api.get(`/guilds/${guildId}/ai/config`).then(unwrapData),
      api.get(`/guilds/${guildId}/ai/usage`).then(unwrapData),
      api.get(`/guilds/${guildId}/ai/knowledge`).then(unwrapData),
    ])
      .then(([c, u, d]) => {
        setConfig(c || {});
        setUsage(u || {});
        setDocs(Array.isArray(d) ? d : []);
      })
      .catch(() => toast.error('Failed to load AI configuration'));
  }, [guildId]);

  const save = async () => {
    setSaving(true);
    try {
      const res = await api.patch(`/guilds/${guildId}/ai/config`, {
        enabled: Boolean(config?.enabled),
        personality: config?.personality ?? 'friendly',
        language: config?.language ?? 'en',
        moderationAdvisoryEnabled: Boolean(config?.moderationAdvisoryEnabled),
        dailyTokenLimit: Number(config?.dailyTokenLimit ?? 50000),
      });
      setConfig((prev) => ({ ...prev, ...(unwrapData(res) || {}) }));
      toast.success('AI settings saved!');
    } catch {
      toast.error('Failed to save AI settings');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader
        icon={<Sparkles size={22} />}
        title="RAVIX AI"
        description="Your Smartest Gaming Companion — configurable, advisory, and privacy-conscious."
        action={
          <button onClick={save} disabled={saving} className="btn-primary">
            <Save size={15} /> {saving ? 'Saving...' : 'Save Settings'}
          </button>
        }
      />

      {config && !config.providerConfigured && (
        <div className="p-4 rounded-xl bg-amber-500/10 border border-amber-500/30 text-xs text-amber-300">
          No AI provider API key is configured on the server (`AI_PROVIDER` / `AI_API_KEY`). Core bot, gaming, moderation, and dashboard features continue working normally.
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="card p-5">
          <p className="text-xs text-text-muted flex items-center gap-1.5"><BarChart3 size={14} /> 30d Requests</p>
          <p className="text-2xl font-bold mt-1">{usage?.requests ?? 0}</p>
        </div>
        <div className="card p-5">
          <p className="text-xs text-text-muted">30d Tokens</p>
          <p className="text-2xl font-bold mt-1">{((usage?.inputTokens ?? 0) + (usage?.outputTokens ?? 0)).toLocaleString()}</p>
        </div>
        <div className="card p-5">
          <p className="text-xs text-text-muted flex items-center gap-1.5"><BookOpen size={14} /> Knowledge Docs</p>
          <p className="text-2xl font-bold mt-1">{docs.length}</p>
        </div>
      </div>

      <div className="card p-6 space-y-4">
        <h3 className="section-title">Assistant Settings</h3>
        <Toggle
          enabled={Boolean(config?.enabled)}
          onChange={(v) => setConfig((p) => ({ ...p, enabled: v }))}
          label="Enable RAVIX AI in this server"
        />
        <Toggle
          enabled={Boolean(config?.moderationAdvisoryEnabled)}
          onChange={(v) => setConfig((p) => ({ ...p, moderationAdvisoryEnabled: v }))}
          label="Advisory AI Moderation"
          description="Flags suspicious messages for human review (never auto-bans)."
        />
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div>
            <label className="text-xs text-text-muted block mb-1">Personality</label>
            <select
              className="input"
              value={config?.personality ?? 'friendly'}
              onChange={(e) => setConfig((p) => ({ ...p, personality: e.target.value }))}
            >
              <option value="friendly">Friendly</option>
              <option value="cute">Cute</option>
              <option value="professional">Professional</option>
              <option value="gaming_expert">Gaming Expert</option>
              <option value="community">Community</option>
              <option value="concise">Concise</option>
            </select>
          </div>
          <div>
            <label className="text-xs text-text-muted block mb-1">Language</label>
            <input
              className="input"
              value={config?.language ?? 'en'}
              onChange={(e) => setConfig((p) => ({ ...p, language: e.target.value }))}
            />
          </div>
          <div>
            <label className="text-xs text-text-muted block mb-1">Daily Token Limit</label>
            <input
              type="number"
              className="input"
              value={config?.dailyTokenLimit ?? 50000}
              onChange={(e) => setConfig((p) => ({ ...p, dailyTokenLimit: Number(e.target.value) }))}
            />
          </div>
        </div>
      </div>
    </div>
  );
}
