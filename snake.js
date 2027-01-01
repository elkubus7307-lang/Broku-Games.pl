const TILE_SIZE = 20;
const GRID_COUNT = 20;
const CANVAS_SIZE = TILE_SIZE * GRID_COUNT;

export function openSnakeGame(container) {
  if (!container) return;

  container.innerHTML = `
    <div id="snake-modal" style="
      position: fixed;
      inset: 0;
      background: rgba(11, 13, 30, 0.88);
      display: flex;
      align-items: center;
      justify-content: center;
      padding: 20px;
      z-index: 999;
    ">
      <div style="
        background: #171b38;
        border: 1px solid rgba(255, 255, 255, 0.12);
        border-radius: 20px;
        padding: 20px;
        max-width: 460px;
        width: 100%;
        color: #f8fafc;
        text-align: center;
      ">
        <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:12px;">
          <h2 style="margin:0; font-size:1.25rem;">🐍 Snake</h2>
          <button id="snake-close" type="button" style="
            border:none; border-radius:8px; padding:6px 12px;
            background:#2b3163; color:#fff; font-weight:700; cursor:pointer;
          ">Zamknij</button>
        </div>

        <img
          src="snake-baner.png"
          alt="Obrazek gry Snake"
          onerror="this.style.display='none'"
          style="
            width:100%; max-height:110px; object-fit:cover;
            border-radius:12px; margin-bottom:12px;
          "
        />

        <div style="margin-bottom:10px; font-weight:700; color:#facc15;">
          Punkty: <span id="snake-score">0</span>
        </div>

        <canvas
          id="snake-canvas"
          width="${CANVAS_SIZE}"
          height="${CANVAS_SIZE}"
          style="
            background:#0b0d1e; border:1px solid rgba(255,255,255,0.14);
            border-radius:12px; display:block; margin:0 auto 14px; max-width:100%;
          "
        ></canvas>

        <button id="snake-restart" type="button" style="
          border:none; border-radius:10px; padding:10px 18px;
          background:#facc15; color:#14172a; font-weight:800; cursor:pointer;
        ">Zagraj ponownie</button>
      </div>
    </div>
  `;

  const canvas = document.getElementById('snake-canvas');
  const ctx = canvas.getContext('2d');
  const scoreEl = document.getElementById('snake-score');
  const closeBtn = document.getElementById('snake-close');
  const restartBtn = document.getElementById('snake-restart');

  let snake;
  let food;
  let dx;
  let dy;
  let score;
  let gameOver;
  let loopId;

  function randomFood() {
    return {
      x: Math.floor(Math.random() * GRID_COUNT),
      y: Math.floor(Math.random() * GRID_COUNT),
    };
  }

  function resetState() {
    snake = [{ x: 10, y: 10 }];
    food = randomFood();
    dx = 1;
    dy = 0;
    score = 0;
    gameOver = false;
    scoreEl.textContent = '0';
  }

  function draw() {
    ctx.clearRect(0, 0, CANVAS_SIZE, CANVAS_SIZE);

    // Jedzenie
    ctx.fillStyle = '#f87171';
    ctx.fillRect(food.x * TILE_SIZE, food.y * TILE_SIZE, TILE_SIZE - 2, TILE_SIZE - 2);

    // Wąż
    snake.forEach((part, index) => {
      ctx.fillStyle = index === 0 ? '#facc15' : '#22c55e';
      ctx.fillRect(part.x * TILE_SIZE, part.y * TILE_SIZE, TILE_SIZE - 2, TILE_SIZE - 2);
    });

    if (gameOver) {
      ctx.fillStyle = 'rgba(11, 13, 30, 0.75)';
      ctx.fillRect(0, 0, CANVAS_SIZE, CANVAS_SIZE);
      ctx.fillStyle = '#f8fafc';
      ctx.font = 'bold 24px system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('Koniec gry!', CANVAS_SIZE / 2, CANVAS_SIZE / 2 - 8);
      ctx.font = '15px system-ui, sans-serif';
      ctx.fillText(`Wynik: ${score}`, CANVAS_SIZE / 2, CANVAS_SIZE / 2 + 20);
    }
  }

  function step() {
    if (gameOver) {
      draw();
      return;
    }

    const head = { x: snake[0].x + dx, y: snake[0].y + dy };
    const hitWall = head.x < 0 || head.x >= GRID_COUNT || head.y < 0 || head.y >= GRID_COUNT;
    const hitSelf = snake.some((part) => part.x === head.x && part.y === head.y);

    if (hitWall || hitSelf) {
      gameOver = true;
      draw();
      return;
    }

    snake.unshift(head);

    if (head.x === food.x && head.y === food.y) {
      score += 1;
      scoreEl.textContent = String(score);
      food = randomFood();
    } else {
      snake.pop();
    }

    draw();
  }

  function handleKey(e) {
    if (e.key === 'ArrowUp' && dy !== 1) { dx = 0; dy = -1; }
    if (e.key === 'ArrowDown' && dy !== -1) { dx = 0; dy = 1; }
    if (e.key === 'ArrowLeft' && dx !== 1) { dx = -1; dy = 0; }
    if (e.key === 'ArrowRight' && dx !== -1) { dx = 1; dy = 0; }
  }

  function startLoop() {
    clearInterval(loopId);
    resetState();
    draw();
    loopId = setInterval(step, 120);
  }

  window.addEventListener('keydown', handleKey);
  restartBtn.addEventListener('click', startLoop);
  closeBtn.addEventListener('click', () => {
    clearInterval(loopId);
    window.removeEventListener('keydown', handleKey);
    container.innerHTML = '';
  });

  startLoop();
}
