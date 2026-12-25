export const EMPTY_BOARD = Object.freeze(Array(9).fill(null));

const LINES = [
  [0, 1, 2], [3, 4, 5], [6, 7, 8],
  [0, 3, 6], [1, 4, 7], [2, 5, 8],
  [0, 4, 8], [2, 4, 6]
];

export function getWinningLine(board) {
  const line = LINES.find(([a, b, c]) =>
    board[a] && board[a] === board[b] && board[a] === board[c]
  );
  return line ? [...line] : null;
}

export function getWinner(board) {
  const line = getWinningLine(board);
  return line ? board[line[0]] : null;
}

export function isDraw(board) {
  return !getWinner(board) && board.every(Boolean);
}

export function makeMove(board, index, player) {
  if (!Array.isArray(board) || board.length !== 9) {
    throw new TypeError("A tic-tac-toe board must contain exactly 9 cells.");
  }
  if (player !== "X" && player !== "O") {
    throw new TypeError("Player must be X or O.");
  }
  if (!Number.isInteger(index) || index < 0 || index >= 9) {
    return { board, error: "Choose a square on the board." };
  }
  if (getWinner(board) || isDraw(board)) {
    return { board, error: "This game is already over." };
  }
  if (board[index] !== null) {
    return { board, error: "That square is already taken." };
  }

  const nextBoard = [...board];
  nextBoard[index] = player;
  return { board: nextBoard, error: null };
}

export function makeTurn(board, index, player, currentPlayer) {
  if (player !== currentPlayer) {
    return { board, error: "It is not your turn." };
  }
  return makeMove(board, index, player);
}

function minimax(board, currentPlayer, computerMark, depth) {
  const winner = getWinner(board);
  if (winner === computerMark) return 10 - depth;
  if (winner) return depth - 10;
  if (isDraw(board)) return 0;

  const opponentMark = computerMark === "X" ? "O" : "X";
  const maximizing = currentPlayer === computerMark;
  let bestScore = maximizing ? -Infinity : Infinity;

  for (const index of board.keys()) {
    if (board[index] !== null) continue;
    const result = makeMove(board, index, currentPlayer);
    const nextPlayer = currentPlayer === "X" ? "O" : "X";
    const score = minimax(result.board, nextPlayer, computerMark, depth + 1);
    bestScore = maximizing
      ? Math.max(bestScore, score)
      : Math.min(bestScore, score);
  }

  return bestScore;
}

export function chooseComputerMove(board, computerMark, difficulty = "unbeatable", random = Math.random) {
  if (!Array.isArray(board) || board.length !== 9 ||
      board.some((cell) => cell !== null && cell !== "X" && cell !== "O")) {
    throw new TypeError("A tic-tac-toe board must contain 9 valid cells.");
  }
  if (computerMark !== "X" && computerMark !== "O") {
    throw new TypeError("Computer mark must be X or O.");
  }
  if (!["easy", "medium", "unbeatable"].includes(difficulty)) {
    throw new TypeError("Difficulty must be easy, medium, or unbeatable.");
  }
  if (typeof random !== "function") {
    throw new TypeError("Random source must be a function.");
  }

  const legalMoves = [...board.keys()].filter((index) => board[index] === null);
  if (getWinner(board) || legalMoves.length === 0) return null;
  if (difficulty === "easy") {
    const value = random();
    if (!Number.isFinite(value) || value < 0 || value >= 1) {
      throw new RangeError("Random source must return a value between 0 and 1.");
    }
    return legalMoves[Math.floor(value * legalMoves.length)];
  }

  if (difficulty === "medium") {
    const opponentMark = computerMark === "X" ? "O" : "X";
    const findImmediateMove = (mark) => legalMoves.find((index) => {
      const result = makeMove(board, index, mark);
      return getWinner(result.board) === mark;
    });

    const winningMove = findImmediateMove(computerMark);
    if (winningMove !== undefined) return winningMove;

    const blockingMove = findImmediateMove(opponentMark);
    if (blockingMove !== undefined) return blockingMove;

    if (board[4] === null) return 4;

    const value = random();
    if (!Number.isFinite(value) || value < 0 || value >= 1) {
      throw new RangeError("Random source must return a value between 0 and 1.");
    }
    return legalMoves[Math.floor(value * legalMoves.length)];
  }

  let bestScore = -Infinity;
  let bestMoves = [];
  for (const index of legalMoves) {
    const result = makeMove(board, index, computerMark);
    const nextPlayer = computerMark === "X" ? "O" : "X";
    const score = minimax(result.board, nextPlayer, computerMark, 1);
    if (score > bestScore) {
      bestScore = score;
      bestMoves = [index];
    } else if (score === bestScore) {
      bestMoves.push(index);
    }
  }

  return bestMoves[Math.floor(random() * bestMoves.length)];
}
