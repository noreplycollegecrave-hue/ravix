import { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import { Gift, RefreshCw, StopCircle } from 'lucide-react';
import { giveawaysApi } from '../services/api.js';
import { useToast } from '../hooks/useToast.jsx';
import PageHeader from '../components/ui/PageHeader.jsx';
import EmptyState from '../components/ui/EmptyState.jsx';

function timeUntil(date) {
  const diff = new Date(date) - Date.now();
  if (diff <= 0) return 'Ended';
  const hours = Math.floor(diff / 3_600_000);
  const mins = Math.floor((diff % 3_600_000) / 60_000);
  if (hours > 24) return `${Math.floor(hours / 24)}d ${hours % 24}h`;
  if (hours > 0) return `${hours}h ${mins}m`;
  return `${mins}m`;
}

export default function GiveawaysPage() {
  const { guildId } = useParams();
  const toast = useToast();
  const [giveaways, setGiveaways] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('active');

  const load = () => {
    setLoading(true);
    giveawaysApi.list(guildId, { status: filter })
      .then((res) => setGiveaways(res.data.giveaways || []))
      .catch(() => toast.error('Failed to load giveaways'))
      .finally(() => setLoading(false));
  };

  useEffect(load, [guildId, filter]);

  const handleAction = async (giveawayId, action) => {
    try {
      await giveawaysApi.update(guildId, giveawayId, { action });
      toast.success(action === 'end' ? 'Giveaway ended.' : 'Winners rerolled!');
      load();
    } catch (err) {
      toast.error(err.response?.data?.error || 'Action failed');
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader
        icon={<Gift size={22} />}
        title="Giveaways"
        description="View and manage server giveaways"
      />

      <div className="flex gap-2">
        {['active', 'ended', 'all'].map((s) => (
          <button key={s} onClick={() => setFilter(s)}
            className={`px-4 py-2 rounded-xl text-sm font-medium capitalize transition-all ${
              filter === s ? 'bg-primary/20 text-primary border border-primary/30' : 'bg-surface text-text-muted border border-border'
            }`}>
            {s}
          </button>
        ))}
      </div>

      <div className="card overflow-hidden">
        {loading ? (
          <div className="p-5 space-y-3">{Array.from({length:4}).map((_,i)=><div key={i} className="h-14 rounded-xl bg-surface animate-pulse" />)}</div>
        ) : giveaways.length === 0 ? (
          <EmptyState icon="🎉" title="No giveaways found" description="Create a giveaway using /giveaway start in Discord." />
        ) : (
          <div>
            {giveaways.map((g) => (
              <div key={g._id} className="table-row flex items-center gap-4 px-5 py-4">
                <div className="w-10 h-10 rounded-xl bg-pink/10 border border-pink/20 flex items-center justify-center text-xl shrink-0">
                  🎉
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-semibold text-text-primary truncate">{g.prize}</p>
                  <p className="text-xs text-text-muted">
                    {g.participants.length} entries • {g.winnerCount} winner(s) •{' '}
                    {g.status === 'active' ? `Ends ${timeUntil(g.endsAt)}` : 'Ended'}
                  </p>
                </div>
                <span className={`badge shrink-0 ${g.status === 'active' ? 'badge-success' : 'badge-error'} capitalize`}>
                  {g.status}
                </span>
                {g.status === 'active' && (
                  <button onClick={() => handleAction(g._id, 'end')} className="btn-secondary text-xs py-1.5">
                    <StopCircle size={13} /> End
                  </button>
                )}
                {g.status === 'ended' && (
                  <button onClick={() => handleAction(g._id, 'reroll')} className="btn-secondary text-xs py-1.5">
                    <RefreshCw size={13} /> Reroll
                  </button>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
