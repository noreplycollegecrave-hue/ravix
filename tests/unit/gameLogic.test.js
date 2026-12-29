/**
 * RAVIX Unit Tests — Game Logic
 * Run with: npm test
 */

import { describe, it } from 'vitest';
import assert from 'node:assert/strict';

// ============================================================
// XP / Level calculations (copied from Player model logic)
// ============================================================
const LEVEL_BASE = 100;
const LEVEL_MULTIPLIER = 1.5;

function xpForLevel(level) {
  if (level <= 0) return 0;
  return Math.floor(LEVEL_BASE * Math.pow(LEVEL_MULTIPLIER, level - 1));
}

function levelFromXp(totalXp) {
  let level = 0;
  let xpAccumulated = 0;
  while (true) {
    const needed = Math.floor(LEVEL_BASE * Math.pow(LEVEL_MULTIPLIER, level));
    if (xpAccumulated + needed > totalXp) break;
    xpAccumulated += needed;
    level++;
  }
  return {
    level,
    xpIntoLevel: totalXp - xpAccumulated,
    xpForNextLevel: Math.floor(LEVEL_BASE * Math.pow(LEVEL_MULTIPLIER, level)),
  };
}

// ============================================================
// Rock Paper Scissors outcome table
// ============================================================
const OUTCOMES = {
  rock: { rock: 'draw', paper: 'loss', scissors: 'win' },
  paper: { rock: 'win', paper: 'draw', scissors: 'loss' },
  scissors: { rock: 'loss', paper: 'win', scissors: 'draw' },
};

// ============================================================
// Giveaway winner selection
// ============================================================
function pickWinners(participants, count) {
  const shuffled = [...participants].sort(() => Math.random() - 0.5);
  return shuffled.slice(0, Math.min(count, shuffled.length));
}

// ============================================================
// Tests
// ============================================================

describe('XP & Level System', () => {
  it('level 0 starts at 0 XP accumulated', () => {
    const result = levelFromXp(0);
    assert.equal(result.level, 0);
    assert.equal(result.xpIntoLevel, 0);
  });

  it('100 XP reaches level 1', () => {
    const result = levelFromXp(100);
    assert.equal(result.level, 1);
  });

  it('XP needed increases each level', () => {
    const lvl1 = xpForLevel(1);
    const lvl2 = xpForLevel(2);
    const lvl3 = xpForLevel(3);
    assert.ok(lvl2 > lvl1, 'Level 2 costs more than Level 1');
    assert.ok(lvl3 > lvl2, 'Level 3 costs more than Level 2');
  });

  it('levelFromXp is consistent with xpForLevel', () => {
    // Accumulate to exactly level 3
    let xp = 0;
    for (let i = 0; i < 3; i++) xp += xpForLevel(i + 1);
    const result = levelFromXp(xp);
    assert.equal(result.level, 3);
    assert.equal(result.xpIntoLevel, 0);
  });

  it('xpIntoLevel is always less than xpForNextLevel', () => {
    for (const totalXp of [0, 50, 150, 500, 2000, 10000]) {
      const { xpIntoLevel, xpForNextLevel } = levelFromXp(totalXp);
      assert.ok(xpIntoLevel < xpForNextLevel, `xpIntoLevel (${xpIntoLevel}) < xpForNextLevel (${xpForNextLevel}) for ${totalXp} XP`);
    }
  });
});

describe('Rock Paper Scissors Logic', () => {
  it('rock beats scissors', () => {
    assert.equal(OUTCOMES.rock.scissors, 'win');
  });

  it('paper beats rock', () => {
    assert.equal(OUTCOMES.paper.rock, 'win');
  });

  it('scissors beats paper', () => {
    assert.equal(OUTCOMES.scissors.paper, 'win');
  });

  it('same choice is always a draw', () => {
    for (const choice of ['rock', 'paper', 'scissors']) {
      assert.equal(OUTCOMES[choice][choice], 'draw');
    }
  });

  it('p1 win implies p2 loss (zero-sum)', () => {
    for (const p1 of Object.keys(OUTCOMES)) {
      for (const p2 of Object.keys(OUTCOMES)) {
        const p1Result = OUTCOMES[p1][p2];
        const p2Result = OUTCOMES[p2][p1];
        if (p1Result === 'win') assert.equal(p2Result, 'loss');
        if (p1Result === 'loss') assert.equal(p2Result, 'win');
        if (p1Result === 'draw') assert.equal(p2Result, 'draw');
      }
    }
  });
});

describe('Giveaway Winner Selection', () => {
  it('picks the correct number of winners', () => {
    const participants = ['a', 'b', 'c', 'd', 'e'];
    const winners = pickWinners(participants, 3);
    assert.equal(winners.length, 3);
  });

  it('never picks more winners than participants', () => {
    const participants = ['a', 'b'];
    const winners = pickWinners(participants, 10);
    assert.equal(winners.length, 2);
  });

  it('returns empty array for no participants', () => {
    const winners = pickWinners([], 3);
    assert.equal(winners.length, 0);
  });

  it('all winners are from participants list', () => {
    const participants = ['user1', 'user2', 'user3', 'user4', 'user5'];
    const winners = pickWinners(participants, 2);
    winners.forEach((w) => assert.ok(participants.includes(w)));
  });

  it('no duplicate winners', () => {
    const participants = ['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h'];
    const winners = pickWinners(participants, 5);
    const unique = new Set(winners);
    assert.equal(unique.size, winners.length);
  });
});

describe('TicTacToe Win Detection', () => {
  const WIN_COMBOS = [
    [0,1,2],[3,4,5],[6,7,8],
    [0,3,6],[1,4,7],[2,5,8],
    [0,4,8],[2,4,6]
  ];

  function checkWinner(board) {
    for (const [a, b, c] of WIN_COMBOS) {
      if (board[a] && board[a] === board[b] && board[a] === board[c]) return board[a];
    }
    return board.every(Boolean) ? 'draw' : null;
  }

  it('detects row win', () => {
    const board = ['X','X','X', null,null,null, null,null,null];
    assert.equal(checkWinner(board), 'X');
  });

  it('detects column win', () => {
    const board = ['O',null,null, 'O',null,null, 'O',null,null];
    assert.equal(checkWinner(board), 'O');
  });

  it('detects diagonal win', () => {
    const board = ['X',null,null, null,'X',null, null,null,'X'];
    assert.equal(checkWinner(board), 'X');
  });

  it('detects draw (full board, no winner)', () => {
    const board = ['X','O','X', 'X','X','O', 'O','X','O'];
    assert.equal(checkWinner(board), 'draw');
  });

  it('returns null for in-progress game', () => {
    const board = ['X','O',null, null,null,null, null,null,null];
    assert.equal(checkWinner(board), null);
  });
});
