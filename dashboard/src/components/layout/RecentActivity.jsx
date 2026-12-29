const TYPE_CONFIG = {
  member_join: { emoji: '👋', label: 'Member joined', color: 'text-success' },
  member_leave: { emoji: '🚪', label: 'Member left', color: 'text-warning' },
  member_ban: { emoji: '🔨', label: 'Member banned', color: 'text-error' },
  member_kick: { emoji: '👢', label: 'Member kicked', color: 'text-error' },
  member_timeout: { emoji: '⏰', label: 'Timeout applied', color: 'text-warning' },
  member_warn: { emoji: '⚠️', label: 'Warning issued', color: 'text-warning' },
  ticket_open: { emoji: '🎫', label: 'Ticket opened', color: 'text-cyan' },
  ticket_close: { emoji: '🔒', label: 'Ticket closed', color: 'text-text-muted' },
  giveaway_start: { emoji: '🎉', label: 'Giveaway started', color: 'text-pink' },
  giveaway_end: { emoji: '🏆', label: 'Giveaway ended', color: 'text-primary' },
  message_bulk_delete: { emoji: '🗑️', label: 'Messages cleared', color: 'text-warning' },
  bot_command: { emoji: '🤖', label: 'Bot action', color: 'text-lavender' },
};

function timeAgo(date) {
  const diff = Date.now() - new Date(date).getTime();
  const mins = Math.floor(diff / 60_000);
  if (mins < 1) return 'just now';
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  return `${Math.floor(hrs / 24)}d ago`;
}

export default function RecentActivity({ activities, loading }) {
  if (loading) {
    return (
      <div className="card p-5">
        <div className="h-5 w-32 rounded bg-surface animate-pulse mb-4" />
        {Array.from({ length: 5 }).map((_, i) => (
          <div key={i} className="flex gap-3 mb-3">
            <div className="w-8 h-8 rounded-lg bg-surface animate-pulse" />
            <div className="flex-1 space-y-1.5">
              <div className="h-3 w-3/4 rounded bg-surface animate-pulse" />
              <div className="h-3 w-1/2 rounded bg-surface animate-pulse" />
            </div>
          </div>
        ))}
      </div>
    );
  }

  return (
    <div className="card p-5 h-full">
      <h3 className="section-title mb-4">🕐 Recent Activity</h3>
      {activities.length === 0 ? (
        <p className="text-text-muted text-sm">No recent activity.</p>
      ) : (
        <div className="space-y-3 overflow-y-auto max-h-72">
          {activities.map((activity) => {
            const cfg = TYPE_CONFIG[activity.type] || { emoji: '📋', label: activity.type, color: 'text-text-muted' };
            return (
              <div key={activity._id} className="flex items-start gap-3">
                <div className="w-8 h-8 rounded-lg bg-surface flex items-center justify-center text-sm shrink-0">
                  {cfg.emoji}
                </div>
                <div className="flex-1 min-w-0">
                  <p className={`text-xs font-medium ${cfg.color}`}>{cfg.label}</p>
                  <p className="text-xs text-text-muted truncate">{activity.description}</p>
                </div>
                <span className="text-xs text-text-muted whitespace-nowrap">{timeAgo(activity.createdAt)}</span>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
