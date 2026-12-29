import { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import { ScrollText, RefreshCw } from 'lucide-react';
import { guildsApi } from '../services/api.js';
import { useToast } from '../hooks/useToast.jsx';
import PageHeader from '../components/ui/PageHeader.jsx';
import EmptyState from '../components/ui/EmptyState.jsx';

const TYPE_BADGES = {
  member_join: 'badge-success',
  member_leave: 'badge-warning',
  member_ban: 'badge-error',
  member_kick: 'badge-error',
  member_timeout: 'badge-warning',
  member_warn: 'badge-warning',
  ticket_open: 'badge-cyan',
  ticket_close: 'badge-purple',
  giveaway_start: 'badge-pink',
  message_bulk_delete: 'badge-warning',
  bot_command: 'badge-purple',
};

function timeAgo(date) {
  const diff = Date.now() - new Date(date).getTime();
  const mins = Math.floor(diff / 60_000);
  if (mins < 1) return 'Just now';
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  return `${Math.floor(hrs / 24)}d ago`;
}

export default function ServerLogsPage() {
  const { guildId } = useParams();
  const toast = useToast();
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(true);

  const load = () => {
    setLoading(true);
    guildsApi.stats(guildId)
      .then((res) => setLogs(res.data.recentActivity || []))
      .catch(() => toast.error('Failed to load logs'))
      .finally(() => setLoading(false));
  };

  useEffect(load, [guildId]);

  return (
    <div className="space-y-6">
      <PageHeader
        icon={<ScrollText size={22} />}
        title="Server Logs"
        description="Recent server events and bot actions"
        action={
          <button onClick={load} disabled={loading} className="btn-secondary">
            <RefreshCw size={14} className={loading ? 'animate-spin' : ''} />
            Refresh
          </button>
        }
      />

      <div className="card overflow-hidden">
        {loading ? (
          <div className="p-5 space-y-3">
            {Array.from({ length: 8 }).map((_, i) => (
              <div key={i} className="flex items-center gap-4">
                <div className="w-20 h-5 rounded-full bg-surface animate-pulse" />
                <div className="flex-1 h-4 rounded bg-surface animate-pulse" />
                <div className="w-16 h-4 rounded bg-surface animate-pulse" />
              </div>
            ))}
          </div>
        ) : logs.length === 0 ? (
          <EmptyState icon="📋" title="No logs yet" description="Server events will appear here as they happen." />
        ) : (
          <div>
            {logs.map((log) => (
              <div key={log._id} className="table-row flex items-start gap-4 px-5 py-3">
                <span className={`badge mt-0.5 shrink-0 ${TYPE_BADGES[log.type] || 'badge-purple'} capitalize text-xs`}>
                  {log.type.replace(/_/g, ' ')}
                </span>
                <div className="flex-1 min-w-0">
                  <p className="text-sm text-text-primary">{log.description}</p>
                  {log.username && (
                    <p className="text-xs text-text-muted">by {log.username}</p>
                  )}
                </div>
                <span className="text-xs text-text-muted whitespace-nowrap shrink-0">{timeAgo(log.createdAt)}</span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
