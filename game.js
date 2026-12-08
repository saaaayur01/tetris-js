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

// Would the piece collide if moved by (offsetX, offsetY)?
// "shape" lets us test a rotated shape later without changing the piece.
function collides(p, offsetX = 0, offsetY = 0, shape = p.shape) {
  for (let y = 0; y < shape.length; y++) {
    for (let x = 0; x < shape[y].length; x++) {
      if (!shape[y][x]) continue; // empty cell of the piece, skip

      const newX = p.x + x + offsetX;
      const newY = p.y + y + offsetY;

      // Outside left wall, right wall, or below the floor
      if (newX < 0 || newX >= COLS || newY >= ROWS) return true;

      // Overlapping a block that is already on the board
      if (newY >= 0 && board[newY][newX]) return true;
    }
  }
  return false;
}

function move(dx) {
  if (!collides(piece, dx, 0)) {
    piece.x += dx;
    draw();
  }
}

// Copy the piece's squares into the board so they stay there
function lock() {
  piece.shape.forEach((row, dy) => {
    row.forEach((value, dx) => {
      if (value && piece.y + dy >= 0) {
        board[piece.y + dy][piece.x + dx] = piece.color;
      }
    });
  });
}

let dropCounter = 0;
const dropInterval = 1000; // milliseconds between automatic drops
let lastTime = 0;

function drop() {
  if (!collides(piece, 0, 1)) {
    piece.y += 1;
  } else {
    lock();
    piece = randomPiece();
  }
  dropCounter = 0;
}

document.addEventListener("keydown", (event) => {
  if (event.key === "ArrowLeft") move(-1);
  else if (event.key === "ArrowRight") move(1);
  else if (event.key === "ArrowDown") drop();
  else return;

  event.preventDefault();
});

function update(time = 0) {
  const delta = time - lastTime; // ms since the previous frame
  lastTime = time;

  dropCounter += delta;
  if (dropCounter > dropInterval) drop();

  draw();
  requestAnimationFrame(update);
}

update();