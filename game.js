const COLS = 10;
const ROWS = 20;
const BLOCK = 30; // size of one square in pixels

const canvas = document.getElementById("board");
const ctx = canvas.getContext("2d");

function createBoard() {
  return Array.from({ length: ROWS }, () => Array(COLS).fill(0));
}

const board = createBoard();

function drawBlock(x, y, color) {
  ctx.fillStyle = color;
  ctx.fillRect(x * BLOCK, y * BLOCK, BLOCK, BLOCK);
  ctx.strokeStyle = "#000";
  ctx.strokeRect(x * BLOCK, y * BLOCK, BLOCK, BLOCK);
}

function drawBoard() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  board.forEach((row, y) => {
    row.forEach((cell, x) => {
      if (cell) drawBlock(x, y, "cyan");
    });
  });
}

// Temporary test: one filled cell in the bottom-left corner
board[19][0] = 1;

drawBoard();