import { Link } from 'react-router-dom';
import {
  ArrowRight,
  ArrowUpRight,
  Terminal,
  Shield,
  Coins,
  Gamepad2,
  Ticket,
  BarChart3,
} from 'lucide-react';

const CLIENT_ID = import.meta.env.VITE_DISCORD_CLIENT_ID || '1587481707974758575';
const BOT_INVITE_URL = `https://discord.com/api/oauth2/authorize?client_id=${CLIENT_ID}&permissions=8&scope=bot%20applications.commands`;

const CAPABILITIES = [
  {
    icon: Gamepad2,
    label: 'Games & Arena',
    detail: 'Multiplayer matches, ranked Elo, tournaments, clans, and seasonal battle passes persisted in MongoDB.',
  },
  {
    icon: Coins,
    label: 'Server Economy',
    detail: 'Atomic coin transfers, daily and weekly streaks, work rewards, inventory, and a full transaction ledger.',
  },
  {
    icon: Shield,
    label: 'Moderation & Safety',
    detail: 'Escalating warnings, AutoMod filters, anti-raid locks, role-hierarchy checks, and audit logs.',
  },
  {
    icon: Ticket,
    label: 'Community Workflows',
    detail: 'Private tickets with transcripts, giveaways, polls, suggestions, welcome cards, and scheduled events.',
  },
  {
    icon: Terminal,
    label: 'Smart AI Companion',
    detail: 'Per-server knowledge base, moderation assistance, command help, and configurable conversation memory.',
  },
  {
    icon: BarChart3,
    label: 'Live Control Panel',
    detail: 'Configure every module in the browser with Discord OAuth2 guild isolation and Socket.IO updates.',
  },
];

