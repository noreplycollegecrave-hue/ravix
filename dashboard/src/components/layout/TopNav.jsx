import { useEffect, useState } from 'react';
import { Menu, LogOut, ChevronDown } from 'lucide-react';
import { useAuth } from '../../hooks/useAuth.jsx';

export default function TopNav({ guild, onMenuClick }) {
  const { user, logout } = useAuth();
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    if (!menuOpen) return undefined;
    const onKeyDown = (e) => {
      if (e.key === 'Escape') setMenuOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [menuOpen]);

  return (
    <header className="flex items-center justify-between px-4 lg:px-6 py-3 border-b border-border bg-card/60 backdrop-blur-sm sticky top-0 z-10">
      {/* Mobile menu button */}
      <button
        type="button"
        onClick={onMenuClick}
        aria-label="Open navigation menu"
        className="lg:hidden text-text-muted hover:text-text-primary p-1.5 rounded-lg hover:bg-surface transition-colors"
      >
        <Menu size={20} aria-hidden="true" />
      </button>

      {/* Breadcrumb */}
      <nav aria-label="Breadcrumb" className="hidden lg:flex items-center gap-2 text-sm min-w-0">
        <span className="text-text-muted">Dashboard</span>
        {guild?.guild?.name && (
          <>
            <span className="text-border" aria-hidden="true">/</span>
            <span className="text-text-primary font-medium truncate">{guild.guild.name}</span>
          </>
        )}
      </nav>

      <div className="flex-1 lg:flex-none" />

      {/* Right controls */}
      <div className="flex items-center gap-3">
        <div role="status" className="hidden sm:flex items-center gap-1.5 text-xs">
          <span className="w-1.5 h-1.5 rounded-full bg-success" aria-hidden="true" />
          <span className="text-text-muted">Online</span>
        </div>

        {user && (
          <div className="relative">
            <button
              type="button"
              onClick={() => setMenuOpen((prev) => !prev)}
              aria-expanded={menuOpen}
              aria-haspopup="menu"
              aria-label="Open account menu"
              className="flex items-center gap-2.5 pl-2 pr-2.5 py-1.5 rounded-xl hover:bg-surface transition-colors border border-transparent hover:border-border"
            >
              <img
                src={user.avatar}
                alt={`${user.username} avatar`}
                className="w-7 h-7 rounded-full object-cover"
              />
              <span className="hidden sm:block text-sm font-medium text-text-primary max-w-[140px] truncate">
                {user.username}
              </span>
              <ChevronDown size={14} className="text-text-muted" aria-hidden="true" />
            </button>

            {menuOpen && (
              <>
                <div className="fixed inset-0 z-10" onClick={() => setMenuOpen(false)} aria-hidden="true" />
                <div
                  role="menu"
                  className="absolute right-0 top-full mt-2 w-52 card shadow-lg z-20 py-1 overflow-hidden"
                >
                  <div className="px-4 py-2.5 border-b border-border">
                    <p className="text-sm font-semibold text-text-primary truncate">{user.username}</p>
                    {user.email && (
                      <p className="text-xs text-text-muted truncate">{user.email}</p>
                    )}
                  </div>
                  <button
                    type="button"
                    role="menuitem"
                    onClick={() => {
                      setMenuOpen(false);
                      logout();
                    }}
                    className="flex items-center gap-2.5 w-full px-4 py-2.5 text-sm text-error hover:bg-error/10 transition-colors"
                  >
                    <LogOut size={14} aria-hidden="true" />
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
