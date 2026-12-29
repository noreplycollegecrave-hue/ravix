import { NavLink, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard, Gamepad2, Users, Trophy, Coins,
  Shield, Bot, Ticket, Gift, UserCog, MessageSquare,
  Terminal, BarChart3, ScrollText, Settings, ChevronRight,
  X, ExternalLink
} from 'lucide-react';
import clsx from 'clsx';

const NAV_ITEMS = [
  { label: 'Overview', icon: LayoutDashboard, path: '' },
  { divider: true, label: 'Gaming' },
  { label: 'Gaming Center', icon: Gamepad2, path: '/gaming' },
  { label: 'RAVIX Arena', icon: Trophy, path: '/arena' },
  { label: 'Player Management', icon: Users, path: '/players' },
  { label: 'Leaderboards', icon: Trophy, path: '/leaderboard' },
  { label: 'Achievements', icon: Trophy, path: '/achievements' },
  { divider: true, label: 'Economy' },
  { label: 'Economy', icon: Coins, path: '/economy' },
  { divider: true, label: 'Moderation' },
  { label: 'Moderation', icon: Shield, path: '/moderation' },
  { label: 'Auto Moderation', icon: Bot, path: '/automod' },
  { divider: true, label: 'Community' },
  { label: 'Tickets', icon: Ticket, path: '/tickets' },
  { label: 'Giveaways', icon: Gift, path: '/giveaways' },
  { label: 'Community Hub', icon: MessageSquare, path: '/community' },
  { divider: true, label: 'Server' },
  { label: 'Analytics', icon: BarChart3, path: '/analytics' },
  { label: 'RAVIX AI', icon: Bot, path: '/ai' },
  { label: 'Plans & Billing', icon: Coins, path: '/pricing' },
  { label: 'Server Logs', icon: ScrollText, path: '/logs' },
  { label: 'Bot Settings', icon: Settings, path: '/settings' },
];

export default function Sidebar({ guildId, guild, open, onClose }) {
  const basePath = `/dashboard/${guildId}`;

  return (
    <aside
      className={clsx(
        'fixed lg:relative inset-y-0 left-0 z-30',
        'w-64 flex flex-col bg-card border-r border-border',
        'transition-transform duration-300 ease-in-out',
        open ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
      )}
    >
      {/* Logo */}
      <div className="flex items-center justify-between p-5 border-b border-border">
        <div className="flex items-center gap-3">
          <img
            src="/ravix-logo.jpg"
            alt="RAVIX"
            className="w-9 h-9 rounded-xl object-cover shadow-glow-purple ring-1 ring-primary/40"
          />
          <span className="font-brand text-lg text-text-primary">RAVIX</span>
        </div>
        <button onClick={onClose} className="lg:hidden text-text-muted hover:text-text-primary">
          <X size={18} />
        </button>
      </div>

      {/* Guild info */}
      {guild && (
        <div className="px-4 py-3 border-b border-border">
          <div className="flex items-center gap-3">
            {guild.guild?.icon ? (
              <img
                src={`https://cdn.discordapp.com/icons/${guildId}/${guild.guild.icon}.png?size=64`}
                className="w-8 h-8 rounded-lg"
                alt=""
              />
            ) : (
              <div className="w-8 h-8 rounded-lg bg-surface flex items-center justify-center text-xs font-bold text-primary">
                {guild.guild?.name?.[0] ?? '?'}
              </div>
            )}
            <div className="min-w-0">
              <p className="text-sm font-semibold truncate text-text-primary">{guild.guild?.name}</p>
              <p className="text-xs text-text-muted">{guild.guild?.memberCount?.toLocaleString()} members</p>
            </div>
          </div>
        </div>
      )}

      {/* Nav */}
      <nav className="flex-1 overflow-y-auto py-3 px-3 space-y-0.5">
        {NAV_ITEMS.map((item, i) => {
          if (item.divider) {
            return (
              <div key={i} className="pt-4 pb-1 px-2">
                <p className="text-xs font-semibold text-text-muted uppercase tracking-wider">
                  {item.label}
                </p>
              </div>
            );
          }

          const Icon = item.icon;
          const to = `${basePath}${item.path}`;

          return (
            <NavLink
              key={item.path}
              to={to}
              end={item.path === ''}
              onClick={onClose}
              className={({ isActive }) =>
                clsx(
                  'flex items-center gap-3 px-3 py-2 rounded-xl text-sm font-medium transition-all duration-150',
                  isActive
                    ? 'bg-primary/20 text-primary shadow-sm border border-primary/20'
                    : 'text-text-muted hover:text-text-primary hover:bg-surface'
                )
              }
            >
              {({ isActive }) => (
                <>
                  <Icon size={16} className={isActive ? 'text-primary' : ''} />
                  <span>{item.label}</span>
                  {isActive && <ChevronRight size={14} className="ml-auto text-primary/60" />}
                </>
              )}
            </NavLink>
          );
        })}
      </nav>

      {/* Footer */}
      <div className="p-4 border-t border-border">
        <a
          href="/servers"
          className="flex items-center gap-2 text-xs text-text-muted hover:text-text-primary transition-colors"
        >
          <ExternalLink size={13} />
          Switch Server
        </a>
      </div>
    </aside>
  );
}
