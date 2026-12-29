import clsx from 'clsx';

export default function StatCard({ icon: Icon, label, value, change, color = 'purple', loading }) {
  const colorMap = {
    purple: 'text-primary bg-primary/10 border-primary/20',
    cyan: 'text-cyan bg-cyan/10 border-cyan/20',
    pink: 'text-pink bg-pink/10 border-pink/20',
    success: 'text-success bg-success/10 border-success/20',
    warning: 'text-warning bg-warning/10 border-warning/20',
  };

  if (loading) {
    return (
      <div className="stat-card">
        <div className="h-9 w-9 rounded-xl bg-surface animate-pulse" />
        <div className="space-y-2">
          <div className="h-7 w-20 rounded bg-surface animate-pulse" />
          <div className="h-4 w-28 rounded bg-surface animate-pulse" />
        </div>
      </div>
    );
  }

  return (
    <div className="stat-card card-hover">
      <div className={clsx('w-10 h-10 rounded-xl flex items-center justify-center border', colorMap[color])}>
        <Icon size={20} />
      </div>
      <div>
        <div className={clsx('stat-value', `text-${color === 'purple' ? 'primary' : color}`)}>
          {typeof value === 'number' ? value.toLocaleString() : value ?? '—'}
        </div>
        <div className="stat-label">{label}</div>
      </div>
      {change !== undefined && (
        <div className={clsx('text-xs font-medium', change >= 0 ? 'text-success' : 'text-error')}>
          {change >= 0 ? '+' : ''}{change}% from last week
        </div>
      )}
    </div>
  );
}
