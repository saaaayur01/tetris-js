const COLS = 10;
const ROWS = 20;
const BLOCK = 30;

const canvas = document.getElementById("board");
const ctx = canvas.getContext("2d");

const PIECES = {
  I: { color: "cyan",   shape: [[0,0,0,0],[1,1,1,1],[0,0,0,0],[0,0,0,0]] },
  O: { color: "yellow", shape: [[1,1],[1,1]] },
  T: { color: "purple", shape: [[0,1,0],[1,1,1],[0,0,0]] },
  S: { color: "green",  shape: [[0,1,1],[1,1,0],[0,0,0]] },
  Z: { color: "red",    shape: [[1,1,0],[0,1,1],[0,0,0]] },
  J: { color: "blue",   shape: [[1,0,0],[1,1,1],[0,0,0]] },
  L: { color: "orange", shape: [[0,0,1],[1,1,1],[0,0,0]] },
};

// Points for clearing 0, 1, 2, 3, or 4 lines at once
const LINE_POINTS = [0, 100, 300, 500, 800];

// ---------- State ----------
let board = createBoard();
let piece = randomPiece();
let score = 0;
let lines = 0;
let level = 1;
let gameOver = false;

let dropCounter = 0;
let dropInterval = 1000;
let lastTime = 0;

// ---------- Setup helpers ----------
function createBoard() {
  return Array.from({ length: ROWS }, () => Array(COLS).fill(0));
}

function randomPiece() {
  const keys = Object.keys(PIECES);
  const key = keys[Math.floor(Math.random() * keys.length)];
  const { shape, color } = PIECES[key];
  return {
    shape,
    color,
    x: Math.floor((COLS - shape[0].length) / 2),
    y: 0,
  };
}

// ---------- Drawing ----------
function drawBlock(x, y, color) {
  ctx.fillStyle = color;
  ctx.fillRect(x * BLOCK, y * BLOCK, BLOCK, BLOCK);
  ctx.strokeStyle = "#000";
  ctx.strokeRect(x * BLOCK, y * BLOCK, BLOCK, BLOCK);
}

function drawBoard() {
  board.forEach((row, y) => {
    row.forEach((cell, x) => {
      if (cell) drawBlock(x, y, cell);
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

function drawGameOver() {
  ctx.fillStyle = "rgba(0, 0, 0, 0.75)";
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.fillStyle = "white";
  ctx.textAlign = "center";
  ctx.font = "bold 32px sans-serif";
  ctx.fillText("GAME OVER", canvas.width / 2, canvas.height / 2 - 10);
  ctx.font = "18px sans-serif";
  ctx.fillText("Press Enter to restart", canvas.width / 2, canvas.height / 2 + 25);
}

function draw() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  drawBoard();
  drawPiece();
  if (gameOver) drawGameOver();
}

function updateScoreboard() {
  document.getElementById("score").textContent = score;
  document.getElementById("lines").textContent = lines;
  document.getElementById("level").textContent = level;
}

// ---------- Game logic ----------
function collides(p, offsetX = 0, offsetY = 0, shape = p.shape) {
  for (let y = 0; y < shape.length; y++) {
    for (let x = 0; x < shape[y].length; x++) {
      if (!shape[y][x]) continue;

      const newX = p.x + x + offsetX;
      const newY = p.y + y + offsetY;

      if (newX < 0 || newX >= COLS || newY >= ROWS) return true;
      if (newY >= 0 && board[newY][newX]) return true;
    }
  }
  return false;
}

// Rotate a matrix 90 degrees clockwise
function rotate(shape) {
  return shape[0].map((_, i) => shape.map((row) => row[i]).reverse());
}

function rotatePiece() {
  const rotated = rotate(piece.shape);
  // "Wall kick": if rotating hits a wall, try nudging sideways
  for (const kick of [0, -1, 1, -2, 2]) {
    if (!collides(piece, kick, 0, rotated)) {
      piece.shape = rotated;
      piece.x += kick;
      return;
    }
  }
}

function move(dx) {
  if (!collides(piece, dx, 0)) piece.x += dx;
}

function lock() {
  piece.shape.forEach((row, dy) => {
    row.forEach((value, dx) => {
      if (value && piece.y + dy >= 0) {
        board[piece.y + dy][piece.x + dx] = piece.color;
      }
    });
  });
}

function clearLines() {
  let cleared = 0;

  for (let y = ROWS - 1; y >= 0; y--) {
    if (board[y].every((cell) => cell)) {
      board.splice(y, 1);                    // remove the full row
      board.unshift(Array(COLS).fill(0));    // add an empty row at the top
      cleared++;
      y++; // everything shifted down, so check this same row index again
    }
  }

  if (cleared > 0) {
    score += LINE_POINTS[cleared] * level;
    lines += cleared;
    level = Math.floor(lines / 10) + 1;
    dropInterval = Math.max(100, 1000 - (level - 1) * 100);
    updateScoreboard();
  }
}

function spawnPiece() {
  piece = randomPiece();
  if (collides(piece)) gameOver = true; // no room for the new piece
}

function drop() {
  if (!collides(piece, 0, 1)) {
    piece.y += 1;
  } else {
    lock();
    clearLines();
    spawnPiece();
  }
  dropCounter = 0;
}

function hardDrop() {
  while (!collides(piece, 0, 1)) piece.y += 1;
  drop(); // this one locks the piece
}

function restart() {
  board = createBoard();
  score = 0;
  lines = 0;
  level = 1;
  dropInterval = 1000;
  dropCounter = 0;
  gameOver = false;
  piece = randomPiece();
  updateScoreboard();
}

// ---------- Input ----------
document.addEventListener("keydown", (event) => {
  if (gameOver) {
    if (event.key === "Enter") restart();
    return;
  }

  if (event.key === "ArrowLeft") move(-1);
  else if (event.key === "ArrowRight") move(1);
  else if (event.key === "ArrowDown") drop();
  else if (event.key === "ArrowUp") rotatePiece();
  else if (event.key === " ") hardDrop();
  else return;

  event.preventDefault();
});

// ---------- Game loop ----------
function update(time = 0) {
  const delta = time - lastTime;
  lastTime = time;

  if (!gameOver) {
    dropCounter += delta;
    if (dropCounter > dropInterval) drop();
  }

  draw();
  requestAnimationFrame(update);
}

update();