const canvas = document.getElementById("game");
const ctx = canvas.getContext("2d");
const scoreEl = document.getElementById("score");
const highScoreEl = document.getElementById("high-score");
const statusEl = document.getElementById("status");
const jumpBtn = document.getElementById("jump-btn");

const WIDTH = canvas.width;
const HEIGHT = canvas.height;
const GROUND_Y = 210;
const GRAVITY = 0.65;
const STORAGE_KEY = "trex_high_score";

function loadHighScore() {
  try {
    const value = Number(localStorage.getItem(STORAGE_KEY));
    if (!Number.isFinite(value) || value < 0) {
      return 0;
    }
    return Math.floor(value);
  } catch {
    return 0;
  }
}

function saveHighScore(value) {
  try {
    localStorage.setItem(STORAGE_KEY, String(value));
  } catch {
    // Ignore storage errors in private mode.
  }
}

const state = {
  running: false,
  gameOver: false,
  lastTime: 0,
  score: 0,
  highScore: loadHighScore(),
  speed: 6,
  spawnTimer: 0,
  nextSpawn: 1100,
  groundOffset: 0
};

const dino = {
  x: 80,
  y: GROUND_Y - 48,
  width: 44,
  height: 48,
  vy: 0,
  onGround: true
};

const obstacles = [];

function randomInt(min, max) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function updateScoreView() {
  scoreEl.textContent = `Score: ${Math.floor(state.score)}`;
  highScoreEl.textContent = `High Score: ${state.highScore}`;
}

function resetGame() {
  state.running = false;
  state.gameOver = false;
  state.lastTime = 0;
  state.score = 0;
  state.speed = 6;
  state.spawnTimer = 0;
  state.nextSpawn = randomInt(900, 1300);
  state.groundOffset = 0;

  dino.y = GROUND_Y - dino.height;
  dino.vy = 0;
  dino.onGround = true;

  obstacles.length = 0;
  statusEl.innerHTML = "Nhấn <strong>Space</strong> hoặc <strong>↑</strong> để bắt đầu và nhảy.";
  updateScoreView();
  draw();
}

function startIfNeeded() {
  if (state.running || state.gameOver) {
    return;
  }
  state.running = true;
  statusEl.textContent = "";
  state.lastTime = performance.now();
  requestAnimationFrame(gameLoop);
}

function spawnObstacle() {
  const cactus = Math.random() < 0.8;
  const width = cactus ? randomInt(18, 30) : randomInt(26, 40);
  const height = cactus ? randomInt(34, 60) : randomInt(18, 28);

  obstacles.push({
    x: WIDTH + 20,
    y: GROUND_Y - height,
    width,
    height,
    cactus
  });
}

function intersects(a, b) {
  return (
    a.x < b.x + b.width &&
    a.x + a.width > b.x &&
    a.y < b.y + b.height &&
    a.y + a.height > b.y
  );
}

function endGame() {
  state.running = false;
  state.gameOver = true;

  if (state.score > state.highScore) {
    state.highScore = Math.floor(state.score);
    saveHighScore(state.highScore);
  }

  updateScoreView();
  statusEl.innerHTML = "Game over. Nhấn <strong>Enter</strong> để chơi lại.";
  draw();
}

function triggerJump() {
  if (state.gameOver) {
    resetGame();
  }

  startIfNeeded();

  if (dino.onGround) {
    dino.vy = -12.5;
    dino.onGround = false;
  }
}

function update(dt) {
  const frame = dt / 16.6667;

  state.score += dt * 0.02;
  state.speed = Math.min(14, 6 + state.score / 200);
  state.groundOffset = (state.groundOffset + state.speed * frame) % 40;
  updateScoreView();

  dino.vy += GRAVITY * frame;
  dino.y += dino.vy * frame;

  if (dino.y >= GROUND_Y - dino.height) {
    dino.y = GROUND_Y - dino.height;
    dino.vy = 0;
    dino.onGround = true;
  }

  state.spawnTimer += dt;
  if (state.spawnTimer >= state.nextSpawn) {
    spawnObstacle();
    state.spawnTimer = 0;
    const baseGap = 1100 - Math.min(500, state.score * 2.2);
    state.nextSpawn = randomInt(Math.max(580, baseGap - 150), Math.max(760, baseGap + 220));
  }

  for (let i = obstacles.length - 1; i >= 0; i -= 1) {
    const obstacle = obstacles[i];
    obstacle.x -= state.speed * frame;

    if (obstacle.x + obstacle.width < -10) {
      obstacles.splice(i, 1);
      continue;
    }

    const dinoHitbox = {
      x: dino.x + 6,
      y: dino.y + 5,
      width: dino.width - 12,
      height: dino.height - 8
    };

    const obstacleHitbox = {
      x: obstacle.x + 2,
      y: obstacle.y + 2,
      width: obstacle.width - 4,
      height: obstacle.height - 4
    };

    if (intersects(dinoHitbox, obstacleHitbox)) {
      endGame();
      return;
    }
  }
}

function drawSky() {
  const gradient = ctx.createLinearGradient(0, 0, 0, HEIGHT);
  gradient.addColorStop(0, "#f8f2d4");
  gradient.addColorStop(1, "#e8d7a9");
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, WIDTH, HEIGHT);
}

function drawGround() {
  ctx.strokeStyle = "#2f3d2f";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(0, GROUND_Y + 0.5);
  ctx.lineTo(WIDTH, GROUND_Y + 0.5);
  ctx.stroke();

  ctx.fillStyle = "#596b59";
  for (let x = -state.groundOffset; x < WIDTH; x += 40) {
    ctx.fillRect(x, GROUND_Y + 10, 20, 3);
  }
}

function drawDino() {
  ctx.fillStyle = "#1f2d1f";
  ctx.fillRect(dino.x, dino.y, dino.width, dino.height);
  ctx.fillRect(dino.x + 28, dino.y - 8, 10, 8);
  ctx.fillRect(dino.x + 8, dino.y + dino.height, 8, 8);
  ctx.fillRect(dino.x + 24, dino.y + dino.height, 8, 8);
  ctx.fillStyle = "#f8f2d4";
  ctx.fillRect(dino.x + 30, dino.y + 8, 3, 3);
}

function drawObstacles() {
  for (const obstacle of obstacles) {
    ctx.fillStyle = obstacle.cactus ? "#2d6b3f" : "#667c52";
    ctx.fillRect(obstacle.x, obstacle.y, obstacle.width, obstacle.height);
    if (obstacle.cactus) {
      ctx.fillRect(obstacle.x - 4, obstacle.y + 10, 4, 10);
      ctx.fillRect(obstacle.x + obstacle.width, obstacle.y + 14, 4, 8);
    }
  }
}

function draw() {
  drawSky();
  drawGround();
  drawDino();
  drawObstacles();
}

function gameLoop(now) {
  if (!state.running) {
    return;
  }

  const dt = Math.min(34, now - state.lastTime || 16.6667);
  state.lastTime = now;

  update(dt);
  draw();

  if (state.running) {
    requestAnimationFrame(gameLoop);
  }
}

window.addEventListener("keydown", (event) => {
  if (event.code === "Space" || event.code === "ArrowUp") {
    event.preventDefault();
    triggerJump();
  } else if (event.code === "Enter" && state.gameOver) {
    resetGame();
  }
});

canvas.addEventListener("pointerdown", triggerJump);
jumpBtn.addEventListener("click", triggerJump);

resetGame();
