import { useParams } from 'react-router-dom';
import { Users, Gamepad2, Shield, Coins, Zap, Trophy, Activity } from 'lucide-react';
import { useGuild } from '../hooks/useGuild.js';
import StatCard from '../components/ui/StatCard.jsx';
import PageHeader from '../components/ui/PageHeader.jsx';
import ActivityChart from '../components/charts/ActivityChart.jsx';
import RecentActivity from '../components/layout/RecentActivity.jsx';

export default function OverviewPage() {
  const { guildId } = useParams();
  const { guild, stats, loading } = useGuild(guildId);

  const guildData = guild?.guild;
  const guildStats = guild?.guild?.stats;

  return (
    <div className="space-y-6">
      <PageHeader
        icon={<Activity size={22} />}
        title="Overview"
        description={`Dashboard for ${guildData?.name ?? 'your server'}`}
      />

      {/* Stat cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          icon={Users}
          label="Total Members"
          value={guildData?.memberCount}
          color="purple"
          loading={loading}
        />
        <StatCard
          icon={Gamepad2}
          label="Games Played"
          value={guildStats?.totalGamesPlayed}
          color="cyan"
          loading={loading}
        />
        <StatCard
          icon={Shield}
          label="Mod Actions"
          value={guildStats?.totalModerationActions}
          color="warning"
          loading={loading}
        />
        <StatCard
          icon={Coins}
          label="Coins Distributed"
          value={guildStats?.totalCoinsDistributed}
          color="pink"
          loading={loading}
        />
        <StatCard
          icon={Zap}
          label="XP Distributed"
          value={guildStats?.totalXpDistributed}
          color="success"
          loading={loading}
        />
        <StatCard
          icon={Trophy}
          label="Active Players"
          value={stats?.activePlayers}
          color="purple"
          loading={loading}
        />
        <StatCard
          icon={Activity}
          label="Tickets Created"
          value={guildStats?.totalTickets}
          color="cyan"
          loading={loading}
        />
        <StatCard
          icon={Gamepad2}
          label="Giveaways Run"
          value={guildStats?.totalGiveaways}
          color="pink"
          loading={loading}
        />
      </div>

      {/* Charts & Activity */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2">
          <ActivityChart data={stats?.activityByDay ?? []} loading={loading} />
        </div>
        <div>
          <RecentActivity activities={stats?.recentActivity ?? []} loading={loading} />
        </div>
      </div>

      {/* Bot info */}
      {guildData && !loading && (
        <div className="card p-5">
          <h3 className="section-title mb-4">🦊 RAVIX Status</h3>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
            <div>
              <p className="text-text-muted">Bot Joined</p>
              <p className="text-text-primary font-medium">
                {guildData.botJoinedAt
                  ? new Date(guildData.botJoinedAt).toLocaleDateString()
                  : '—'}
              </p>
            </div>
            <div>
              <p className="text-text-muted">Status</p>
              <div className="flex items-center gap-1.5">
                <div className="w-1.5 h-1.5 rounded-full bg-success" />
                <p className="text-success font-medium">Online</p>
              </div>
            </div>
            <div>
              <p className="text-text-muted">Guild ID</p>
              <p className="text-text-primary font-mono text-xs">{guildId}</p>
            </div>
            <div>
              <p className="text-text-muted">Platform</p>
              <p className="text-text-primary font-medium">Discord.js v14</p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
