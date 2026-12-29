import { Link } from 'react-router-dom';
import {
  Gamepad2, Shield, Coins, Ticket, BarChart3, Sparkles,
  ArrowRight, Trophy, Zap, Users,
} from 'lucide-react';
import { authApi } from '../services/api.js';

const CLIENT_ID = import.meta.env.VITE_DISCORD_CLIENT_ID || '1587481707974758575';
const BOT_INVITE_URL = `https://discord.com/api/oauth2/authorize?client_id=${CLIENT_ID}&permissions=8&scope=bot%20applications.commands`;

const FEATURES = [
  { icon: Gamepad2, title: 'Multiplayer Gaming', desc: 'RPS, Tic-Tac-Toe, Quiz Battles, Number Guessing, Dice & Coin Flip with persistent sessions.' },
  { icon: Shield, title: 'Smart Moderation', desc: 'Warnings with escalation, AutoMod filters, anti-raid protection, and reversible lockdowns.' },
  { icon: Coins, title: 'Virtual Economy', desc: 'Atomic RAVIX COINS transfers, daily streaks, work scenarios, shop catalog, and audit logs.' },
  { icon: Ticket, title: 'Community Tools', desc: 'Private support tickets with transcripts, giveaways, polls, suggestions, and events.' },
  { icon: Trophy, title: 'XP & Leaderboards', desc: 'Quadratic leveling, 9 unlockable achievements, and server + global rankings.' },
  { icon: BarChart3, title: 'Live Analytics', desc: 'Track server activity, player growth, moderation actions, and economy metrics.' },
];

const GAMES = [
  'Rock Paper Scissors',
  'Tic-Tac-Toe',
  'Quiz Battle (7 Categories)',
  'Number Guessing',
  'Custom Dice Roller',
  'Coin Flip',
];

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-[#11111B] text-[#F8FAFC]">
      {/* Navbar */}
      <header className="sticky top-0 z-20 backdrop-blur-md bg-[#11111B]/80 border-b border-[#302C43]">
        <div className="max-w-6xl mx-auto px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <img
              src="/ravix-logo.jpg"
              alt="RAVIX Cyber Fox Logo"
              className="w-9 h-9 rounded-xl object-cover ring-2 ring-[#8B5CF6]/50"
            />
            <span className="font-brand text-xl tracking-wide text-white">RAVIX</span>
          </div>
          <nav className="hidden md:flex items-center gap-6 text-sm text-[#A1A1AA]">
            <a href="#features" className="hover:text-white transition-colors">Features</a>
            <a href="#games" className="hover:text-white transition-colors">Games</a>
            <a href="#community" className="hover:text-white transition-colors">Community</a>
          </nav>
          <div className="flex items-center gap-3">
            <Link
              to="/servers"
              className="hidden sm:inline-flex text-sm text-[#C4B5FD] hover:text-white transition-colors"
            >
              Dashboard
            </Link>
            <Link
              to="/login"
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#8B5CF6] hover:bg-[#7C3AED] text-white text-sm font-semibold transition-colors"
            >
              Login with Discord
            </Link>
          </div>
        </div>
      </header>

      {/* Hero */}
      <section className="max-w-6xl mx-auto px-6 pt-16 pb-14 text-center">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#1C1B2B] border border-[#302C43] text-xs text-[#C4B5FD] mb-6">
          <Sparkles size={14} className="text-[#22D3EE]" />
          Play Together. Level Up Together.
        </div>

        <h1 className="text-4xl sm:text-5xl md:text-6xl font-bold leading-tight mb-6">
          Your Discord Server.
          <span className="block text-transparent bg-clip-text bg-gradient-to-r from-[#8B5CF6] via-[#C4B5FD] to-[#22D3EE]">
            Your Ultimate Gaming Universe.
          </span>
        </h1>

        <p className="max-w-2xl mx-auto text-[#A1A1AA] text-lg mb-8">
          Manage your community, play games, reward members, and control your entire Discord server with RAVIX.
        </p>

        <div className="flex flex-wrap items-center justify-center gap-4 mb-12">
          <a
            href={BOT_INVITE_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-[#8B5CF6] hover:bg-[#7C3AED] text-white font-semibold transition-colors shadow-lg shadow-[#8B5CF6]/25"
          >
            Add RAVIX to Discord <ArrowRight size={18} />
          </a>
          <Link
            to="/login"
            className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-[#1C1B2B] border border-[#302C43] hover:border-[#8B5CF6] text-[#F8FAFC] font-semibold transition-colors"
          >
            Open Dashboard
          </Link>
        </div>

        <div className="max-w-4xl mx-auto rounded-2xl overflow-hidden border border-[#302C43] shadow-2xl shadow-[#8B5CF6]/10">
          <img
            src="/ravix-banner.jpg"
            alt="RAVIX Cyber Fox Banner"
            className="w-full h-auto object-cover"
          />
        </div>
      </section>

      {/* Features */}
      <section id="features" className="max-w-6xl mx-auto px-6 py-16">
        <h2 className="text-3xl font-bold text-center mb-10">Everything your server needs</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {FEATURES.map(({ icon: Icon, title, desc }) => (
            <div
              key={title}
              className="p-6 rounded-2xl bg-[#1C1B2B] border border-[#302C43] hover:border-[#8B5CF6]/60 transition-colors"
            >
              <div className="w-10 h-10 rounded-xl bg-[#8B5CF6]/15 flex items-center justify-center text-[#22D3EE] mb-4">
                <Icon size={20} />
              </div>
              <h3 className="text-lg font-semibold mb-2">{title}</h3>
              <p className="text-sm text-[#A1A1AA]">{desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Games */}
      <section id="games" className="max-w-6xl mx-auto px-6 py-14">
        <div className="rounded-2xl bg-[#171625] border border-[#302C43] p-8 md:p-10">
          <div className="flex items-center gap-2 text-[#22D3EE] text-sm font-semibold mb-2">
            <Zap size={16} /> Built-in Arcade
          </div>
          <h2 className="text-3xl font-bold mb-6">6+ Games & Daily Challenges</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {GAMES.map((game) => (
              <div
                key={game}
                className="px-4 py-3 rounded-xl bg-[#1C1B2B] border border-[#302C43] text-sm font-medium flex items-center gap-2"
              >
                <Gamepad2 size={16} className="text-[#C4B5FD]" />
                {game}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Community */}
      <section id="community" className="max-w-6xl mx-auto px-6 py-14 text-center">
        <Users size={32} className="mx-auto text-[#F472B6] mb-3" />
        <h2 className="text-3xl font-bold mb-3">XP, Achievements & Leaderboards</h2>
        <p className="max-w-2xl mx-auto text-[#A1A1AA] mb-8">
          Reward every match with XP, coins, and collectible badges. Compare server and global rankings with full guild isolation.
        </p>
        <a
          href={BOT_INVITE_URL}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-[#22D3EE] text-[#11111B] font-bold hover:opacity-90 transition-opacity"
        >
          Add RAVIX to Discord <ArrowRight size={18} />
        </a>
      </section>

      {/* Footer */}
      <footer className="border-t border-[#302C43] py-8 mt-10">
        <div className="max-w-6xl mx-auto px-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[#A1A1AA]">
          <p>© {new Date().getFullYear()} RAVIX — Play Together. Level Up Together.</p>
          <div className="flex items-center gap-5">
            <a href="#features" className="hover:text-white">Documentation</a>
            <Link to="/login" className="hover:text-white">Dashboard</Link>
            <span>Privacy Policy</span>
            <span>Terms of Service</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
