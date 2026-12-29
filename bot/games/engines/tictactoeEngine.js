// ============================================================
// RAVIX — Tic-Tac-Toe Engine (Pure Logic)
// ============================================================

export const WIN_COMBINATIONS = Object.freeze([
  [0, 1, 2], [3, 4, 5], [6, 7, 8], // rows
  [0, 3, 6], [1, 4, 7], [2, 5, 8], // columns
  [0, 4, 8], [2, 4, 6],            // diagonals
]);

export function createBoard() {
  return Array(9).fill(null);
}

/**
 * Checks the board state for a winner or draw.
 * Returns 'X', 'O', 'draw', or null (in progress).
 */
export function checkWinner(board) {
  for (const [a, b, c] of WIN_COMBINATIONS) {
    if (board[a] && board[a] === board[b] && board[a] === board[c]) {
      return board[a];
    }
  }
  return board.every((cell) => cell !== null) ? 'draw' : null;
}

/**
 * Applies a validated move to a Tic-Tac-Toe state object without mutating input.
 */
export function applyMove(state, userId, cellIndex) {
  if (!state || !Array.isArray(state.board) || state.board.length !== 9) {
    return { valid: false, error: 'Invalid board state.' };
  }
  if (state.status !== 'active') {
    return { valid: false, error: 'This game is no longer active.' };
  }
  if (state.currentTurn !== userId) {
    return { valid: false, error: 'It is not your turn.' };
  }
  if (!Number.isInteger(cellIndex) || cellIndex < 0 || cellIndex > 8) {
    return { valid: false, error: 'Cell index must be between 0 and 8.' };
  }
  if (state.board[cellIndex] !== null) {
    return { valid: false, error: 'That square is already occupied.' };
  }

  const symbol = state.symbols?.[userId];
  if (!symbol) {
    return { valid: false, error: 'You are not a player in this game.' };
  }

  const nextBoard = [...state.board];
  nextBoard[cellIndex] = symbol;

  const outcome = checkWinner(nextBoard);
  const playerIds = Object.keys(state.symbols);
  const nextTurn = playerIds.find((id) => id !== userId) ?? userId;

  if (outcome === 'draw') {
    return {
      valid: true,
      board: nextBoard,
      status: 'completed',
      result: 'draw',
      winnerId: null,
      currentTurn: null,
      moveCount: (state.moveCount || 0) + 1,
    };
  }

  if (outcome === 'X' || outcome === 'O') {
    return {
      valid: true,
      board: nextBoard,
      status: 'completed',
      result: 'win',
      winnerId: userId,
      winnerSymbol: outcome,
      currentTurn: null,
      moveCount: (state.moveCount || 0) + 1,
    };
  }

  return {
    valid: true,
    board: nextBoard,
    status: 'active',
    result: null,
    winnerId: null,
    currentTurn: nextTurn,
    moveCount: (state.moveCount || 0) + 1,
  };
}
