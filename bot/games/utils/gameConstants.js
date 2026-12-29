// ============================================================
// RAVIX — Phase 2 Gaming Engine Constants
// ============================================================

export const GAME_TYPES = Object.freeze({
  RPS: 'rps',
  TICTACTOE: 'tictactoe',
  QUIZ: 'quiz',
  GUESS: 'numberguess',
  DICE: 'dice',
  COINFLIP: 'coinflip',
});

export const GAME_LABELS = Object.freeze({
  rps: 'Rock Paper Scissors',
  tictactoe: 'Tic-Tac-Toe',
  quiz: 'Quiz Battle',
  numberguess: 'Number Guessing',
  dice: 'Dice Game',
  coinflip: 'Coin Flip',
});

export const DEFAULT_REWARDS = Object.freeze({
  rps: { win: { xp: 50, coins: 30 }, loss: { xp: 10, coins: 0 }, draw: { xp: 20, coins: 10 } },
  tictactoe: { win: { xp: 80, coins: 50 }, loss: { xp: 15, coins: 0 }, draw: { xp: 30, coins: 15 } },
  quiz: { win: { xp: 60, coins: 40 }, loss: { xp: 10, coins: 0 }, draw: { xp: 25, coins: 10 } },
  numberguess: { win: { xp: 70, coins: 45 }, loss: { xp: 10, coins: 0 }, draw: { xp: 0, coins: 0 } },
  dice: { win: { xp: 35, coins: 20 }, loss: { xp: 5, coins: 0 }, draw: { xp: 15, coins: 5 } },
  coinflip: { win: { xp: 30, coins: 20 }, loss: { xp: 5, coins: 0 }, draw: { xp: 0, coins: 0 } },
});

export const ECONOMY_DEFAULTS = Object.freeze({
  CURRENCY_NAME: 'RAVIX COINS',
  CURRENCY_SYMBOL: '🪙',
  STARTING_BALANCE: 100,
  DAILY_BASE: 150,
  DAILY_STREAK_BONUS: 25,
  DAILY_MAX_STREAK_BONUS: 250,
  DAILY_COOLDOWN_MS: 20 * 60 * 60 * 1000,
  WEEKLY_MIN: 500,
  WEEKLY_MAX: 1500,
  WEEKLY_COOLDOWN_MS: 164 * 60 * 60 * 1000,
  WORK_MIN: 50,
  WORK_MAX: 200,
  WORK_COOLDOWN_MS: 4 * 60 * 60 * 1000,
});

export const SESSION_DEFAULTS = Object.freeze({
  TTL_MS: 5 * 60 * 1000,        // 5 minutes for active matches
  CHALLENGE_TTL_MS: 2 * 60 * 1000, // 2 minutes to accept/reject
  QUIZ_TIME_LIMIT_MS: 30_000,
  MAX_DICE_COUNT: 10,
  MAX_DICE_SIDES: 100,
  MIN_DICE_SIDES: 2,
});

export const SHOP_CATALOG = Object.freeze([
  { id: 'lucky_charm', name: '🍀 Lucky Charm', price: 250, available: true, description: 'A collectible charm for your inventory.' },
  { id: 'fox_badge', name: '🦊 Cyber Fox Badge', price: 500, available: true, description: 'Show your RAVIX pride.' },
  { id: 'shield', name: '🛡️ Guardian Shield', price: 750, available: true, description: 'A decorative shield for your profile bag.' },
  { id: 'crown', name: '👑 Royal Crown', price: 2500, available: true, description: 'A status symbol for top earners.' },
  { id: 'trophy', name: '🏆 Champion Trophy', price: 5000, available: true, description: 'Awarded to dedicated server legends.' },
]);

export const ACHIEVEMENT_DEFINITIONS = Object.freeze([
  {
    id: 'FIRST_WIN',
    name: 'First Victory',
    description: 'Win your first game.',
    icon: '🏅',
    category: 'gaming',
    requirement: { type: 'wins', value: 1 },
    rewards: { xp: 100, coins: 100 },
    rarity: 'common',
  },
  {
    id: 'GAME_MASTER',
    name: 'Game Master',
    description: 'Complete 100 games.',
    icon: '🎮',
    category: 'gaming',
    requirement: { type: 'games_played', value: 100 },
    rewards: { xp: 500, coins: 500 },
    rarity: 'epic',
  },
  {
    id: 'QUIZ_EXPERT',
    name: 'Quiz Expert',
    description: 'Answer 50 quiz questions correctly.',
    icon: '🧠',
    category: 'gaming',
    requirement: { type: 'quiz_correct', value: 50 },
    rewards: { xp: 400, coins: 350 },
    rarity: 'rare',
  },
  {
    id: 'TIC_TAC_TOE_CHAMPION',
    name: 'Tic-Tac-Toe Champion',
    description: 'Win 25 Tic-Tac-Toe games.',
    icon: '❌',
    category: 'gaming',
    requirement: { type: 'tictactoe_wins', value: 25 },
    rewards: { xp: 450, coins: 400 },
    rarity: 'rare',
  },
  {
    id: 'HIGH_ROLLER',
    name: 'High Roller',
    description: 'Roll the maximum possible dice value.',
    icon: '🎲',
    category: 'gaming',
    requirement: { type: 'max_dice_roll', value: 1 },
    rewards: { xp: 150, coins: 200 },
    rarity: 'uncommon',
  },
  {
    id: 'LEVEL_10',
    name: 'Rising Fox',
    description: 'Reach level 10.',
    icon: '⚡',
    category: 'gaming',
    requirement: { type: 'level', value: 10 },
    rewards: { xp: 250, coins: 300 },
    rarity: 'uncommon',
  },
  {
    id: 'LEVEL_25',
    name: 'Cyber Legend',
    description: 'Reach level 25.',
    icon: '👑',
    category: 'gaming',
    requirement: { type: 'level', value: 25 },
    rewards: { xp: 1000, coins: 1000 },
    rarity: 'legendary',
  },
  {
    id: 'DAILY_PLAYER',
    name: 'Dedicated Challenger',
    description: 'Complete 7 daily challenges.',
    icon: '📅',
    category: 'social',
    requirement: { type: 'daily_challenges', value: 7 },
    rewards: { xp: 350, coins: 350 },
    rarity: 'rare',
  },
  {
    id: 'WEALTHY_PLAYER',
    name: 'RAVIX Mogul',
    description: 'Reach 10,000 coins.',
    icon: '💎',
    category: 'economy',
    requirement: { type: 'coins', value: 10_000 },
    rewards: { xp: 500, coins: 500 },
    rarity: 'epic',
  },
]);

export const WORK_SCENARIOS = Object.freeze([
  'debugging a cyber fox arcade cabinet',
  'streaming a speedrun tournament',
  'moderating the esports lounge',
  'crafting custom Discord embeds',
  'tuning server matchmaking queues',
  'hosting a trivia battle night',
  'restocking the RAVIX coin shop',
]);
