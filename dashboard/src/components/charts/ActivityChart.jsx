import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

const CustomTooltip = ({ active, payload, label }) => {
  if (active && payload?.length) {
    return (
      <div className="bg-card border border-border rounded-xl px-4 py-3 shadow-card">
        <p className="text-xs text-text-muted mb-1">{label}</p>
        <p className="text-sm font-bold text-primary">{payload[0].value} events</p>
      </div>
    );
  }
  return null;
};

export default function ActivityChart({ data, loading }) {
  if (loading) {
    return (
      <div className="card p-5">
        <div className="h-5 w-32 rounded bg-surface animate-pulse mb-4" />
        <div className="h-48 rounded-xl bg-surface animate-pulse" />
      </div>
    );
  }

  // Fill in missing days for the last 7 days
  const filled = fillDays(data);

  return (
    <div className="card p-5">
      <h3 className="section-title mb-1">📊 Server Activity</h3>
      <p className="text-xs text-text-muted mb-5">Events logged over the last 7 days</p>
      <ResponsiveContainer width="100%" height={200}>
        <AreaChart data={filled} margin={{ top: 4, right: 4, left: -20, bottom: 0 }}>
          <defs>
            <linearGradient id="colorActivity" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#8B5CF6" stopOpacity={0.3} />
              <stop offset="95%" stopColor="#8B5CF6" stopOpacity={0} />
            </linearGradient>
          </defs>
          <CartesianGrid strokeDasharray="3 3" stroke="#2E2D45" vertical={false} />
          <XAxis
            dataKey="date"
            tick={{ fill: '#A1A1AA', fontSize: 11 }}
            axisLine={false}
            tickLine={false}
            tickFormatter={(v) => v.slice(5)}
          />
          <YAxis
            tick={{ fill: '#A1A1AA', fontSize: 11 }}
            axisLine={false}
            tickLine={false}
            allowDecimals={false}
          />
          <Tooltip content={<CustomTooltip />} />
          <Area
            type="monotone"
            dataKey="count"
            stroke="#8B5CF6"
            strokeWidth={2}
            fill="url(#colorActivity)"
            dot={false}
            activeDot={{ r: 4, fill: '#8B5CF6', stroke: '#C4B5FD', strokeWidth: 2 }}
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}

function fillDays(data) {
  const map = {};
  data.forEach((d) => { map[d._id] = d.count; });

  const days = [];
  for (let i = 6; i >= 0; i--) {
    const d = new Date();
    d.setDate(d.getDate() - i);
    const key = d.toISOString().slice(0, 10);
    days.push({ date: key, count: map[key] ?? 0 });
  }
  return days;
}
