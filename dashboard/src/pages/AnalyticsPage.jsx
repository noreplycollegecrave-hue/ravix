import { useState } from 'react';
import { useParams } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import {
  ResponsiveContainer, AreaChart, Area, XAxis, YAxis, Tooltip, CartesianGrid,
} from 'recharts';
import { BarChart3 } from 'lucide-react';
import { guildsApi, unwrapData } from '../services/api.js';
import PageHeader from '../components/ui/PageHeader.jsx';
import EmptyState from '../components/ui/EmptyState.jsx';

const RANGES = [
  { key: '24h', label: '24 Hours' },
  { key: '7d', label: '7 Days' },
  { key: '30d', label: '30 Days' },
];

export default function AnalyticsPage() {
  const { guildId } = useParams();
  const [range, setRange] = useState('7d');

  const { data, isLoading, isError } = useQuery({
    queryKey: ['analytics', guildId, range],
    queryFn: () => guildsApi.analytics(guildId, range).then(unwrapData),
  });

  const chartData = (data?.activityByDay || []).map((d) => ({
    date: d._id,
    events: d.count,
  }));

  return (
    <div className="space-y-6">
      <PageHeader
        title="Analytics"
        description="Real server activity aggregated from stored RAVIX logs."
      />

      <div className="flex items-center gap-2">
        {RANGES.map((r) => (
          <button
            key={r.key}
            onClick={() => setRange(r.key)}
            className={`px-4 py-2 rounded-xl text-sm font-medium transition-colors border ${
              range === r.key
                ? 'bg-primary text-white border-primary'
                : 'bg-card text-text-muted border-border hover:text-text-primary'
            }`}
          >
            {r.label}
          </button>
        ))}
      </div>

      <div className="card p-6">
        <h3 className="text-base font-semibold mb-4 flex items-center gap-2">
          <BarChart3 size={18} className="text-cyan-400" />
          Activity Events ({range})
        </h3>

        {isLoading ? (
          <div className="h-64 animate-pulse rounded-xl bg-surface" />
        ) : isError ? (
          <div className="h-64 flex items-center justify-center text-red-400 text-sm">
            Failed to load analytics data.
          </div>
        ) : chartData.length === 0 ? (
          <EmptyState
            icon={BarChart3}
            title="No Historical Data Yet"
            description="No activity events were recorded in the selected date range."
          />
        ) : (
          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={chartData}>
                <defs>
                  <linearGradient id="ravixActivity" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#8B5CF6" stopOpacity={0.6} />
                    <stop offset="95%" stopColor="#8B5CF6" stopOpacity={0.05} />
                  </linearGradient>
                </defs>
                <CartesianGrid stroke="#302C43" strokeDasharray="3 3" />
                <XAxis dataKey="date" stroke="#A1A1AA" fontSize={12} />
                <YAxis stroke="#A1A1AA" fontSize={12} allowDecimals={false} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#1C1B2B',
                    borderColor: '#302C43',
                    borderRadius: '12px',
                    color: '#F8FAFC',
                  }}
                />
                <Area
                  type="monotone"
                  dataKey="events"
                  stroke="#22D3EE"
                  strokeWidth={2}
                  fillOpacity={1}
                  fill="url(#ravixActivity)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        )}
      </div>
    </div>
  );
}
