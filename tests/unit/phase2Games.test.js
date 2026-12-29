import { describe, it, expect } from 'vitest';
import { resolveRps } from '../../bot/games/engines/rpsEngine.js';
import { createBoard, checkWinner, applyMove } from '../../bot/games/engines/tictactoeEngine.js';
import { getRandomQuestion, validateQuizAnswer, QUIZ_CATEGORIES } from '../../bot/games/engines/quizEngine.js';
import { createGuessGame, evaluateGuess } from '../../bot/games/engines/guessEngine.js';
import { rollDice } from '../../bot/games/engines/diceEngine.js';

describe('Phase 2 Game Engines', () => {
  describe('RPS Engine', () => {
    it('resolves wins, losses, draws and rejects invalid choices', () => {
      expect(resolveRps('rock', 'scissors')).toMatchObject({ valid: true, p1Result: 'win', p2Result: 'loss', winnerSlot: 1 });
      expect(resolveRps('paper', 'scissors')).toMatchObject({ valid: true, p1Result: 'loss', p2Result: 'win', winnerSlot: 2 });
      expect(resolveRps('paper', 'paper')).toMatchObject({ valid: true, p1Result: 'draw', p2Result: 'draw', winnerSlot: 0 });
      expect(resolveRps('lizard', 'rock').valid).toBe(false);
    });
  });

  describe('Tic-Tac-Toe Engine', () => {
    it('detects wins, draws, and rejects wrong turn / occupied cell', () => {
      const state = {
        board: createBoard(),
        status: 'active',
        currentTurn: 'p1',
        symbols: { p1: 'X', p2: 'O' },
        moveCount: 0,
      };

      expect(applyMove(state, 'p2', 0).valid).toBe(false);
      const m1 = applyMove(state, 'p1', 0);
      expect(m1.valid).toBe(true);
      expect(m1.board[0]).toBe('X');
      expect(m1.currentTurn).toBe('p2');

      const occupied = applyMove({ ...state, board: m1.board, currentTurn: 'p2' }, 'p2', 0);
      expect(occupied.valid).toBe(false);

      expect(checkWinner(['X', 'X', 'X', null, null, null, null, null, null])).toBe('X');
      expect(checkWinner(['X', 'O', 'X', 'X', 'O', 'O', 'O', 'X', 'X'])).toBe('draw');
    });
  });

  describe('Quiz Engine', () => {
    it('supports all 7 categories and blocks duplicate answers', () => {
      expect(QUIZ_CATEGORIES).toHaveLength(7);
      const q = getRandomQuestion({ category: 'Gaming' });
      expect(q).not.toBeNull();

      const answered = new Set();
      const first = validateQuizAnswer(q, q.correctIndex, answered, 'u1');
      expect(first.valid).toBe(true);
      expect(first.isCorrect).toBe(true);
      expect(first.points).toBeGreaterThan(0);

      answered.add('u1');
      const dup = validateQuizAnswer(q, 0, answered, 'u1');
      expect(dup.valid).toBe(false);
    });
  });

  describe('Number Guessing Engine', () => {
    it('gives higher/lower hints and detects exact match and out-of-attempts', () => {
      const g = createGuessGame('easy', () => 0.5); // secret = 26
      expect(g.secretNumber).toBe(26);

      const low = evaluateGuess(g, 10);
      expect(low).toMatchObject({ valid: true, hint: 'higher', won: false, status: 'active' });

      const high = evaluateGuess(g, 40);
      expect(high).toMatchObject({ valid: true, hint: 'lower', won: false, status: 'active' });

      const win = evaluateGuess(g, 26);
      expect(win).toMatchObject({ valid: true, hint: 'correct', won: true, status: 'completed' });
      expect(win.score).toBeGreaterThan(0);

      const lose = evaluateGuess({ ...g, attemptsUsed: g.maxAttempts - 1 }, 1);
      expect(lose).toMatchObject({ valid: true, won: false, status: 'completed', remaining: 0 });
    });
  });

  describe('Dice Engine', () => {
    it('enforces safe boundaries and detects max roll', () => {
      expect(rollDice({ count: 0, sides: 6 }).valid).toBe(false);
      expect(rollDice({ count: 20, sides: 6 }).valid).toBe(false);
      expect(rollDice({ count: 1, sides: 1 }).valid).toBe(false);

      const maxRoll = rollDice({ count: 2, sides: 6, rng: () => 0.9999 });
      expect(maxRoll).toMatchObject({ valid: true, total: 12, maxPossible: 12, hitMax: true });
    });
  });
});
