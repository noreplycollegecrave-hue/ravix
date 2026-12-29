import { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import { Ticket, Save, Plus, X } from 'lucide-react';
import { ticketsApi } from '../services/api.js';
import { useToast } from '../hooks/useToast.jsx';
import PageHeader from '../components/ui/PageHeader.jsx';
import Toggle from '../components/ui/Toggle.jsx';
import EmptyState from '../components/ui/EmptyState.jsx';

export default function TicketsPage() {
  const { guildId } = useParams();
  const toast = useToast();
  const [tickets, setTickets] = useState([]);
  const [settings, setSettings] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    Promise.all([
      ticketsApi.list(guildId, { limit: 20 }),
      ticketsApi.getSettings(guildId),
    ])
      .then(([ticketsRes, settingsRes]) => {
        setTickets(ticketsRes.data.tickets || []);
        setSettings(settingsRes.data || {});
      })
      .catch(() => toast.error('Failed to load tickets'))
      .finally(() => setLoading(false));
  }, [guildId]);

  const saveSettings = async () => {
    setSaving(true);
    try {
      await ticketsApi.updateSettings(guildId, settings);
      toast.success('Ticket settings saved!');
    } catch (err) {
      toast.error('Failed to save settings');
    } finally {
      setSaving(false);
    }
  };

  const STATUS_BADGE = {
    open: 'badge-success',
    closed: 'badge-error',
    resolved: 'badge-cyan',
  };

  if (loading) return <div className="animate-pulse space-y-4">{Array.from({length:3}).map((_,i)=><div key={i} className="h-24 card rounded-2xl" />)}</div>;

  return (
    <div className="space-y-6">
      <PageHeader
        icon={<Ticket size={22} />}
        title="Tickets"
        description="Manage support tickets and categories"
        action={
          <button onClick={saveSettings} disabled={saving} className="btn-primary">
            <Save size={15} />
            {saving ? 'Saving...' : 'Save Settings'}
          </button>
        }
      />

      {/* Settings */}
      <div className="card p-5 space-y-4">
        <h3 className="section-title">⚙️ Ticket Settings</h3>
        <Toggle
          enabled={settings?.enabled ?? false}
          onChange={(v) => setSettings((p) => ({ ...p, enabled: v }))}
          label="Enable Ticket System"
        />
        <div>
          <label className="text-xs text-text-muted font-medium mb-1.5 block">Max open tickets per user</label>
          <input type="number" min="1" max="10" className="input w-32"
            value={settings?.maxOpenPerUser ?? 1}
            onChange={(e) => setSettings((p) => ({ ...p, maxOpenPerUser: parseInt(e.target.value) }))} />
        </div>
      </div>

      {/* Ticket list */}
      <div className="card overflow-hidden">
        <div className="p-5 border-b border-border flex items-center justify-between">
          <h3 className="section-title">Recent Tickets</h3>
          <div className="flex gap-2 text-xs">
            <span className="badge badge-success">{tickets.filter((t) => t.status === 'open').length} Open</span>
            <span className="badge badge-error">{tickets.filter((t) => t.status === 'closed').length} Closed</span>
          </div>
        </div>

        {tickets.length === 0 ? (
          <EmptyState icon="🎫" title="No tickets yet" description="Tickets appear here when users create them using the bot." />
        ) : (
          <div>
            {tickets.map((ticket) => (
              <div key={ticket._id} className="table-row flex items-center gap-4 px-5 py-3">
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-text-primary">{ticket.ticketId}</p>
                  <p className="text-xs text-text-muted">by {ticket.username} • {ticket.categoryName}</p>
                </div>
                <span className={`badge ${STATUS_BADGE[ticket.status] || 'badge-purple'} capitalize`}>
                  {ticket.status}
                </span>
                <span className="text-xs text-text-muted whitespace-nowrap">
                  {new Date(ticket.createdAt).toLocaleDateString()}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
