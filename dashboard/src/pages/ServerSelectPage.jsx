import { useNavigate } from 'react-router-dom';
import { Plus, Settings, Users, CheckCircle } from 'lucide-react';
import { useGuilds } from '../hooks/useGuild.js';
import { useAuth } from '../hooks/useAuth.jsx';
import LoadingScreen from '../components/ui/LoadingScreen.jsx';

const CLIENT_ID = import.meta.env.VITE_DISCORD_CLIENT_ID || '1587481707974758575';
const BOT_INVITE_URL = `https://discord.com/api/oauth2/authorize?client_id=${CLIENT_ID}&permissions=8&scope=bot%20applications.commands`;

export default function ServerSelectPage() {
  const { guilds, loading, error } = useGuilds();
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  if (loading) return <LoadingScreen message="Loading your servers..." />;

  const safeGuilds = Array.isArray(guilds) ? guilds : [];
  const botGuilds = safeGuilds.filter((g) => g.hasBot);
  const otherGuilds = safeGuilds.filter((g) => !g.hasBot);

  return (
    <div className="min-h-screen bg-dark bg-mesh flex flex-col">
      {/* Background decorations */}
      <div className="absolute top-0 right-0 w-96 h-96 bg-primary/5 rounded-full blur-3xl" />
      <div className="absolute bottom-0 left-0 w-80 h-80 bg-cyan/5 rounded-full blur-3xl" />

      {/* Header */}
      <header className="relative z-10 flex items-center justify-between px-6 py-4 border-b border-border bg-card/30 backdrop-blur-sm">
        <div className="flex items-center gap-3">
          <img src="/ravix-logo.jpg" alt="RAVIX" className="w-8 h-8 rounded-lg object-cover ring-1 ring-primary/50" />
          <span className="font-brand text-xl text-text-primary">RAVIX</span>
        </div>
        {user && (
          <div className="flex items-center gap-3">
            <img src={user.avatar} className="w-8 h-8 rounded-full object-cover" alt={`${user.username} avatar`} />
            <span className="text-sm text-text-primary hidden sm:block">{user.username}</span>
            <button onClick={logout} className="text-xs text-text-muted hover:text-error transition-colors">
              Sign Out
            </button>
          </div>
        )}
      </header>

      {/* Content */}
      <main className="relative z-10 flex-1 max-w-4xl mx-auto w-full px-6 py-10">
        <div className="text-center mb-10">
          <h1 className="text-3xl font-bold font-heading text-text-primary mb-2">
            Select a Server
          </h1>
          <p className="text-text-muted">
            Choose a server to manage. You need Manage Server permission.
          </p>
        </div>

        {error && (
          <div className="bg-error/10 border border-error/20 rounded-xl p-4 mb-6 text-sm text-error text-center">
            {error}
          </div>
        )}

        {/* Servers with RAVIX */}
        {botGuilds.length > 0 && (
          <div className="mb-8">
            <h2 className="text-sm font-semibold text-text-muted uppercase tracking-wider mb-3">
              Servers with RAVIX
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {botGuilds.map((guild) => (
                <button
                  key={guild.id}
                  onClick={() => navigate(`/dashboard/${guild.id}`)}
                  className="card-hover flex items-center gap-4 p-4 text-left"
                >
                  {guild.icon ? (
                    <img src={guild.icon} className="w-12 h-12 rounded-xl object-cover" alt={`${guild.name} server icon`} />
                  ) : (
                    <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center text-xl font-bold text-primary">
                      {guild.name[0]}
                    </div>
                  )}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <p className="font-semibold text-text-primary truncate">{guild.name}</p>
                      <CheckCircle size={14} className="text-success shrink-0" />
                    </div>
                    <p className="text-xs text-text-muted">Bot active</p>
                  </div>
                  <Settings size={16} className="text-text-muted" />
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Servers without RAVIX */}
        {otherGuilds.length > 0 && (
          <div>
            <h2 className="text-sm font-semibold text-text-muted uppercase tracking-wider mb-3">
              Add RAVIX to a Server
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {otherGuilds.map((guild) => (
                <a
                  key={guild.id}
                  href={`${BOT_INVITE_URL}&guild_id=${guild.id}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="card flex items-center gap-4 p-4 opacity-60 hover:opacity-100 transition-opacity hover:border-primary/30"
                >
                  {guild.icon ? (
                    <img src={guild.icon} className="w-12 h-12 rounded-xl object-cover grayscale" alt={`${guild.name} server icon`} />
                  ) : (
                    <div className="w-12 h-12 rounded-xl bg-surface flex items-center justify-center text-xl font-bold text-text-muted">
                      {guild.name[0]}
                    </div>
                  )}
                  <div className="flex-1 min-w-0">
                    <p className="font-semibold text-text-primary truncate">{guild.name}</p>
                    <p className="text-xs text-text-muted">Click to add RAVIX</p>
                  </div>
                  <Plus size={16} className="text-text-muted" />
                </a>
              ))}
            </div>
          </div>
        )}

        {guilds.length === 0 && !loading && (
          <div className="text-center py-16">
            <div className="text-6xl mb-4">🦊</div>
            <h3 className="text-xl font-bold text-text-primary mb-2">No manageable servers found</h3>
            <p className="text-text-muted mb-6">
              You need Manage Server permission in a Discord server to use the dashboard.
            </p>
            <a href={BOT_INVITE_URL} target="_blank" rel="noopener noreferrer" className="btn-primary inline-flex">
              <Plus size={16} />
              Add RAVIX to a Server
            </a>
          </div>
        )}
      </main>
    </div>
  );
}
