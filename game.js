const COLS = 10;
const ROWS = 20;
const BLOCK = 30;

const canvas = document.getElementById("board");
const ctx = canvas.getContext("2d");

// Each piece: a color and a grid. 1 = filled square, 0 = empty.
const PIECES = {
  I: { color: "cyan",   shape: [[0,0,0,0],[1,1,1,1],[0,0,0,0],[0,0,0,0]] },
  O: { color: "yellow", shape: [[1,1],[1,1]] },
  T: { color: "purple", shape: [[0,1,0],[1,1,1],[0,0,0]] },
  S: { color: "green",  shape: [[0,1,1],[1,1,0],[0,0,0]] },
  Z: { color: "red",    shape: [[1,1,0],[0,1,1],[0,0,0]] },
  J: { color: "blue",   shape: [[1,0,0],[1,1,1],[0,0,0]] },
  L: { color: "orange", shape: [[0,0,1],[1,1,1],[0,0,0]] },
};

function createBoard() {
  return Array.from({ length: ROWS }, () => Array(COLS).fill(0));
}

let board = createBoard();

function randomPiece() {
  const keys = Object.keys(PIECES);
  const key = keys[Math.floor(Math.random() * keys.length)];
  const { shape, color } = PIECES[key];
  return {
    shape,
    color,
    x: Math.floor((COLS - shape[0].length) / 2), // center horizontally
    y: 0,
  };
}

let piece = randomPiece();

function drawBlock(x, y, color) {
  ctx.fillStyle = color;
  ctx.fillRect(x * BLOCK, y * BLOCK, BLOCK, BLOCK);
  ctx.strokeStyle = "#000";
  ctx.strokeRect(x * BLOCK, y * BLOCK, BLOCK, BLOCK);
}

function drawBoard() {
  board.forEach((row, y) => {
    row.forEach((cell, x) => {
      if (cell) drawBlock(x, y, cell); // cell now stores a color name
    });
  });
}

function drawPiece() {
  piece.shape.forEach((row, dy) => {
    row.forEach((value, dx) => {
      if (value) drawBlock(piece.x + dx, piece.y + dy, piece.color);
    });
  });
}

function draw() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  drawBoard();
  drawPiece();
}

draw();