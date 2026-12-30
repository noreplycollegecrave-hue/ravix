import { useParams } from 'react-router-dom';
import { Users, Gamepad2, Shield, Coins, Activity } from 'lucide-react';
import { useGuild } from '../hooks/useGuild.js';
import PageHeader from '../components/ui/PageHeader.jsx';
import ActivityChart from '../components/charts/ActivityChart.jsx';
import RecentActivity from '../components/layout/RecentActivity.jsx';

function formatNum(value) {
  return typeof value === 'number' ? value.toLocaleString() : value ?? '—';
}

export default function OverviewPage() {
  const { guildId } = useParams();
  const { guild, stats, loading } = useGuild(guildId);

  const guildData = guild?.guild;
  const guildStats = guild?.guild?.stats;

  const primaryMetrics = [
    { icon: Users, label: 'Members', value: guildData?.memberCount },
    { icon: Gamepad2, label: 'Games played', value: guildStats?.totalGamesPlayed },
    { icon: Coins, label: 'Coins issued', value: guildStats?.totalCoinsDistributed },
    { icon: Shield, label: 'Mod actions', value: guildStats?.totalModerationActions },
  ];

  const secondaryMetrics = [
    { label: 'XP distributed', value: guildStats?.totalXpDistributed },
    { label: 'Active players', value: stats?.activePlayers },
    { label: 'Tickets created', value: guildStats?.totalTickets },
    { label: 'Giveaways run', value: guildStats?.totalGiveaways },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        icon={<Activity size={20} />}
        title="Overview"
        description={guildData?.name ? `Live activity for ${guildData.name}` : 'Server summary'}
      />

      {/* Unified hairline-ruled KPI strip (no rainbow card grid) */}
      <section aria-label="Key server metrics" className="card overflow-hidden">
        <div className="grid grid-cols-2 lg:grid-cols-4 divide-y lg:divide-y-0 lg:divide-x divide-border">
          {primaryMetrics.map(({ icon: Icon, label, value }) => (
            <div key={label} className="p-5">
              <div className="flex items-center justify-between text-text-muted mb-3">
                <span className="text-xs font-medium">{label}</span>
                <Icon size={15} className="text-text-muted/80" aria-hidden="true" />
              </div>
              {loading ? (
                <div className="h-8 w-20 rounded bg-surface animate-pulse" />
              ) : (
                <p className="text-2xl sm:text-3xl font-semibold font-stat tabular-nums tracking-tight text-text-primary">
                  {formatNum(value)}
                </p>
              )}
            </div>
          ))}
        </div>

        <div className="border-t border-border bg-dark/30 grid grid-cols-2 lg:grid-cols-4 divide-y lg:divide-y-0 lg:divide-x divide-border">
          {secondaryMetrics.map(({ label, value }) => (
            <div key={label} className="px-5 py-3 flex items-center justify-between gap-2 text-xs">
              <span className="text-text-muted">{label}</span>
              <span className="font-mono text-text-primary tabular-nums">
                {loading ? '…' : formatNum(value)}
              </span>
            </div>
          ))}
        </div>
      </section>

      {/* Chart + Activity feed */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2">
          <ActivityChart data={stats?.activityByDay ?? []} loading={loading} />
        </div>
        <div>
          <RecentActivity activities={stats?.recentActivity ?? []} loading={loading} />
        </div>
      </div>

      {/* Compact Guild Metadata */}
      {guildData && !loading && (
        <section aria-label="Server status" className="card px-5 py-4">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-xs">
            <div>
              <p className="text-text-muted mb-0.5">Status</p>
              <div className="flex items-center gap-1.5 text-success font-medium">
                <span className="w-1.5 h-1.5 rounded-full bg-success" aria-hidden="true" />
                Online
              </div>
            </div>
            <div>
              <p className="text-text-muted mb-0.5">Bot joined</p>
              <p className="text-text-primary font-medium tabular-nums">
                {guildData.botJoinedAt
                  ? new Date(guildData.botJoinedAt).toLocaleDateString()
                  : '—'}
              </p>
            </div>
            <div>
              <p className="text-text-muted mb-0.5">Guild ID</p>
              <p className="text-text-primary font-mono truncate">{guildId}</p>
            </div>
            <div>
              <p className="text-text-muted mb-0.5">Runtime</p>
              <p className="text-text-primary font-medium">Discord.js v14</p>
            </div>
          </div>
        </section>
      )}
    </div>
  );
}
