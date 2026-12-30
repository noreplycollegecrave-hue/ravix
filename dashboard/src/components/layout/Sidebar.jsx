import { Link, NavLink } from 'react-router-dom';
import {
  LayoutDashboard,
  Gamepad2,
  Swords,
  Users,
  Trophy,
  Medal,
  Coins,
  Shield,
  ShieldCheck,
  Ticket,
  Gift,
  MessageSquare,
  BarChart3,
  Sparkles,
  CreditCard,
  ScrollText,
  Settings,
  ChevronRight,
  X,
  ArrowLeftRight,
} from 'lucide-react';
import clsx from 'clsx';

const NAV_ITEMS = [
  { label: 'Overview', icon: LayoutDashboard, path: '' },
  { divider: true, label: 'Gaming' },
  { label: 'Gaming Center', icon: Gamepad2, path: '/gaming' },
  { label: 'RAVIX Arena', icon: Swords, path: '/arena' },
  { label: 'Player Management', icon: Users, path: '/players' },
  { label: 'Leaderboards', icon: Trophy, path: '/leaderboard' },
  { label: 'Achievements', icon: Medal, path: '/achievements' },
  { divider: true, label: 'Economy' },
  { label: 'Coins & Shop', icon: Coins, path: '/economy' },
  { divider: true, label: 'Moderation' },
  { label: 'Cases & Rules', icon: Shield, path: '/moderation' },
  { label: 'Auto Moderation', icon: ShieldCheck, path: '/automod' },
  { divider: true, label: 'Community' },
  { label: 'Tickets', icon: Ticket, path: '/tickets' },
  { label: 'Giveaways', icon: Gift, path: '/giveaways' },
  { label: 'Community Hub', icon: MessageSquare, path: '/community' },
  { divider: true, label: 'Server' },
  { label: 'Analytics', icon: BarChart3, path: '/analytics' },
  { label: 'RAVIX AI', icon: Sparkles, path: '/ai' },
  { label: 'Plans & Billing', icon: CreditCard, path: '/pricing' },
  { label: 'Server Logs', icon: ScrollText, path: '/logs' },
  { label: 'Bot Settings', icon: Settings, path: '/settings' },
];

export default function Sidebar({ guildId, guild, open, onClose }) {
  const basePath = `/dashboard/${guildId}`;
  const guildName = guild?.guild?.name;

  return (
    <aside
      aria-label="Primary dashboard navigation"
      className={clsx(
        'fixed lg:relative inset-y-0 left-0 z-30',
        'w-64 flex flex-col bg-card border-r border-border',
        'transition-transform duration-200 ease-out',
        open ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
      )}
    >
      {/* Brand header */}
      <div className="flex items-center justify-between px-5 py-4 border-b border-border">
        <Link to={basePath} className="flex items-center gap-3 rounded-lg focus-visible:outline-none">
          <img
            src="/ravix-logo.jpg"
            alt="RAVIX logo"
            className="w-9 h-9 rounded-xl object-cover ring-1 ring-primary/40"
          />
          <span className="font-brand text-lg tracking-wide text-text-primary">RAVIX</span>
        </Link>
        <button
          type="button"
          onClick={onClose}
          aria-label="Close navigation menu"
          className="lg:hidden p-1.5 rounded-lg text-text-muted hover:text-text-primary hover:bg-surface transition-colors"
        >
          <X size={18} />
        </button>
      </div>

      {/* Active server card */}
      {guild && (
        <div className="px-4 py-3 border-b border-border">
          <div className="flex items-center gap-3">
            {guild.guild?.icon ? (
              <img
                src={`https://cdn.discordapp.com/icons/${guildId}/${guild.guild.icon}.png?size=64`}
                className="w-8 h-8 rounded-lg object-cover shrink-0"
                alt={guildName ? `${guildName} server icon` : 'Server icon'}
              />
            ) : (
              <div
                aria-hidden="true"
                className="w-8 h-8 rounded-lg bg-surface flex items-center justify-center text-xs font-bold text-primary shrink-0"
              >
                {guildName?.[0] ?? '?'}
              </div>
            )}
            <div className="min-w-0">
              <p className="text-sm font-semibold truncate text-text-primary">{guildName}</p>
              <p className="text-xs text-text-muted tabular-nums">
                {guild.guild?.memberCount?.toLocaleString() ?? 0} members
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Navigation links */}
      <nav className="flex-1 overflow-y-auto py-3 px-3 space-y-0.5">
        {NAV_ITEMS.map((item) => {
          if (item.divider) {
            return (
              <div key={`divider-${item.label}`} className="pt-4 pb-1 px-2">
                <p className="text-[11px] font-semibold text-text-muted/80 uppercase tracking-wider">
                  {item.label}
                </p>
              </div>
            );
          }

          const Icon = item.icon;
          const to = `${basePath}${item.path}`;

          return (
            <NavLink
              key={item.path || 'overview'}
              to={to}
              end={item.path === ''}
              onClick={onClose}
              className={({ isActive }) =>
                clsx(
                  'flex items-center gap-3 px-3 py-2 rounded-xl text-sm font-medium transition-colors duration-150',
                  isActive
                    ? 'bg-primary/15 text-lavender border border-primary/25'
                    : 'text-text-muted hover:text-text-primary hover:bg-surface border border-transparent'
                )
              }
            >
              {({ isActive }) => (
                <>
                  <Icon size={16} className={isActive ? 'text-primary shrink-0' : 'shrink-0'} aria-hidden="true" />
                  <span className="truncate">{item.label}</span>
                  {isActive && <ChevronRight size={14} className="ml-auto text-primary/70 shrink-0" aria-hidden="true" />}
                </>
              )}
            </NavLink>
          );
        })}
      </nav>

      {/* Footer */}
      <div className="p-4 border-t border-border">
        <Link
          to="/servers"
          className="flex items-center gap-2 text-xs font-medium text-text-muted hover:text-text-primary transition-colors rounded-lg py-1"
        >
          <ArrowLeftRight size={13} aria-hidden="true" />
          Switch Server
        </Link>
      </div>
    </aside>
  );
}
