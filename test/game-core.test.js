import test from "node:test";
import assert from "node:assert/strict";
import { chooseComputerMove, EMPTY_BOARD, getWinner, getWinningLine, isDraw, makeMove, makeTurn } from "../game-core.js";

test("starts with an empty board and no result", () => {
  assert.equal(EMPTY_BOARD.length, 9);
  assert.equal(getWinner(EMPTY_BOARD), null);
  assert.equal(isDraw(EMPTY_BOARD), false);
});

test("accepts a move without mutating the original board", () => {
  const result = makeMove([...EMPTY_BOARD], 4, "X");
  assert.equal(result.error, null);
  assert.equal(result.board[4], "X");
  assert.equal(EMPTY_BOARD[4], null);
});

test("rejects occupied and out-of-range cells", () => {
  const board = ["X", null, null, null, null, null, null, null, null];
  assert.match(makeMove(board, 0, "O").error, /already taken/);
  assert.match(makeMove(board, 9, "O").error, /Choose a square/);
});

test("detects all rows, columns, and diagonals as wins", () => {
  const winningBoards = [
    ["X", "X", "X", null, null, null, null, null, null],
    [null, null, null, "O", "O", "O", null, null, null],
    [null, null, null, null, null, null, "X", "X", "X"],
    ["O", null, null, "O", null, null, "O", null, null],
    [null, "X", null, null, "X", null, null, "X", null],
    [null, null, "O", null, null, "O", null, null, "O"],
    ["X", null, null, null, "X", null, null, null, "X"],
    [null, null, "O", null, "O", null, "O", null, null]
  ];

  for (const board of winningBoards) {
    assert.equal(getWinner(board), board.find(Boolean));
    assert.equal(isDraw(board), false);
    assert.ok(getWinningLine(board));
  }
});

test("returns the exact winning squares and no line before a win", () => {
  assert.deepEqual(getWinningLine(["X", "O", "X", null, "X", "O", null, null, "X"]), [0, 4, 8]);
  assert.equal(getWinningLine(EMPTY_BOARD), null);
});

test("detects a full board without a winner as a draw", () => {
  assert.equal(isDraw(["X", "O", "X", "X", "O", "O", "O", "X", "X"]), true);
});

test("does not allow moves after a win or draw", () => {
  const won = ["X", "X", "X", "O", "O", null, null, null, null];
  const drawn = ["X", "O", "X", "X", "O", "O", "O", "X", "X"];
  assert.match(makeMove(won, 5, "X").error, /already over/);
  assert.match(makeMove(drawn, 8, "O").error, /already over/);
});

test("rejects an invalid player mark", () => {
  assert.throws(() => makeMove([...EMPTY_BOARD], 0, "Y"), /Player must be X or O/);
});

test("only accepts a move from the player whose turn it is", () => {
  const board = [...EMPTY_BOARD];
  assert.match(makeTurn(board, 0, "O", "X").error, /not your turn/);
  const result = makeTurn(board, 0, "X", "X");
  assert.equal(result.error, null);
  assert.equal(result.board[0], "X");
});

test("easy computer chooses a legal move", () => {
  assert.equal(chooseComputerMove([...EMPTY_BOARD], "O", "easy", () => 0), 0);
  assert.equal(chooseComputerMove(["X", null, null, null, "O", null, null, null, null], "O", "easy", () => 0), 1);
});

test("medium computer takes a win or blocks an immediate loss", () => {
  const winningBoard = ["O", "O", null, "X", "X", null, null, null, null];
  assert.equal(chooseComputerMove(winningBoard, "O", "medium", () => 0), 2);

  const blockingBoard = ["X", "X", null, "O", null, null, null, null, null];
  assert.equal(chooseComputerMove(blockingBoard, "O", "medium", () => 0), 2);
});

test("medium computer prefers the center", () => {
  assert.equal(chooseComputerMove([...EMPTY_BOARD], "O", "medium", () => 0), 4);
});

test("unbeatable computer wins immediately when possible", () => {
  const board = ["O", "O", null, "X", "X", null, null, null, null];
  assert.equal(chooseComputerMove(board, "O"), 2);
});

test("unbeatable computer blocks an immediate loss", () => {
  const board = ["X", "X", null, "O", null, null, null, null, null];
  assert.equal(chooseComputerMove(board, "O"), 2);
});

test("unbeatable computer cannot be forced to lose", () => {
  function canHumanForceWin(board, currentPlayer) {
    const winner = getWinner(board);
    if (winner) return winner === "X";
    if (isDraw(board)) return false;

    if (currentPlayer === "O") {
      const index = chooseComputerMove(board, "O", "unbeatable", () => 0);
      return canHumanForceWin(makeMove(board, index, "O").board, "X");
    }

    return board.some((cell, index) =>
      cell === null && canHumanForceWin(makeMove(board, index, "X").board, "O")
    );
  }

  assert.equal(canHumanForceWin([...EMPTY_BOARD], "X"), false);
});

test("computer returns no move for a finished board and rejects invalid input", () => {
  assert.equal(chooseComputerMove(["X", "X", "X", "O", "O", null, null, null, null], "O"), null);
  assert.throws(() => chooseComputerMove([...EMPTY_BOARD], "Y"), /Computer mark must be X or O/);
  assert.throws(() => chooseComputerMove([...EMPTY_BOARD], "O", "expert"), /Difficulty must be easy, medium, or unbeatable/);
});
