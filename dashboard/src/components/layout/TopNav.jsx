import { useState } from 'react';
import { Menu, Bell, LogOut, User, ChevronDown } from 'lucide-react';
import { useAuth } from '../../hooks/useAuth.jsx';
import clsx from 'clsx';

export default function TopNav({ guild, onMenuClick }) {
  const { user, logout } = useAuth();
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <header className="flex items-center justify-between px-4 lg:px-6 py-3 border-b border-border bg-card/50 backdrop-blur-sm sticky top-0 z-10">
      {/* Mobile menu button */}
      <button
        onClick={onMenuClick}
        className="lg:hidden text-text-muted hover:text-text-primary p-1.5 rounded-lg hover:bg-surface transition-colors"
      >
        <Menu size={20} />
      </button>

      {/* Breadcrumb */}
      <div className="hidden lg:flex items-center gap-2 text-sm">
        <span className="text-text-muted">Dashboard</span>
        {guild?.guild?.name && (
          <>
            <span className="text-border">/</span>
            <span className="text-text-primary font-medium">{guild.guild.name}</span>
          </>
        )}
      </div>

      <div className="flex-1 lg:flex-none" />

      {/* Right side */}
      <div className="flex items-center gap-3">
        {/* Bot status indicator */}
        <div className="hidden sm:flex items-center gap-1.5 text-xs">
          <div className="w-1.5 h-1.5 rounded-full bg-success animate-pulse" />
          <span className="text-text-muted">Online</span>
        </div>

        {/* User menu */}
        {user && (
          <div className="relative">
            <button
              onClick={() => setMenuOpen(!menuOpen)}
              className="flex items-center gap-2.5 pl-2.5 pr-3 py-1.5 rounded-xl hover:bg-surface transition-colors border border-transparent hover:border-border"
            >
              <img
                src={user.avatar}
                alt={user.username}
                className="w-7 h-7 rounded-full"
              />
              <span className="hidden sm:block text-sm font-medium text-text-primary">
                {user.username}
              </span>
              <ChevronDown size={14} className="text-text-muted" />
            </button>

            {menuOpen && (
              <>
                <div className="fixed inset-0 z-10" onClick={() => setMenuOpen(false)} />
                <div className="absolute right-0 top-full mt-2 w-48 card shadow-lg z-20 py-1 overflow-hidden">
                  <div className="px-4 py-2.5 border-b border-border">
                    <p className="text-sm font-semibold text-text-primary">{user.username}</p>
                    <p className="text-xs text-text-muted">{user.email}</p>
                  </div>
                  <button
                    onClick={() => { setMenuOpen(false); logout(); }}
                    className="flex items-center gap-2.5 w-full px-4 py-2.5 text-sm text-error hover:bg-error/10 transition-colors"
                  >
                    <LogOut size={14} />
                    Sign Out
                  </button>
                </div>
              </>
            )}
          </div>
        )}
      </div>
    </header>
  );
}
