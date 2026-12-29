// ============================================================
// RAVIX — Quiz Battle Engine & Question Bank
// ============================================================

export const QUIZ_CATEGORIES = Object.freeze([
  'General Knowledge',
  'Science',
  'Technology',
  'Gaming',
  'Sports',
  'Geography',
  'Entertainment',
]);

export const QUIZ_DIFFICULTIES = Object.freeze(['easy', 'medium', 'hard']);

export const QUIZ_QUESTIONS = Object.freeze([
  // General Knowledge
  {
    id: 'gk-1',
    category: 'General Knowledge',
    difficulty: 'easy',
    question: 'Which planet is known as the Red Planet?',
    options: ['Venus', 'Mars', 'Jupiter', 'Saturn'],
    correctIndex: 1,
    explanation: 'Mars appears reddish because of iron oxide (rust) on its surface.',
  },
  {
    id: 'gk-2',
    category: 'General Knowledge',
    difficulty: 'medium',
    question: 'How many continents are there on Earth?',
    options: ['5', '6', '7', '8'],
    correctIndex: 2,
    explanation: 'There are 7 continents: Africa, Antarctica, Asia, Europe, North America, Australia/Oceania, and South America.',
  },
  // Science
  {
    id: 'sci-1',
    category: 'Science',
    difficulty: 'easy',
    question: 'What is the chemical symbol for gold?',
    options: ['Gd', 'Go', 'Au', 'Ag'],
    correctIndex: 2,
    explanation: 'Au comes from the Latin word "aurum", meaning gold.',
  },
  {
    id: 'sci-2',
    category: 'Science',
    difficulty: 'medium',
    question: 'Which organelle is known as the powerhouse of the cell?',
    options: ['Nucleus', 'Ribosome', 'Mitochondrion', 'Golgi apparatus'],
    correctIndex: 2,
    explanation: 'Mitochondria generate most of the cell’s supply of ATP.',
  },
  // Technology
  {
    id: 'tech-1',
    category: 'Technology',
    difficulty: 'easy',
    question: 'What does "HTTP" stand for?',
    options: ['HyperText Transfer Protocol', 'High Tech Transfer Program', 'Hyperlink Text Transmission Process', 'Host Transfer Text Protocol'],
    correctIndex: 0,
    explanation: 'HTTP is the foundation of data communication on the World Wide Web.',
  },
  {
    id: 'tech-2',
    category: 'Technology',
    difficulty: 'hard',
    question: 'Which data structure operates strictly on a LIFO (Last In, First Out) principle?',
    options: ['Queue', 'Stack', 'Heap', 'Linked List'],
    correctIndex: 1,
    explanation: 'A stack pushes and pops elements from the same end (top).',
  },
  // Gaming
  {
    id: 'game-1',
    category: 'Gaming',
    difficulty: 'easy',
    question: 'In Minecraft, which tool is needed to mine obsidian?',
    options: ['Iron Pickaxe', 'Gold Pickaxe', 'Diamond Pickaxe', 'Stone Pickaxe'],
    correctIndex: 2,
    explanation: 'Obsidian requires at least a Diamond or Netherite pickaxe.',
  },
  {
    id: 'game-2',
    category: 'Gaming',
    difficulty: 'medium',
    question: 'Which company developed the game "Valorant"?',
    options: ['Valve', 'Riot Games', 'Epic Games', 'Blizzard'],
    correctIndex: 1,
    explanation: 'Valorant was developed and published by Riot Games in 2020.',
  },
  // Sports
  {
    id: 'spt-1',
    category: 'Sports',
    difficulty: 'easy',
    question: 'How many players per team are on the field in standard soccer (football)?',
    options: ['9', '10', '11', '12'],
    correctIndex: 2,
    explanation: 'Each team fields 11 players, including the goalkeeper.',
  },
  // Geography
  {
    id: 'geo-1',
    category: 'Geography',
    difficulty: 'medium',
    question: 'What is the capital city of Japan?',
    options: ['Osaka', 'Kyoto', 'Tokyo', 'Hiroshima'],
    correctIndex: 2,
    explanation: 'Tokyo has been the capital of Japan since 1868.',
  },
  // Entertainment
  {
    id: 'ent-1',
    category: 'Entertainment',
    difficulty: 'easy',
    question: 'Which animated studio produced "Spirited Away"?',
    options: ['Pixar', 'Studio Ghibli', 'DreamWorks', 'Kyoto Animation'],
    correctIndex: 1,
    explanation: 'Spirited Away was directed by Hayao Miyazaki at Studio Ghibli.',
  },
]);

export function getRandomQuestion({ category = null, difficulty = null, excludeIds = [], rng = Math.random } = {}) {
  let pool = QUIZ_QUESTIONS.filter((q) => !excludeIds.includes(q.id));
  if (category) {
    const byCat = pool.filter((q) => q.category.toLowerCase() === category.toLowerCase());
    if (byCat.length > 0) pool = byCat;
  }
  if (difficulty) {
    const byDiff = pool.filter((q) => q.difficulty === difficulty);
    if (byDiff.length > 0) pool = byDiff;
  }
  if (pool.length === 0) return null;
  return pool[Math.floor(rng() * pool.length)];
}

export function validateQuizAnswer(question, selectedIndex, alreadyAnsweredUsers = new Set(), userId = null) {
  if (!question) {
    return { valid: false, error: 'Question not found.' };
  }
  if (userId && alreadyAnsweredUsers.has(userId)) {
    return { valid: false, error: 'You have already answered this question.' };
  }
  if (!Number.isInteger(selectedIndex) || selectedIndex < 0 || selectedIndex >= question.options.length) {
    return { valid: false, error: 'Invalid option selected.' };
  }

  const isCorrect = selectedIndex === question.correctIndex;
  const scoreMap = { easy: 10, medium: 20, hard: 35 };
  const points = isCorrect ? scoreMap[question.difficulty] ?? 10 : 0;

  return {
    valid: true,
    isCorrect,
    correctIndex: question.correctIndex,
    correctAnswer: question.options[question.correctIndex],
    explanation: question.explanation,
    points,
  };
}
