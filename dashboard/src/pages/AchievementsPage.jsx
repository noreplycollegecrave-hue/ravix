import { Trophy } from 'lucide-react';
import PageHeader from '../components/ui/PageHeader.jsx';

const ACHIEVEMENTS = [
  { id: 'FIRST_WIN', name: 'First Victory', icon: '🏅', desc: 'Win your first game.', reward: '100 XP • 100 coins', rarity: 'Common' },
  { id: 'GAME_MASTER', name: 'Game Master', icon: '🎮', desc: 'Complete 100 games.', reward: '500 XP • 500 coins', rarity: 'Epic' },
  { id: 'QUIZ_EXPERT', name: 'Quiz Expert', icon: '🧠', desc: 'Answer 50 quiz questions correctly.', reward: '400 XP • 350 coins', rarity: 'Rare' },
  { id: 'TIC_TAC_TOE_CHAMPION', name: 'Tic-Tac-Toe Champion', icon: '❌', desc: 'Win 25 Tic-Tac-Toe games.', reward: '450 XP • 400 coins', rarity: 'Rare' },
  { id: 'HIGH_ROLLER', name: 'High Roller', icon: '🎲', desc: 'Roll the maximum possible dice value.', reward: '150 XP • 200 coins', rarity: 'Uncommon' },
  { id: 'LEVEL_10', name: 'Rising Fox', icon: '⚡', desc: 'Reach level 10.', reward: '250 XP • 300 coins', rarity: 'Uncommon' },
  { id: 'LEVEL_25', name: 'Cyber Legend', icon: '👑', desc: 'Reach level 25.', reward: '1000 XP • 1000 coins', rarity: 'Legendary' },
  { id: 'DAILY_PLAYER', name: 'Dedicated Challenger', icon: '📅', desc: 'Complete 7 daily challenges.', reward: '350 XP • 350 coins', rarity: 'Rare' },
  { id: 'WEALTHY_PLAYER', name: 'RAVIX Mogul', icon: '💎', desc: 'Reach 10,000 coins.', reward: '500 XP • 500 coins', rarity: 'Epic' },
];

export default function AchievementsPage() {
  return (
    <div className="space-y-6">
      <PageHeader
        icon={<Trophy size={22} />}
        title="Achievements"
        description="RAVIX achievement catalog unlockable across all server games."
      />
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {ACHIEVEMENTS.map((a) => (
          <div key={a.id} className="card p-5 space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-2xl">{a.icon}</span>
              <span className="text-xs px-2 py-0.5 rounded-full bg-surface text-primary border border-border">
                {a.rarity}
              </span>
            </div>
            <h3 className="font-semibold text-text-primary">{a.name}</h3>
            <p className="text-xs text-text-muted">{a.desc}</p>
            <p className="text-xs text-cyan-400 font-medium pt-1">Reward: {a.reward}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