const COMMANDS = [
  { cmd: '/tictactoe', desc: '3×3 board against a friend or RAVIX bot' },
  { cmd: '/rps', desc: 'Best-of match with live button controls' },
  { cmd: '/quiz', desc: 'Timed trivia across gaming and general topics' },
  { cmd: '/tournament', desc: 'Single, double-elim, and round-robin brackets' },
  { cmd: '/daily', desc: 'Streak rewards with atomic coin deposits' },
  { cmd: '/help', desc: 'Interactive category browser and quick actions' },
];

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-[#0B0B0F] text-[#EDEDEF] selection:bg-[#8B5CF6]/30 selection:text-white">
      {/* Top Bar */}
      <header className="sticky top-0 z-20 bg-[#0B0B0F]/85 backdrop-blur-md border-b border-[#1E1E29]">
        <div className="max-w-6xl mx-auto px-6 h-16 flex items-center justify-between">
          <Link to="/" className="flex items-center gap-2.5">
            <img
              src="/ravix-logo.jpg"
              alt="RAVIX logo"
              className="w-7 h-7 rounded-lg object-cover border border-[#2A2A3B]"
            />
            <span className="font-heading text-base font-semibold tracking-tight text-white">
              RAVIX
            </span>
          </Link>

          <nav aria-label="Primary" className="hidden md:flex items-center gap-7 text-sm text-[#8E8EA0]">
            <a href="#capabilities" className="hover:text-white transition-colors">Capabilities</a>
            <a href="#commands" className="hover:text-white transition-colors">Commands</a>
            <Link to="/servers" className="hover:text-white transition-colors">Dashboard</Link>
          </nav>

          <div className="flex items-center gap-2.5">
            <Link
              to="/login"
              className="px-3.5 py-1.5 rounded-lg text-sm font-medium text-[#EDEDEF] border border-[#242433] hover:border-[#3A3A52] hover:bg-[#14141C] transition-colors"
            >
              Sign in
            </Link>
            <a
              href={BOT_INVITE_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="hidden sm:inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-sm font-medium bg-[#8B5CF6] hover:bg-[#7C3AED] text-white transition-colors"
            >
              Add Bot
              <ArrowUpRight size={14} aria-hidden="true" />
            </a>
          </div>
        </div>
      </header>

      {/* Split Editorial Hero */}
      <section className="max-w-6xl mx-auto px-6 pt-16 pb-20 lg:pt-24 lg:pb-24">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-10 items-center">
          <div className="lg:col-span-7">
            <p className="text-xs font-mono uppercase tracking-[0.16em] text-[#A78BFA] mb-5">
              Discord Bot &amp; Web Control Panel
            </p>
            <h1 className="font-heading text-4xl sm:text-5xl lg:text-[3.5rem] font-semibold leading-[1.08] tracking-[-0.025em] text-white mb-6">
              Run games, economy, and moderation from one bot.
            </h1>
            <p className="text-base sm:text-lg text-[#8E8EA0] leading-relaxed max-w-xl mb-9">
              RAVIX pairs a fast Discord.js v14 bot with a real-time management dashboard—built for active gaming servers that outgrew five separate bots.
            </p>

            <div className="flex flex-wrap items-center gap-3">
              <a
                href={BOT_INVITE_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#8B5CF6] hover:bg-[#7C3AED] text-white text-sm font-medium transition-colors"
              >
                Invite to Discord
                <ArrowRight size={15} aria-hidden="true" />
              </a>
              <Link
                to="/login"
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg border border-[#242433] bg-[#12121A] hover:border-[#3A3A52] text-[#EDEDEF] text-sm font-medium transition-colors"
              >
                Open Dashboard
              </Link>
            </div>

            <div className="mt-10 pt-6 border-t border-[#1E1E29] flex flex-wrap gap-x-8 gap-y-3 text-xs text-[#8E8EA0] font-mono">
              <span>64 slash commands</span>
              <span>Discord.js v14</span>
              <span>US-East low latency</span>
              <span>Guild-isolated OAuth2</span>
            </div>
          </div>

          {/* Crisp Discord-style product preview card */}
          <div className="lg:col-span-5">
            <div className="rounded-xl border border-[#242433] bg-[#12121A] overflow-hidden">
              <div className="flex items-center justify-between px-4 py-3 border-b border-[#1E1E29] bg-[#0F0F16]">
                <span className="text-xs font-mono text-[#8E8EA0]">#ravix-bot</span>
                <span className="inline-flex items-center gap-1.5 text-[11px] font-mono text-[#22C55E]">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#22C55E]" aria-hidden="true" />
                  online
                </span>
              </div>

              <div className="p-5 space-y-4">
                <div className="rounded-lg bg-[#161620] border border-[#242433] border-l-2 border-l-[#8B5CF6] p-4 space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold tracking-wide text-[#EDEDEF]">
                      RAVIX · HELP CENTER
                    </span>
                    <span className="text-[11px] font-mono text-[#8E8EA0]">v1.0</span>
                  </div>
                  <p className="text-xs text-[#8E8EA0] leading-relaxed">
                    Your gaming and server companion. Pick a category below to browse commands.
                  </p>
                  <div className="grid grid-cols-2 gap-2 pt-1 text-xs font-mono">
                    <div className="rounded-md bg-[#0E0E15] border border-[#222230] px-2.5 py-2 flex justify-between">
                      <span className="text-[#C4B5FD]">Gaming</span>
                      <span className="text-[#6B6B80]">10</span>
                    </div>
                    <div className="rounded-md bg-[#0E0E15] border border-[#222230] px-2.5 py-2 flex justify-between">
                      <span className="text-[#C4B5FD]">Economy</span>
                      <span className="text-[#6B6B80]">9</span>
                    </div>
                    <div className="rounded-md bg-[#0E0E15] border border-[#222230] px-2.5 py-2 flex justify-between">
                      <span className="text-[#C4B5FD]">Moderation</span>
                      <span className="text-[#6B6B80]">14</span>
                    </div>
                    <div className="rounded-md bg-[#0E0E15] border border-[#222230] px-2.5 py-2 flex justify-between">
                      <span className="text-[#C4B5FD]">Arena</span>
                      <span className="text-[#6B6B80]">4</span>
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-2 text-xs">
                  <span className="px-3 py-1.5 rounded-md bg-[#5865F2] text-white font-medium">
                    Gaming
                  </span>
                  <span className="px-3 py-1.5 rounded-md bg-[#248046] text-white font-medium">
                    Economy
                  </span>
                  <span className="px-3 py-1.5 rounded-md bg-[#DA373C] text-white font-medium">
                    Moderation
                  </span>
                  <span className="px-3 py-1.5 rounded-md bg-[#2B2D31] text-[#DBDEE1] font-medium">
                    Utility
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Hairline-ruled Capabilities Grid (no boxed icon-soup cards) */}
      <section id="capabilities" className="border-t border-[#1E1E29]">
        <div className="max-w-6xl mx-auto px-6 py-20">
          <div className="max-w-xl mb-12">
            <h2 className="font-heading text-2xl sm:text-3xl font-semibold tracking-tight text-white mb-3">
              Built as one cohesive system
            </h2>
            <p className="text-sm sm:text-base text-[#8E8EA0]">
              Every command shares the same MongoDB ledger, permission middleware, and web dashboard—no conflicting prefixes or duplicate economies.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 border-t border-l border-[#1E1E29]">
            {CAPABILITIES.map(({ icon: Icon, label, detail }) => (
              <div
                key={label}
                className="p-7 border-r border-b border-[#1E1E29] hover:bg-[#111118] transition-colors"
              >
                <Icon size={18} className="text-[#A78BFA] mb-4" aria-hidden="true" />
                <h3 className="text-sm font-semibold text-white mb-2">{label}</h3>
                <p className="text-sm text-[#8E8EA0] leading-relaxed">{detail}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Command Ledger */}
      <section id="commands" className="border-t border-[#1E1E29]">
        <div className="max-w-6xl mx-auto px-6 py-20 grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
          <div className="lg:col-span-5">
            <h2 className="font-heading text-2xl sm:text-3xl font-semibold tracking-tight text-white mb-3">
              Slash &amp; prefix commands, ready out of the box
            </h2>
            <p className="text-sm sm:text-base text-[#8E8EA0] leading-relaxed mb-6">
              Customize your server prefix with <code className="font-mono text-xs text-[#C4B5FD]">/prefix</code> or explore every command live in Discord with <code className="font-mono text-xs text-[#C4B5FD]">/help</code>.
            </p>
            <div className="rounded-xl overflow-hidden border border-[#242433]">
              <img
                src="/ravix-banner.jpg"
                alt="RAVIX Cyber Fox artwork"
                className="w-full h-auto object-cover"
              />
            </div>
          </div>

          <div className="lg:col-span-7 divide-y divide-[#1E1E29] border-t border-b border-[#1E1E29]">
            {COMMANDS.map(({ cmd, desc }) => (
              <div
                key={cmd}
                className="py-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-1 sm:gap-6"
              >
                <code className="font-mono text-sm text-[#C4B5FD] shrink-0">{cmd}</code>
                <span className="text-sm text-[#8E8EA0] sm:text-right">{desc}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Quiet Footer */}
      <footer className="border-t border-[#1E1E29] py-8">
        <div className="max-w-6xl mx-auto px-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[#6B6B80]">
          <p>© {new Date().getFullYear()} RAVIX — Play Together. Level Up Together.</p>
          <div className="flex items-center gap-6">
            <a href="#capabilities" className="hover:text-[#EDEDEF] transition-colors">Capabilities</a>
            <a href="#commands" className="hover:text-[#EDEDEF] transition-colors">Commands</a>
            <Link to="/login" className="hover:text-[#EDEDEF] transition-colors">Dashboard</Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
