const GRID_COUNT = 17;

export function openSnakeGame(container) {
  if (!container) return;

  // Wstrzyknięcie stylów dla animacji, tła w paski i przycisków
  const styleId = 'snake-google-styles';
  if (!document.getElementById(styleId)) {
    const style = document.createElement('style');
    style.id = styleId;
    style.textContent = `
      @keyframes snake-bg-move {
        0% { background-position: 0 0; }
        100% { background-position: 120px 120px; }
      }
      @keyframes snake-float {
        0%, 100% { transform: translateY(0px); }
        50% { transform: translateY(-6px); }
      }
      @keyframes snake-pulse-glow {
        0%, 100% { box-shadow: 0 10px 25px rgba(20, 83, 45, 0.4), 0 0 0 0 rgba(250, 204, 21, 0.6); }
        50% { box-shadow: 0 14px 30px rgba(20, 83, 45, 0.5), 0 0 0 12px rgba(250, 204, 21, 0); }
      }

      #snake-modal {
        position: fixed;
        inset: 0;
        width: 100vw;
        height: 100vh;
        z-index: 9999;
        display: flex;
        align-items: center;
        justify-content: center;
        overflow: hidden;
        font-family: 'Segoe UI', system-ui, -apple-system, sans-serif;
        /* Zielony ekran w białe paski z przerwami */
        background-color: #2f6b24;
        background-image:
          repeating-linear-gradient(
            -45deg,
            rgba(255, 255, 255, 0.22) 0px,
            rgba(255, 255, 255, 0.22) 12px,
            transparent 12px,
            transparent 42px
          ),
          repeating-linear-gradient(
            45deg,
            rgba(255, 255, 255, 0.08) 0px,
            rgba(255, 255, 255, 0.08) 6px,
            transparent 6px,
            transparent 24px
          );
        background-size: 120px 120px;
        animation: snake-bg-move 12s linear infinite;
      }

      .snake-hud-top-left {
        position: fixed;
        top: 18px;
        left: 18px;
        z-index: 10020;
        display: flex;
        align-items: center;
        gap: 10px;
      }

      .snake-hud-btn {
        width: 44px;
        height: 44px;
        border-radius: 14px;
        border: 2px solid rgba(255, 255, 255, 0.45);
        background: rgba(24, 62, 18, 0.85);
        color: #fff;
        font-size: 1.25rem;
        font-weight: 800;
        cursor: pointer;
        display: flex;
        align-items: center;
        justify-content: center;
        backdrop-filter: blur(6px);
        transition: transform 0.2s cubic-bezier(.34,1.56,.64,1), background 0.2s ease, box-shadow 0.2s ease;
        box-shadow: 0 4px 12px rgba(0, 0, 0, 0.25);
      }

      .snake-hud-btn:hover {
        transform: scale(1.1) translateX(-2px);
        background: rgba(34, 88, 26, 0.95);
        box-shadow: 0 6px 16px rgba(0, 0, 0, 0.35);
      }

      .snake-hud-pill {
        height: 44px;
        padding: 0 16px;
        border-radius: 14px;
        border: 2px solid rgba(255, 255, 255, 0.35);
        background: rgba(24, 62, 18, 0.82);
        color: #fff;
        font-weight: 800;
        font-size: 1.05rem;
        display: flex;
        align-items: center;
        gap: 8px;
        backdrop-filter: blur(6px);
        box-shadow: 0 4px 12px rgba(0, 0, 0, 0.22);
        user-select: none;
      }

      #snake-close {
        position: fixed;
        top: 18px;
        right: 18px;
        z-index: 10020;
        border: 2px solid rgba(255, 255, 255, 0.4);
        border-radius: 14px;
        padding: 0 16px;
        height: 44px;
        background: rgba(153, 27, 27, 0.88);
        color: #fff;
        font-weight: 800;
        font-size: 0.95rem;
        cursor: pointer;
        backdrop-filter: blur(6px);
        transition: transform 0.2s ease, background 0.2s ease;
        box-shadow: 0 4px 12px rgba(0, 0, 0, 0.25);
      }

      #snake-close:hover {
        transform: scale(1.06);
        background: #b91c1c;
      }

      #snake-board-wrap {
        position: relative;
        border-radius: 20px;
        padding: 12px;
        background: #3d7d2f;
        box-shadow:
          0 22px 60px rgba(0, 0, 0, 0.45),
          inset 0 2px 0 rgba(255, 255, 255, 0.25);
        display: flex;
        align-items: center;
        justify-content: center;
      }

      #snake-canvas {
        display: block;
        border-radius: 12px;
        box-shadow: inset 0 0 0 2px rgba(0, 0, 0, 0.08);
      }

      .snake-overlay {
        position: absolute;
        inset: 12px;
        border-radius: 12px;
        background: rgba(20, 52, 16, 0.52);
        backdrop-filter: blur(4px);
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: center;
        gap: 18px;
        z-index: 10;
        transition: opacity 0.28s ease;
      }

      .snake-overlay.hidden {
        opacity: 0;
        pointer-events: none;
      }

      .snake-title {
        margin: 0;
        font-size: clamp(2.2rem, 6vw, 3.6rem);
        font-weight: 900;
        color: #ffffff;
        letter-spacing: 2px;
        text-shadow: 0 6px 0 #1f4d18, 0 12px 24px rgba(0, 0, 0, 0.45);
        animation: snake-float 2.6s ease-in-out infinite;
      }

      .snake-subtitle {
        color: #ecfccb;
        font-weight: 700;
        font-size: 1.05rem;
        text-shadow: 0 2px 6px rgba(0,0,0,0.45);
        margin: -8px 0 6px;
      }

      .snake-primary-btn {
        border: none;
        border-radius: 999px;
        padding: 16px 46px;
        font-size: 1.3rem;
        font-weight: 900;
        letter-spacing: 1px;
        color: #14532d;
        background: linear-gradient(180deg, #fde047 0%, #facc15 100%);
        cursor: pointer;
        box-shadow: 0 10px 25px rgba(20, 83, 45, 0.4);
        animation: snake-pulse-glow 2.2s infinite;
        transition: transform 0.22s cubic-bezier(.34,1.56,.64,1), filter 0.2s ease;
      }

      .snake-primary-btn:hover {
        transform: scale(1.12) translateY(-3px);
        filter: brightness(1.06);
      }

      .snake-primary-btn:active {
        transform: scale(0.98) translateY(1px);
      }
    `;
    document.head.appendChild(style);
  }

  container.innerHTML = `
    <div id="snake-modal">
      <!-- Lewy górny róg: strzałka powrotu, licznik jabłek, licznik czasu -->
      <div class="snake-hud-top-left">
        <button id="snake-back" class="snake-hud-btn" type="button" title="Powrót do startu">←</button>
        <div class="snake-hud-pill" title="Zebrane jabłka">
          <span style="font-size:1.25rem;">🍎</span>
          <span id="snake-score">0</span>
        </div>
        <div class="snake-hud-pill" title="Czas gry">
          <span style="font-size:1.15rem;">⏱️</span>
          <span id="snake-timer">00:00</span>
        </div>
      </div>

      <button id="snake-close" type="button">Zamknij ✕</button>

      <!-- Plansza na środku -->
      <div id="snake-board-wrap">
        <canvas id="snake-canvas"></canvas>

        <!-- Ekran startowy nad całą grą -->
        <div id="snake-start-overlay" class="snake-overlay">
          <h1 class="snake-title">START</h1>
          <div class="snake-subtitle">Steruj strzałkami lub WASD</div>
          <button id="snake-start-btn" class="snake-primary-btn" type="button">▶ ZAGRAJ</button>
        </div>

        <!-- Ekran końca gry -->
        <div id="snake-gameover-overlay" class="snake-overlay hidden">
          <h2 class="snake-title" style="font-size:clamp(1.9rem, 5vw, 2.8rem);">KONIEC GRY</h2>
          <div class="snake-subtitle" id="snake-final-stats">🍎 0  •  ⏱️ 00:00</div>
          <button id="snake-restart-btn" class="snake-primary-btn" type="button">↻ ZAGRAJ PONOWNIE</button>
        </div>
      </div>
    </div>
  `;

  const canvas = document.getElementById('snake-canvas');
  const ctx = canvas.getContext('2d');
  const scoreEl = document.getElementById('snake-score');
  const timerEl = document.getElementById('snake-timer');
  const backBtn = document.getElementById('snake-back');
  const closeBtn = document.getElementById('snake-close');
  const startOverlay = document.getElementById('snake-start-overlay');
  const gameOverOverlay = document.getElementById('snake-gameover-overlay');
  const startBtn = document.getElementById('snake-start-btn');
  const restartBtn = document.getElementById('snake-restart-btn');
  const finalStatsEl = document.getElementById('snake-final-stats');

  // Dopasowanie rozmiaru planszy do okna
  let tileSize = 32;
  let canvasSize = GRID_COUNT * tileSize;

  function resizeBoard() {
    const maxW = window.innerWidth - 60;
    const maxH = window.innerHeight - 130;
    const target = Math.max(300, Math.min(maxW, maxH, 680));
    tileSize = Math.floor(target / GRID_COUNT);
    canvasSize = tileSize * GRID_COUNT;
    canvas.width = canvasSize;
    canvas.height = canvasSize;
  }
  resizeBoard();

  // Ozdobne kwiatuszki i listki na kratkach
  const decorations = [];
  function generateDecorations() {
    decorations.length = 0;
    for (let y = 0; y < GRID_COUNT; y++) {
      for (let x = 0; x < GRID_COUNT; x++) {
        const r = Math.random();
        if (r < 0.08) {
          decorations.push({
            x, y,
            type: 'flower',
            color: ['#fff9db', '#fecdd3', '#fef08a', '#e0f2fe'][Math.floor(Math.random() * 4)],
            ox: 0.25 + Math.random() * 0.5,
            oy: 0.25 + Math.random() * 0.5,
            size: 0.14 + Math.random() * 0.06,
          });
        } else if (r < 0.17) {
          decorations.push({
            x, y,
            type: 'leaf',
            rot: Math.random() * Math.PI * 2,
            ox: 0.2 + Math.random() * 0.6,
            oy: 0.2 + Math.random() * 0.6,
            size: 0.12 + Math.random() * 0.07,
          });
        }
      }
    }
  }
  generateDecorations();

  // Stan gry
  let snake = [];
  let prevSnake = [];
  let food = { x: 12, y: 8 };
  let dir = { x: 1, y: 0 };
  let nextDir = { x: 1, y: 0 };
  let dirQueue = [];
  let score = 0;
  let elapsedSeconds = 0;
  let mode = 'menu'; // 'menu' | 'playing' | 'gameover'

  const STEP_MS = 135;
  let lastFrameTime = 0;
  let accumulator = 0;
  let animId = null;
  let timerId = null;
  let pulseTime = 0;

  function formatTime(sec) {
    const m = String(Math.floor(sec / 60)).padStart(2, '0');
    const s = String(sec % 60).padStart(2, '0');
    return `${m}:${s}`;
  }

  function randomFood() {
    let candidate;
    let tries = 0;
    do {
      candidate = {
        x: Math.floor(Math.random() * GRID_COUNT),
        y: Math.floor(Math.random() * GRID_COUNT),
      };
      tries++;
    } while (
      tries < 300 &&
      snake.some((p) => p.x === candidate.x && p.y === candidate.y)
    );
    return candidate;
  }

  function resetState() {
    snake = [
      { x: 5, y: 8 },
      { x: 4, y: 8 },
      { x: 3, y: 8 },
    ];
    prevSnake = snake.map((p) => ({ ...p }));
    dir = { x: 1, y: 0 };
    nextDir = { x: 1, y: 0 };
    dirQueue = [];
    food = randomFood();
    score = 0;
    elapsedSeconds = 0;
    accumulator = 0;
    scoreEl.textContent = '0';
    timerEl.textContent = '00:00';
  }

  function stopTimer() {
    if (timerId) {
      clearInterval(timerId);
      timerId = null;
    }
  }

  function startTimer() {
    stopTimer();
    timerId = setInterval(() => {
      if (mode === 'playing') {
        elapsedSeconds += 1;
        timerEl.textContent = formatTime(elapsedSeconds);
      }
    }, 1000);
  }

  function goToMenu() {
    mode = 'menu';
    stopTimer();
    resetState();
    startOverlay.classList.remove('hidden');
    gameOverOverlay.classList.add('hidden');
  }

  function startGame() {
    resetState();
    mode = 'playing';
    startOverlay.classList.add('hidden');
    gameOverOverlay.classList.add('hidden');
    startTimer();
  }

  function triggerGameOver() {
    mode = 'gameover';
    stopTimer();
    finalStatsEl.textContent = `🍎 ${score}  •  ⏱️ ${formatTime(elapsedSeconds)}`;
    gameOverOverlay.classList.remove('hidden');
  }

  function stepLogic() {
    if (dirQueue.length > 0) {
      nextDir = dirQueue.shift();
    }
    dir = nextDir;

    prevSnake = snake.map((p) => ({ ...p }));

    const head = { x: snake[0].x + dir.x, y: snake[0].y + dir.y };
    const hitWall = head.x < 0 || head.x >= GRID_COUNT || head.y < 0 || head.y >= GRID_COUNT;
    const hitSelf = snake.some((part, i) => i !== snake.length - 1 && part.x === head.x && part.y === head.y);

    if (hitWall || hitSelf) {
      triggerGameOver();
      return;
    }

    snake.unshift(head);

    if (head.x === food.x && head.y === food.y) {
      score += 1;
      scoreEl.textContent = String(score);
      food = randomFood();
      // Duplikujemy ogon w prevSnake, żeby płynnie wyrastał
      prevSnake.push({ ...prevSnake[prevSnake.length - 1] });
    } else {
      snake.pop();
    }
  }

  function drawBoard() {
    for (let y = 0; y < GRID_COUNT; y++) {
      for (let x = 0; x < GRID_COUNT; x++) {
        // Kratka ciemno- i jasnozielona jak w Google Snake
        ctx.fillStyle = (x + y) % 2 === 0 ? '#aad751' : '#a2d149';
        ctx.fillRect(x * tileSize, y * tileSize, tileSize, tileSize);
      }
    }

    // Rysowanie kwiatuszków i listków
    for (const d of decorations) {
      const cx = (d.x + d.ox) * tileSize;
      const cy = (d.y + d.oy) * tileSize;
      const r = d.size * tileSize;

      if (d.type === 'flower') {
        ctx.save();
        ctx.translate(cx, cy);
        ctx.fillStyle = d.color;
        ctx.globalAlpha = 0.72;
        for (let i = 0; i < 5; i++) {
          const a = (i * Math.PI * 2) / 5;
          ctx.beginPath();
          ctx.arc(Math.cos(a) * r * 0.65, Math.sin(a) * r * 0.65, r * 0.45, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.fillStyle = '#facc15';
        ctx.beginPath();
        ctx.arc(0, 0, r * 0.38, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      } else {
        ctx.save();
        ctx.translate(cx, cy);
        ctx.rotate(d.rot);
        ctx.fillStyle = '#7bb62e';
        ctx.globalAlpha = 0.42;
        ctx.beginPath();
        ctx.ellipse(0, 0, r, r * 0.48, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
    }
  }

  function drawApple() {
    const cx = (food.x + 0.5) * tileSize;
    const cy = (food.y + 0.5) * tileSize;
    const pulse = 1 + Math.sin(pulseTime * 5) * 0.06;
    const r = tileSize * 0.39 * pulse;

    ctx.save();
    ctx.translate(cx, cy);

    // Delikatny cień
    ctx.fillStyle = 'rgba(0, 0, 0, 0.18)';
    ctx.beginPath();
    ctx.ellipse(0, r * 0.92, r * 0.7, r * 0.25, 0, 0, Math.PI * 2);
    ctx.fill();

    // Jabłko (czerwone w stylu Google)
    ctx.fillStyle = '#e7471d';
    ctx.beginPath();
    ctx.arc(0, r * 0.08, r, 0, Math.PI * 2);
    ctx.fill();

    // Połysk
    ctx.fillStyle = 'rgba(255, 255, 255, 0.32)';
    ctx.beginPath();
    ctx.ellipse(-r * 0.32, -r * 0.22, r * 0.22, r * 0.36, -0.45, 0, Math.PI * 2);
    ctx.fill();

    // Ogonek
    ctx.strokeStyle = '#6d4c41';
    ctx.lineWidth = Math.max(2, tileSize * 0.09);
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(0, -r * 0.7);
    ctx.quadraticCurveTo(r * 0.1, -r * 1.15, r * 0.28, -r * 1.12);
    ctx.stroke();

    // Listek na jabłku
    ctx.fillStyle = '#65a30d';
    ctx.beginPath();
    ctx.ellipse(-r * 0.28, -r * 0.92, r * 0.32, r * 0.16, -0.5, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
  }

  function drawSnake(alpha) {
    const t = mode === 'playing' ? Math.min(1, Math.max(0, alpha)) : 1;

    // Interpolowane pozycje segmentów
    const points = snake.map((curr, i) => {
      const prev = prevSnake[i] || curr;
      return {
        x: (prev.x + (curr.x - prev.x) * t + 0.5) * tileSize,
        y: (prev.y + (curr.y - prev.y) * t + 0.5) * tileSize,
      };
    });

    if (points.length === 0) return;

    // Cień pod wężem
    ctx.save();
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.strokeStyle = 'rgba(0, 0, 0, 0.14)';
    ctx.lineWidth = tileSize * 0.78;
    ctx.beginPath();
    ctx.moveTo(points[0].x, points[0].y + tileSize * 0.1);
    for (let i = 1; i < points.length; i++) {
      ctx.lineTo(points[i].x, points[i].y + tileSize * 0.1);
    }
    ctx.stroke();
    ctx.restore();

    // Ciało węża (niebieski jak w Google Snake)
    ctx.save();
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.strokeStyle = '#4876ec';
    ctx.lineWidth = tileSize * 0.76;
    ctx.beginPath();
    ctx.moveTo(points[0].x, points[0].y);
    for (let i = 1; i < points.length; i++) {
      ctx.lineTo(points[i].x, points[i].y);
    }
    ctx.stroke();

    // Lekki jaśniejszy pas wzdłuż grzbietu
    ctx.strokeStyle = '#5b8bf5';
    ctx.lineWidth = tileSize * 0.42;
    ctx.stroke();
    ctx.restore();

    // Głowa i oczy
    const head = points[0];
    const angle = Math.atan2(dir.y, dir.x);

    ctx.save();
    ctx.translate(head.x, head.y);
    ctx.rotate(angle);

    // Wysuwający się języczek (gdy jest blisko jabłka lub co jakiś czas)
    if (Math.sin(pulseTime * 4) > 0.65 && mode === 'playing') {
      ctx.fillStyle = '#ef4444';
      ctx.fillRect(tileSize * 0.34, -tileSize * 0.05, tileSize * 0.24, tileSize * 0.1);
    }

    // Białka oczu
    const eyeOffsetX = tileSize * 0.12;
    const eyeOffsetY = tileSize * 0.22;
    const eyeR = tileSize * 0.145;
    const pupilR = tileSize * 0.072;

    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(eyeOffsetX, -eyeOffsetY, eyeR, 0, Math.PI * 2);
    ctx.arc(eyeOffsetX, eyeOffsetY, eyeR, 0, Math.PI * 2);
    ctx.fill();

    // Źrenice
    ctx.fillStyle = '#1e293b';
    ctx.beginPath();
    ctx.arc(eyeOffsetX + eyeR * 0.35, -eyeOffsetY, pupilR, 0, Math.PI * 2);
    ctx.arc(eyeOffsetX + eyeR * 0.35, eyeOffsetY, pupilR, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
  }

  function frame(timestamp) {
    if (!lastFrameTime) lastFrameTime = timestamp;
    const dt = timestamp - lastFrameTime;
    lastFrameTime = timestamp;
    pulseTime += dt / 1000;

    if (mode === 'playing') {
      accumulator += dt;
      while (accumulator >= STEP_MS) {
        stepLogic();
        accumulator -= STEP_MS;
        if (mode !== 'playing') break;
      }
    }

    const alpha = mode === 'playing' ? accumulator / STEP_MS : 1;

    ctx.clearRect(0, 0, canvasSize, canvasSize);
    drawBoard();
    drawApple();
    drawSnake(alpha);

    animId = requestAnimationFrame(frame);
  }

  function queueDirection(x, y) {
    const last = dirQueue.length > 0 ? dirQueue[dirQueue.length - 1] : dir;
    if (last.x === -x && last.y === -y) return;
    if (last.x === x && last.y === y) return;
    if (dirQueue.length < 2) {
      dirQueue.push({ x, y });
    }
  }

  function handleKey(e) {
    if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', ' '].includes(e.key)) {
      e.preventDefault();
    }

    if (mode === 'menu' && (e.key === 'Enter' || e.key === ' ')) {
      startGame();
      return;
    }

    if (mode === 'gameover' && (e.key === 'Enter' || e.key === ' ')) {
      startGame();
      return;
    }

    const k = e.key.toLowerCase();
    if (k === 'arrowup' || k === 'w') queueDirection(0, -1);
    if (k === 'arrowdown' || k === 's') queueDirection(0, 1);
    if (k === 'arrowleft' || k === 'a') queueDirection(-1, 0);
    if (k === 'arrowright' || k === 'd') queueDirection(1, 0);
  }

  window.addEventListener('keydown', handleKey);
  window.addEventListener('resize', resizeBoard);
  startBtn.addEventListener('click', startGame);
  restartBtn.addEventListener('click', startGame);
  backBtn.addEventListener('click', goToMenu);

  closeBtn.addEventListener('click', () => {
    stopTimer();
    if (animId) cancelAnimationFrame(animId);
    window.removeEventListener('keydown', handleKey);
    window.removeEventListener('resize', resizeBoard);
    container.innerHTML = '';
  });

  goToMenu();
  animId = requestAnimationFrame(frame);
}