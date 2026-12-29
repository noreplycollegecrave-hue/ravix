import { useState } from 'react';
import { useParams } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { Swords, Trophy, Shield, Calendar } from 'lucide-react';
import api, { unwrapData } from '../services/api.js';
import PageHeader from '../components/ui/PageHeader.jsx';
import EmptyState from '../components/ui/EmptyState.jsx';

const TABS = [
  { key: 'tournaments', label: 'Tournaments', icon: Trophy },
  { key: 'rankings', label: 'Ranked', icon: Swords },
  { key: 'clans', label: 'Clans', icon: Shield },
  { key: 'seasons', label: 'Seasons', icon: Calendar },
];

export default function ArenaPage() {
  const { guildId } = useParams();
  const [tab, setTab] = useState('tournaments');

  const query = useQuery({
    queryKey: ['arena', guildId, tab],
    queryFn: () => api.get(`/guilds/${guildId}/arena/${tab}`).then(unwrapData),
  });

  const items = query.data || [];

  return (
    <div className="space-y-6">
      <PageHeader
        icon={<Swords size={22} />}
        title="RAVIX Arena"
        description="Compete. Build Teams. Become Legends."
      />

      <div className="flex flex-wrap gap-2">
        {TABS.map(({ key, label, icon: Icon }) => (
          <button
            key={key}
            onClick={() => setTab(key)}
            className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium border transition-colors ${
              tab === key
                ? 'bg-primary text-white border-primary'
                : 'bg-card text-text-muted border-border hover:text-text-primary'
            }`}
          >
            <Icon size={15} />
            {label}
          </button>
        ))}
      </div>

      {query.isLoading ? (
        <div className="h-32 animate-pulse rounded-2xl bg-card" />
      ) : items.length === 0 ? (
        <EmptyState
          icon={Swords}
          title={`No ${tab} yet`}
          description="Use /tournament, /ranked, or /clan in Discord to get started."
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {items.map((item) => (
            <div key={item._id || item.seasonId} className="card p-5 space-y-1">
              <h4 className="font-semibold text-text-primary">
                {item.name || item.username || item.seasonId}
              </h4>
              {tab === 'tournaments' && (
                <p className="text-xs text-text-muted">
                  {item.gameType?.toUpperCase()} • {item.status} • {item.participants?.length ?? 0}/{item.maxParticipants} players
                </p>
              )}
              {tab === 'rankings' && (
                <p className="text-xs text-cyan-400">
                  {item.rating} Elo • {item.tier} • {item.wins}W / {item.losses}L
                </p>
              )}
              {tab === 'clans' && (
                <p className="text-xs text-text-muted">
                  [{item.tag}] • {item.members?.length ?? 0} members • {item.xp?.toLocaleString?.() ?? 0} XP
                </p>
              )}
              {tab === 'seasons' && (
                <p className="text-xs text-text-muted">
                  Status: {item.status} • Ends {new Date(item.endsAt).toLocaleDateString()}
                </p>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
