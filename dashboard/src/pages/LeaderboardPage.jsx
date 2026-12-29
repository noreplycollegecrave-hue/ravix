import { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import { Trophy, Star, Award } from 'lucide-react';
import { gamingApi } from '../services/api.js';
import PageHeader from '../components/ui/PageHeader.jsx';
import EmptyState from '../components/ui/EmptyState.jsx';

const MEDALS = ['🥇', '🥈', '🥉'];
const TYPES = [
  { value: 'xp', label: '⭐ XP / Levels' },
  { value: 'wins', label: '🏆 Most Wins' },
];

export default function LeaderboardPage() {
  const { guildId } = useParams();
  const [type, setType] = useState('xp');
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    gamingApi.leaderboard(guildId, { type, limit: 20 })
      .then((res) => setData(res.data))
      .finally(() => setLoading(false));
  }, [guildId, type]);

  return (
    <div className="space-y-6">
      <PageHeader
        icon={<Trophy size={22} />}
        title="Leaderboards"
        description="Top players in this server"
      />

      {/* Type tabs */}
      <div className="flex gap-2">
        {TYPES.map((t) => (
          <button
            key={t.value}
            onClick={() => setType(t.value)}
            className={`px-4 py-2 rounded-xl text-sm font-medium transition-all ${
              type === t.value
                ? 'bg-primary/20 text-primary border border-primary/30'
                : 'bg-surface text-text-muted hover:text-text-primary border border-border'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      <div className="card overflow-hidden">
        {loading ? (
          <div className="p-5 space-y-3">
            {Array.from({ length: 10 }).map((_, i) => (
              <div key={i} className="flex items-center gap-4">
                <div className="w-8 h-5 rounded bg-surface animate-pulse" />
                <div className="w-8 h-8 rounded-full bg-surface animate-pulse" />
                <div className="flex-1 h-4 rounded bg-surface animate-pulse" />
                <div className="w-20 h-4 rounded bg-surface animate-pulse" />
              </div>
            ))}
          </div>
        ) : !data?.players?.length ? (
          <EmptyState icon="🏆" title="No players yet" description="Players appear here after they play games or earn XP." />
        ) : (
          <div>
            {data.players.map((player, i) => (
              <div key={player._id} className="table-row flex items-center gap-4 px-5 py-3">
                <span className="text-lg w-8 text-center shrink-0">
                  {MEDALS[i] ?? <span className="text-sm font-bold text-text-muted">#{i + 1}</span>}
                </span>
                <div className="w-9 h-9 rounded-full bg-primary/10 border border-primary/20 flex items-center justify-center text-sm font-bold text-primary shrink-0">
                  {player.username[0]?.toUpperCase()}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-semibold text-text-primary truncate">{player.username}</p>
                  <p className="text-xs text-text-muted">
                    {type === 'wins'
                      ? `${player.gamesWon} wins / ${player.gamesPlayed} games`
                      : `Level ${player.level ?? 0}`}
                  </p>
                </div>
                <div className="text-right shrink-0">
                  <p className="text-sm font-bold font-stat text-primary">
                    {type === 'wins'
                      ? `${player.gamesWon} W`
                      : `${player.totalXp?.toLocaleString()} XP`}
                  </p>
                  {type === 'xp' && (
                    <p className="text-xs text-text-muted">
                      {player.gamesPlayed} games
                    </p>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
