import { useState } from 'react';
import { useParams } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { CheckCircle2, XCircle, Calendar, MessageSquare, BarChart2 } from 'lucide-react';
import { communityApi, unwrapData } from '../services/api.js';
import PageHeader from '../components/ui/PageHeader.jsx';
import EmptyState from '../components/ui/EmptyState.jsx';
import { useToast } from '../hooks/useToast.jsx';

const TABS = [
  { key: 'polls', label: 'Polls', icon: BarChart2 },
  { key: 'suggestions', label: 'Suggestions', icon: MessageSquare },
  { key: 'events', label: 'Events', icon: Calendar },
];

export default function CommunityHubPage() {
  const { guildId } = useParams();
  const [tab, setTab] = useState('polls');
  const queryClient = useQueryClient();
  const toast = useToast();

  const pollsQuery = useQuery({
    queryKey: ['polls', guildId],
    queryFn: () => communityApi.polls(guildId).then(unwrapData),
    enabled: tab === 'polls',
  });

  const suggestionsQuery = useQuery({
    queryKey: ['suggestions', guildId],
    queryFn: () => communityApi.suggestions(guildId).then(unwrapData),
    enabled: tab === 'suggestions',
  });

  const eventsQuery = useQuery({
    queryKey: ['events', guildId],
    queryFn: () => communityApi.events(guildId).then(unwrapData),
    enabled: tab === 'events',
  });

  const reviewMutation = useMutation({
    mutationFn: ({ id, status }) => communityApi.reviewSuggestion(guildId, id, { status }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['suggestions', guildId] });
      toast?.success?.('Suggestion updated');
    },
    onError: () => toast?.error?.('Failed to update suggestion'),
  });

  const polls = pollsQuery.data || [];
  const suggestions = suggestionsQuery.data || [];
  const events = eventsQuery.data || [];

  return (
    <div className="space-y-6">
      <PageHeader
        title="Community Hub"
        description="Manage server polls, suggestions, and scheduled events."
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
            <Icon size={16} />
            {label}
          </button>
        ))}
      </div>

      {tab === 'polls' && (
        <div className="space-y-4">
          {pollsQuery.isLoading ? (
            <div className="h-32 animate-pulse rounded-2xl bg-card" />
          ) : polls.length === 0 ? (
            <EmptyState icon={BarChart2} title="No Polls Yet" description="Create a poll with /poll in Discord." />
          ) : (
            polls.map((poll) => (
              <div key={poll._id} className="card p-5 space-y-2">
                <div className="flex items-center justify-between">
                  <h4 className="font-semibold text-text-primary">{poll.question}</h4>
                  <span className="text-xs px-2 py-0.5 rounded-full bg-surface text-cyan-400">{poll.status}</span>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-sm text-text-muted">
                  {(poll.options || []).map((opt, idx) => (
                    <div key={idx} className="px-3 py-2 rounded-lg bg-surface flex justify-between">
                      <span>{opt.label}</span>
                      <span className="font-semibold text-text-primary">{opt.votes?.length ?? 0}</span>
                    </div>
                  ))}
                </div>
              </div>
            ))
          )}
        </div>
      )}

      {tab === 'suggestions' && (
        <div className="space-y-4">
          {suggestionsQuery.isLoading ? (
            <div className="h-32 animate-pulse rounded-2xl bg-card" />
          ) : suggestions.length === 0 ? (
            <EmptyState icon={MessageSquare} title="No Suggestions Yet" description="Members can submit ideas with /suggest." />
          ) : (
            suggestions.map((s) => (
              <div key={s._id} className="card p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <p className="text-sm font-semibold text-text-primary">{s.content}</p>
                  <p className="text-xs text-text-muted mt-1">
                    By {s.username} • Status: <span className="text-cyan-400">{s.status}</span> • 👍 {s.upvotes?.length ?? 0} / 👎 {s.downvotes?.length ?? 0}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => reviewMutation.mutate({ id: s._id, status: 'approved' })}
                    className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-emerald-500/15 text-emerald-400 text-xs font-semibold hover:bg-emerald-500/25"
                  >
                    <CheckCircle2 size={14} /> Approve
                  </button>
                  <button
                    onClick={() => reviewMutation.mutate({ id: s._id, status: 'denied' })}
                    className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-red-500/15 text-red-400 text-xs font-semibold hover:bg-red-500/25"
                  >
                    <XCircle size={14} /> Reject
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      )}

      {tab === 'events' && (
        <div className="space-y-4">
          {eventsQuery.isLoading ? (
            <div className="h-32 animate-pulse rounded-2xl bg-card" />
          ) : events.length === 0 ? (
            <EmptyState icon={Calendar} title="No Events Scheduled" description="Schedule events with /event create in Discord." />
          ) : (
            events.map((ev) => (
              <div key={ev.eventId || ev._id} className="card p-5">
                <div className="flex items-center justify-between">
                  <h4 className="font-semibold text-text-primary">{ev.title}</h4>
                  <span className="text-xs px-2 py-0.5 rounded-full bg-surface text-primary">{ev.status}</span>
                </div>
                {ev.description && <p className="text-sm text-text-muted mt-1">{ev.description}</p>}
                <p className="text-xs text-text-muted mt-2">
                  Scheduled: {new Date(ev.scheduledAt).toLocaleString()} • Participants: {ev.participants?.length ?? 0}
                </p>
              </div>
            ))
          )}
        </div>
      )}
    </div>
  );
}
