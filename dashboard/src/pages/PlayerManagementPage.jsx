import { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import { Users, Search } from 'lucide-react';
import { gamingApi } from '../services/api.js';
import { useToast } from '../hooks/useToast.jsx';
import PageHeader from '../components/ui/PageHeader.jsx';
import EmptyState from '../components/ui/EmptyState.jsx';

export default function PlayerManagementPage() {
  const { guildId } = useParams();
  const toast = useToast();
  const [data, setData] = useState(null);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);

  useEffect(() => {
    setLoading(true);
    const params = { page, limit: 20 };
    if (search) params.search = search;
    gamingApi.players(guildId, params)
      .then((res) => setData(res.data))
      .catch(() => toast.error('Failed to load players'))
      .finally(() => setLoading(false));
  }, [guildId, page, search]);

  return (
    <div className="space-y-6">
      <PageHeader icon={<Users size={22} />} title="Player Management" description="View and search all players" />

      <div className="flex gap-3">
        <div className="relative flex-1 max-w-sm">
          <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-text-muted" />
          <input
            className="input pl-9"
            placeholder="Search players..."
            value={search}
            onChange={(e) => { setSearch(e.target.value); setPage(1); }}
          />
        </div>
      </div>

      <div className="card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-border text-left">
                <th className="table-cell text-text-muted font-medium">Player</th>
                <th className="table-cell text-text-muted font-medium">Level</th>
                <th className="table-cell text-text-muted font-medium">XP</th>
                <th className="table-cell text-text-muted font-medium">Games</th>
                <th className="table-cell text-text-muted font-medium">Wins</th>
                <th className="table-cell text-text-muted font-medium">Win Rate</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                Array.from({ length: 10 }).map((_, i) => (
                  <tr key={i} className="border-b border-border">
                    {Array.from({ length: 6 }).map((_, j) => (
                      <td key={j} className="table-cell">
                        <div className="h-4 rounded bg-surface animate-pulse" />
                      </td>
                    ))}
                  </tr>
                ))
              ) : !data?.players?.length ? (
                <tr>
                  <td colSpan={6}>
                    <EmptyState icon="👾" title="No players found" description="Players appear after they interact with the bot." />
                  </td>
                </tr>
              ) : (
                data.players.map((player) => {
                  const winRate = player.gamesPlayed > 0
                    ? ((player.gamesWon / player.gamesPlayed) * 100).toFixed(1)
                    : '0.0';
                  return (
                    <tr key={player._id} className="table-row">
                      <td className="table-cell">
                        <div className="flex items-center gap-3">
                          <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center text-xs font-bold text-primary">
                            {player.username[0]?.toUpperCase()}
                          </div>
                          <span className="font-medium text-text-primary">{player.username}</span>
                        </div>
                      </td>
                      <td className="table-cell font-stat text-primary font-bold">{player.level ?? 0}</td>
                      <td className="table-cell font-stat text-lavender">{player.totalXp?.toLocaleString() ?? 0}</td>
                      <td className="table-cell text-text-muted">{player.gamesPlayed}</td>
                      <td className="table-cell text-success font-medium">{player.gamesWon}</td>
                      <td className="table-cell">
                        <span className={`font-medium ${parseFloat(winRate) >= 50 ? 'text-success' : 'text-text-muted'}`}>
                          {winRate}%
                        </span>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        {data && data.pages > 1 && (
          <div className="flex items-center justify-between p-4 border-t border-border">
            <span className="text-xs text-text-muted">{data.total} total players</span>
            <div className="flex gap-2">
              <button disabled={page <= 1} onClick={() => setPage((p) => p - 1)} className="btn-secondary text-xs py-1.5 disabled:opacity-40">
                Previous
              </button>
              <span className="text-xs text-text-muted self-center">Page {page} / {data.pages}</span>
              <button disabled={page >= data.pages} onClick={() => setPage((p) => p + 1)} className="btn-secondary text-xs py-1.5 disabled:opacity-40">
                Next
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
