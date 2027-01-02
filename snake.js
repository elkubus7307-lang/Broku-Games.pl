import { getSnakeLeaderboard, saveSnakeBestScore } from './db.js';

const GRID_COUNT = 17;
const LOCAL_BEST_KEY = 'brokulgames_snake_best';
const LOCAL_COINS_KEY = 'brokulgames_snake_coins';
const LOCAL_OWNED_SKINS_KEY = 'brokulgames_snake_owned_skins';
const LOCAL_ACTIVE_SKIN_KEY = 'brokulgames_snake_active_skin';

const SNAKE_SKINS = [
  {
    id: 'classic',
    name: 'Klasyczny',
    price: 0,
    outer: '#4876ec',
    inner: '#5b8bf5',
    preview: 'linear-gradient(135deg, #4876ec, #5b8bf5)',
  },
  {
    id: 'emerald',
    name: 'Szmaragd',
    price: 20,
    outer: '#059669',
    inner: '#34d399',
    preview: 'linear-gradient(135deg, #059669, #34d399)',
  },
  {
    id: 'grape',
    name: 'Ametyst',
    price: 35,
    outer: '#7c3aed',
    inner: '#c084fc',
    preview: 'linear-gradient(135deg, #7c3aed, #c084fc)',
  },
  {
    id: 'lava',
    name: 'Lawa',
    price: 50,
    outer: '#dc2626',
    inner: '#fb923c',
    preview: 'linear-gradient(135deg, #dc2626, #fb923c)',
  },
  {
    id: 'gold',
    name: 'Złoty',
    price: 80,
    outer: '#ca8a04',
    inner: '#fde047',
    preview: 'linear-gradient(135deg, #ca8a04, #fde047)',
  },
  {
    id: 'rainbow',
    name: 'Tęczowy',
    price: 120,
    rainbow: true,
    outer: '#ec4899',
    inner: '#facc15',
    preview: 'linear-gradient(135deg, #ef4444, #f59e0b, #22c55e, #3b82f6, #a855f7)',
  },
];

export function openSnakeGame(container) {
  if (!container) return;

  const styleId = 'snake-google-styles';
  if (!document.getElementById(styleId)) {
    const style = document.createElement('style');
    style.id = styleId;
    style.textContent = `
      @keyframes snake-bg-stream {
        0% { background-position: 0 0; }
        100% { background-position: 0 180px; }
      }
      @keyframes snake-float {
        0%, 100% { transform: translateY(0px); }
        50% { transform: translateY(-5px); }
      }
      @keyframes snake-pulse-glow {
        0%, 100% { box-shadow: 0 10px 24px rgba(10, 32, 16, 0.38), 0 0 0 0 rgba(250, 204, 21, 0.55); }
        50% { box-shadow: 0 14px 28px rgba(10, 32, 16, 0.45), 0 0 0 10px rgba(250, 204, 21, 0); }
      }

      #snake-modal {
        position: fixed;
        inset: 0;
        width: 100vw;
        height: 100vh;
        z-index: 9999;
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: center;
        gap: 14px;
        padding: 68px 16px 20px;
        box-sizing: border-box;
        overflow: auto;
        font-family: 'Segoe UI', system-ui, -apple-system, sans-serif;
        background-color: #1b3b24;
        background-image: repeating-linear-gradient(
          90deg,
          rgba(255, 255, 255, 0.11) 0px,
          rgba(255, 255, 255, 0.11) 24px,
          transparent 24px,
          transparent 90px
        );
        background-size: 90px 180px;
        animation: snake-bg-stream 14s linear infinite;
      }

      .snake-hud-top-left {
        position: fixed;
        top: 18px;
        left: 18px;
        z-index: 10020;
        display: flex;
        align-items: center;
        gap: 10px;
        flex-wrap: wrap;
      }

      .snake-back-btn {
        height: 44px;
        min-width: 44px;
        padding: 0 13px;
        border-radius: 14px;
        border: 2px solid rgba(255, 255, 255, 0.35);
        background: #23532c;
        color: #f0fdf4;
        font-size: 1.15rem;
        font-weight: 800;
        cursor: pointer;
        display: inline-flex;
        align-items: center;
        gap: 0px;
        overflow: hidden;
        transition:
          padding 0.28s cubic-bezier(.22,1,.36,1),
          gap 0.28s cubic-bezier(.22,1,.36,1),
          background 0.2s ease,
          border-color 0.2s ease,
          box-shadow 0.2s ease;
        box-shadow: 0 4px 12px rgba(0, 0, 0, 0.24);
      }

      .snake-back-btn:hover {
        padding: 0 16px 0 14px;
        gap: 8px;
        background: #2c6837;
        border-color: rgba(255, 255, 255, 0.6);
        box-shadow: 0 6px 16px rgba(0, 0, 0, 0.32);
      }

      .snake-back-arrow {
        display: inline-flex;
        align-items: center;
        justify-content: center;
        transition: transform 0.24s cubic-bezier(.22,1,.36,1);
      }

      .snake-back-btn:hover .snake-back-arrow {
        transform: translateX(-2px);
      }

      .snake-back-label {
        max-width: 0;
        opacity: 0;
        transform: translateX(-6px);
        white-space: nowrap;
        font-size: 0.92rem;
        font-weight: 800;
        letter-spacing: 0.2px;
        transition:
          max-width 0.32s cubic-bezier(.22,1,.36,1),
          opacity 0.22s ease,
          transform 0.32s cubic-bezier(.22,1,.36,1);
      }

      .snake-back-btn:hover .snake-back-label {
        max-width: 190px;
        opacity: 1;
        transform: translateX(0);
      }

      .snake-hud-pill {
        height: 44px;
        padding: 0 16px;
        border-radius: 14px;
        border: 2px solid rgba(255, 255, 255, 0.3);
        background: rgba(20, 48, 26, 0.86);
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

      .snake-hud-pill.coins {
        border-color: rgba(250, 204, 21, 0.55);
        color: #fef08a;
      }

      #snake-board-wrap {
        position: relative;
        border-radius: 20px;
        padding: 12px;
        background: #2f6434;
        box-shadow:
          0 22px 60px rgba(0, 0, 0, 0.45),
          inset 0 2px 0 rgba(255, 255, 255, 0.2);
        display: flex;
        align-items: center;
        justify-content: center;
      }

      #snake-canvas {
        display: block;
        border-radius: 12px;
        box-shadow: inset 0 0 0 2px rgba(0, 0, 0, 0.08);
      }

      .snake-lobby-bar {
        position: absolute;
        bottom: 26px;
        left: 50%;
        transform: translateX(-50%);
        z-index: 10;
        display: flex;
        flex-direction: column;
        align-items: center;
        gap: 10px;
        transition: opacity 0.24s ease, transform 0.24s ease;
      }

      .snake-lobby-bar.hidden {
        opacity: 0;
        transform: translate(-50%, 10px);
        pointer-events: none;
      }

      .snake-overlay {
        position: absolute;
        inset: 12px;
        border-radius: 12px;
        background: rgba(18, 42, 22, 0.56);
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
        font-size: clamp(1.9rem, 5vw, 2.8rem);
        font-weight: 900;
        color: #ffffff;
        letter-spacing: 2px;
        text-shadow: 0 5px 0 #16361c, 0 10px 20px rgba(0, 0, 0, 0.45);
        animation: snake-float 2.6s ease-in-out infinite;
      }

      .snake-subtitle {
        color: #ecfccb;
        font-weight: 700;
        font-size: 0.98rem;
        padding: 6px 14px;
        border-radius: 999px;
        background: rgba(16, 38, 20, 0.72);
        text-shadow: 0 2px 4px rgba(0, 0, 0, 0.4);
        margin: 0;
        text-align: center;
      }

      .snake-primary-btn {
        border: none;
        border-radius: 999px;
        padding: 15px 42px;
        font-size: 1.25rem;
        font-weight: 900;
        letter-spacing: 1px;
        color: #14532d;
        background: linear-gradient(180deg, #fde047 0%, #facc15 100%);
        cursor: pointer;
        box-shadow: 0 10px 25px rgba(10, 32, 16, 0.38);
        animation: snake-pulse-glow 2.2s infinite;
        transition: transform 0.22s cubic-bezier(.34,1.56,.64,1), filter 0.2s ease;
      }

      .snake-primary-btn:hover {
        transform: scale(1.1);
        filter: brightness(1.06);
      }

      .snake-primary-btn:active {
        transform: scale(0.98);
      }

      .snake-bottom-actions {
        display: flex;
        align-items: center;
        justify-content: center;
        gap: 14px;
        flex-wrap: wrap;
        margin-top: 2px;
      }

      .snake-cream-btn {
        position: relative;
        height: 48px;
        min-width: 170px;
        padding: 0 20px;
        border-radius: 12px;
        border: 2px solid #23331d;
        background: #fff8df;
        color: #1e2919;
        font-family: inherit;
        font-size: 1rem;
        font-weight: 900;
        letter-spacing: 0.8px;
        text-transform: uppercase;
        cursor: pointer;
        display: inline-flex;
        align-items: center;
        justify-content: space-between;
        gap: 10px;
        box-shadow: 0 5px 0 #162312, 0 10px 18px rgba(0, 0, 0, 0.35);
        transition: transform 0.16s ease, box-shadow 0.16s ease, background 0.16s ease;
      }

      .snake-cream-btn::before,
      .snake-cream-btn::after {
        content: '•';
        font-size: 0.85rem;
        color: #1e2919;
        line-height: 1;
      }

      .snake-cream-btn:hover {
        background: #fffbeb;
        transform: translateY(-2px);
        box-shadow: 0 7px 0 #162312, 0 12px 20px rgba(0, 0, 0, 0.4);
      }

      .snake-cream-btn:active {
        transform: translateY(3px);
        box-shadow: 0 2px 0 #162312;
      }

      #snake-rank-modal,
      #snake-shop-modal {
        position: fixed;
        inset: 0;
        z-index: 10050;
        background: rgba(8, 20, 12, 0.65);
        backdrop-filter: blur(4px);
        display: flex;
        align-items: center;
        justify-content: center;
        padding: 16px;
        box-sizing: border-box;
      }

      #snake-rank-modal.hidden,
      #snake-shop-modal.hidden {
        display: none;
      }

      .snake-rank-card {
        width: 100%;
        max-width: 470px;
        max-height: 86vh;
        display: flex;
        flex-direction: column;
        border-radius: 20px;
        border: 3px solid #1d2b18;
        background: #fff8e2;
        box-shadow: 0 20px 48px rgba(0, 0, 0, 0.55);
        overflow: hidden;
      }

      .snake-rank-header {
        display: flex;
        align-items: center;
        justify-content: space-between;
        padding: 14px 18px;
        background-color: #f3e1ab;
        background-image: repeating-linear-gradient(
          -45deg,
          rgba(255, 255, 255, 0.34) 0px,
          rgba(255, 255, 255, 0.34) 10px,
          transparent 10px,
          transparent 22px
        );
        border-bottom: 3px solid #1d2b18;
      }

      .snake-rank-heading {
        margin: 0;
        font-size: 1.65rem;
        font-weight: 900;
        letter-spacing: 1px;
        color: #1c2817;
        text-transform: uppercase;
      }

      .snake-modal-close {
        width: 40px;
        height: 40px;
        border-radius: 50%;
        border: 2px solid #1c2817;
        background: #fff8e2;
        color: #1c2817;
        font-size: 1.35rem;
        font-weight: 900;
        line-height: 1;
        cursor: pointer;
        display: inline-flex;
        align-items: center;
        justify-content: center;
        box-shadow: 0 3px 0 #1c2817;
        transition: transform 0.15s ease, background 0.15s ease;
      }

      .snake-modal-close:hover {
        background: #fee2e2;
        transform: scale(1.06);
      }

      .snake-rank-tabs {
        display: grid;
        grid-template-columns: repeat(3, 1fr);
        gap: 10px;
        padding: 12px 16px;
        background: #fff8e2;
        border-bottom: 2px solid rgba(29, 43, 24, 0.18);
      }

      .snake-rank-tab {
        height: 36px;
        border-radius: 10px;
        border: 2px solid #24331e;
        background: #efe2be;
        color: #24331e;
        font-family: inherit;
        font-size: 0.85rem;
        font-weight: 900;
        letter-spacing: 0.6px;
        text-transform: uppercase;
        cursor: pointer;
        box-shadow: 0 3px 0 #24331e;
        transition: transform 0.14s ease, background 0.14s ease;
      }

      .snake-rank-tab.active {
        background: #f5b927;
        color: #1c2817;
      }

      .snake-rank-tab:hover {
        transform: translateY(-1px);
      }

      .snake-rank-body {
        padding: 14px 16px 18px;
        overflow-y: auto;
        display: flex;
        flex-direction: column;
        gap: 10px;
      }

      .snake-rank-row {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 12px;
        padding: 8px 14px;
        border-radius: 14px;
        border: 2px solid #24331e;
        background: #fffdf5;
        box-shadow: 0 3px 0 rgba(29, 43, 24, 0.25);
      }

      .snake-rank-left {
        display: flex;
        align-items: center;
        gap: 12px;
        min-width: 0;
      }

      .snake-rank-pos {
        width: 30px;
        height: 30px;
        border-radius: 50%;
        border: 2px solid #24331e;
        display: inline-flex;
        align-items: center;
        justify-content: center;
        font-weight: 900;
        font-size: 0.9rem;
        flex-shrink: 0;
        background: #e5e7eb;
        color: #1f2937;
      }

      .snake-rank-pos.pos-1 { background: #f5b927; color: #1c2817; }
      .snake-rank-pos.pos-2 { background: #cbd5e1; color: #1e293b; }
      .snake-rank-pos.pos-3 { background: #d9824b; color: #1c1917; }

      .snake-rank-avatar {
        width: 34px;
        height: 34px;
        border-radius: 50%;
        border: 2px solid #24331e;
        background: linear-gradient(135deg, #fde047, #65a30d);
        color: #142610;
        font-weight: 900;
        font-size: 0.95rem;
        display: inline-flex;
        align-items: center;
        justify-content: center;
        flex-shrink: 0;
      }

      .snake-rank-name {
        font-weight: 900;
        font-size: 1.05rem;
        color: #1c2817;
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
      }

      .snake-rank-score {
        display: inline-flex;
        align-items: center;
        gap: 6px;
        font-weight: 900;
        font-size: 1.1rem;
        color: #1c2817;
        flex-shrink: 0;
      }

      .snake-rank-msg {
        text-align: center;
        padding: 16px;
        font-weight: 800;
        color: #374151;
      }

      .snake-shop-balance {
        display: flex;
        align-items: center;
        justify-content: space-between;
        padding: 10px 16px;
        background: #efe2be;
        border-bottom: 2px solid rgba(29, 43, 24, 0.18);
        font-weight: 900;
        color: #1c2817;
        font-size: 1rem;
      }

      .snake-shop-grid {
        padding: 16px;
        overflow-y: auto;
        display: grid;
        grid-template-columns: repeat(2, 1fr);
        gap: 12px;
      }

      .snake-skin-card {
        display: flex;
        flex-direction: column;
        align-items: center;
        gap: 8px;
        padding: 12px;
        border-radius: 14px;
        border: 2px solid #24331e;
        background: #fffdf5;
        box-shadow: 0 3px 0 rgba(29, 43, 24, 0.25);
        text-align: center;
      }

      .snake-skin-card.equipped {
        background: #fef9c3;
        border-color: #ca8a04;
      }

      .snake-skin-preview {
        width: 100%;
        height: 36px;
        border-radius: 999px;
        border: 2px solid #24331e;
        box-shadow: inset 0 -4px 0 rgba(0, 0, 0, 0.16);
      }

      .snake-skin-name {
        font-weight: 900;
        font-size: 1rem;
        color: #1c2817;
      }

      .snake-skin-btn {
        width: 100%;
        height: 34px;
        border-radius: 10px;
        border: 2px solid #24331e;
        font-family: inherit;
        font-size: 0.85rem;
        font-weight: 900;
        text-transform: uppercase;
        cursor: pointer;
        box-shadow: 0 2px 0 #24331e;
        transition: transform 0.12s ease, filter 0.12s ease;
      }

      .snake-skin-btn.buy {
        background: #facc15;
        color: #1c2817;
      }

      .snake-skin-btn.equip {
        background: #86efac;
        color: #14532d;
      }

      .snake-skin-btn.equipped {
        background: #22c55e;
        color: #ffffff;
        cursor: default;
      }

      .snake-skin-btn.disabled {
        background: #e5e7eb;
        color: #6b7280;
        cursor: not-allowed;
        box-shadow: none;
      }

      .snake-skin-btn:not(.disabled):not(.equipped):hover {
        transform: translateY(-1px);
        filter: brightness(1.04);
      }
    `;
    document.head.appendChild(style);
  }

  container.innerHTML = `
    <div id="snake-modal">
      <div class="snake-hud-top-left">
        <button id="snake-back" class="snake-back-btn" type="button" title="Powrót do lobby BrokułGames">
          <span class="snake-back-arrow">←</span>
          <span class="snake-back-label">Powrót do lobby</span>
        </button>
        <div class="snake-hud-pill" title="Zebrane brokuły">
          <span style="font-size:1.25rem;">🥦</span>
          <span id="snake-score">0</span>
        </div>
        <div class="snake-hud-pill coins" title="Twoje monety">
          <span style="font-size:1.15rem;">🪙</span>
          <span id="snake-coins">0</span>
        </div>
        <div class="snake-hud-pill" title="Czas gry">
          <span style="font-size:1.15rem;">⏱️</span>
          <span id="snake-timer">00:00</span>
        </div>
      </div>

      <div id="snake-board-wrap">
        <canvas id="snake-canvas"></canvas>

        <div id="snake-lobby-bar" class="snake-lobby-bar">
          <div class="snake-subtitle" id="snake-lobby-best">Steruj strzałkami lub WASD</div>
          <button id="snake-start-btn" class="snake-primary-btn" type="button">▶ ZAGRAJ</button>
        </div>

        <div id="snake-gameover-overlay" class="snake-overlay hidden">
          <h2 class="snake-title">KONIEC GRY</h2>
          <div class="snake-subtitle" id="snake-final-stats">🥦 0  •  ⏱️ 00:00</div>
          <button id="snake-restart-btn" class="snake-primary-btn" type="button">↻ ZAGRAJ PONOWNIE</button>
        </div>
      </div>

      <div class="snake-bottom-actions">
        <button id="snake-shop-btn" class="snake-cream-btn" type="button">
          <span>🛒 SKLEP</span>
        </button>
        <button id="snake-rank-btn" class="snake-cream-btn" type="button">
          <span>📊 RANKING</span>
        </button>
      </div>

      <div id="snake-shop-modal" class="hidden">
        <div class="snake-rank-card">
          <div class="snake-rank-header">
            <h2 class="snake-rank-heading">SKLEP</h2>
            <button id="snake-shop-close" class="snake-modal-close" type="button" title="Zamknij sklep">×</button>
          </div>
          <div class="snake-shop-balance">
            <span>Skórki węża (1 🥦 = 1 🪙)</span>
            <span>🪙 <span id="snake-shop-coins">0</span></span>
          </div>
          <div id="snake-shop-grid" class="snake-shop-grid"></div>
        </div>
      </div>

      <div id="snake-rank-modal" class="hidden">
        <div class="snake-rank-card">
          <div class="snake-rank-header">
            <h2 class="snake-rank-heading">RANKING</h2>
            <button id="snake-rank-close" class="snake-modal-close" type="button" title="Zamknij ranking">×</button>
          </div>
          <div class="snake-rank-tabs">
            <button type="button" class="snake-rank-tab active" data-rank-tab="classic">CLASSIC</button>
            <button type="button" class="snake-rank-tab" data-rank-tab="fast">FAST</button>
            <button type="button" class="snake-rank-tab" data-rank-tab="walls">WALLS</button>
          </div>
          <div id="snake-rank-body" class="snake-rank-body">
            <div class="snake-rank-msg">Ładowanie rankingu...</div>
          </div>
        </div>
      </div>
    </div>
  `;

  const canvas = document.getElementById('snake-canvas');
  const ctx = canvas.getContext('2d');
  const scoreEl = document.getElementById('snake-score');
  const coinsEl = document.getElementById('snake-coins');
  const shopCoinsEl = document.getElementById('snake-shop-coins');
  const timerEl = document.getElementById('snake-timer');
  const backBtn = document.getElementById('snake-back');
  const lobbyBar = document.getElementById('snake-lobby-bar');
  const lobbyBestEl = document.getElementById('snake-lobby-best');
  const gameOverOverlay = document.getElementById('snake-gameover-overlay');
  const startBtn = document.getElementById('snake-start-btn');
  const restartBtn = document.getElementById('snake-restart-btn');
  const finalStatsEl = document.getElementById('snake-final-stats');
  const shopBtn = document.getElementById('snake-shop-btn');
  const shopModal = document.getElementById('snake-shop-modal');
  const shopCloseBtn = document.getElementById('snake-shop-close');
  const shopGridEl = document.getElementById('snake-shop-grid');
  const rankBtn = document.getElementById('snake-rank-btn');
  const rankModal = document.getElementById('snake-rank-modal');
  const rankCloseBtn = document.getElementById('snake-rank-close');
  const rankBodyEl = document.getElementById('snake-rank-body');
  const rankTabs = Array.from(document.querySelectorAll('.snake-rank-tab'));

  let activeRankTab = 'classic';
  let tileSize = 32;
  let canvasSize = GRID_COUNT * tileSize;

  function getCoins() {
    try {
      const parsed = Number(localStorage.getItem(LOCAL_COINS_KEY));
      return Number.isFinite(parsed) && parsed > 0 ? Math.floor(parsed) : 0;
    } catch {
      return 0;
    }
  }

  function setCoins(val) {
    const clean = Math.max(0, Math.floor(Number(val) || 0));
    try {
      localStorage.setItem(LOCAL_COINS_KEY, String(clean));
    } catch {}
    coinsEl.textContent = String(clean);
    shopCoinsEl.textContent = String(clean);
  }

  function addCoins(amount) {
    setCoins(getCoins() + amount);
  }

  function getOwnedSkins() {
    try {
      const raw = JSON.parse(localStorage.getItem(LOCAL_OWNED_SKINS_KEY) || '["classic"]');
      const arr = Array.isArray(raw) ? raw : ['classic'];
      if (!arr.includes('classic')) arr.unshift('classic');
      return arr;
    } catch {
      return ['classic'];
    }
  }

  function saveOwnedSkins(list) {
    try {
      localStorage.setItem(LOCAL_OWNED_SKINS_KEY, JSON.stringify(list));
    } catch {}
  }

  function getActiveSkinId() {
    try {
      const id = localStorage.getItem(LOCAL_ACTIVE_SKIN_KEY) || 'classic';
      return SNAKE_SKINS.some((s) => s.id === id) ? id : 'classic';
    } catch {
      return 'classic';
    }
  }

  function setActiveSkinId(id) {
    try {
      localStorage.setItem(LOCAL_ACTIVE_SKIN_KEY, id);
    } catch {}
  }

  function getActiveSkin() {
    const id = getActiveSkinId();
    return SNAKE_SKINS.find((s) => s.id === id) || SNAKE_SKINS[0];
  }

  function renderShop() {
    const coins = getCoins();
    const owned = getOwnedSkins();
    const activeId = getActiveSkinId();
    shopCoinsEl.textContent = String(coins);

    shopGridEl.innerHTML = SNAKE_SKINS.map((skin) => {
      const isOwned = owned.includes(skin.id);
      const isEquipped = activeId === skin.id;
      const canAfford = coins >= skin.price;

      let btnHtml = '';
      if (isEquipped) {
        btnHtml = `<button class="snake-skin-btn equipped" type="button" disabled>✓ Założona</button>`;
      } else if (isOwned) {
        btnHtml = `<button class="snake-skin-btn equip" type="button" data-skin-action="equip" data-skin-id="${skin.id}">Załóż</button>`;
      } else if (canAfford) {
        btnHtml = `<button class="snake-skin-btn buy" type="button" data-skin-action="buy" data-skin-id="${skin.id}">Kup • 🪙 ${skin.price}</button>`;
      } else {
        btnHtml = `<button class="snake-skin-btn disabled" type="button" disabled>🪙 ${skin.price}</button>`;
      }

      return `
        <div class="snake-skin-card ${isEquipped ? 'equipped' : ''}">
          <div class="snake-skin-preview" style="background: ${skin.preview};"></div>
          <div class="snake-skin-name">${skin.name}</div>
          ${btnHtml}
        </div>
      `;
    }).join('');

    shopGridEl.querySelectorAll('[data-skin-action]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const action = btn.dataset.skinAction;
        const skinId = btn.dataset.skinId;
        const skin = SNAKE_SKINS.find((s) => s.id === skinId);
        if (!skin) return;

        if (action === 'buy') {
          const currentCoins = getCoins();
          const currentOwned = getOwnedSkins();
          if (currentCoins >= skin.price && !currentOwned.includes(skin.id)) {
            setCoins(currentCoins - skin.price);
            currentOwned.push(skin.id);
            saveOwnedSkins(currentOwned);
            setActiveSkinId(skin.id);
            renderShop();
          }
        } else if (action === 'equip') {
          setActiveSkinId(skin.id);
          renderShop();
        }
      });
    });
  }

  function getLocalBest() {
    try {
      const raw = localStorage.getItem(LOCAL_BEST_KEY);
      const parsed = Number(raw);
      return Number.isFinite(parsed) && parsed > 0 ? Math.floor(parsed) : 0;
    } catch {
      return 0;
    }
  }

  function saveLocalBest(candidateScore) {
    const clean = Math.max(0, Number(candidateScore) || 0);
    const current = getLocalBest();
    const isNewRecord = clean > current;
    const nextBest = isNewRecord ? clean : current;
    try {
      localStorage.setItem(LOCAL_BEST_KEY, String(nextBest));
    } catch {}
    return { bestScore: nextBest, isNewRecord };
  }

  function updateLobbyBestText() {
    const localBest = getLocalBest();
    lobbyBestEl.textContent =
      localBest > 0
        ? `Steruj strzałkami lub WASD  •  🏆 Rekord: ${localBest}`
        : 'Steruj strzałkami lub WASD';
  }

  function resizeBoard() {
    const maxW = window.innerWidth - 48;
    const maxH = window.innerHeight - 185;
    const target = Math.max(280, Math.min(maxW, maxH, 620));
    tileSize = Math.floor(target / GRID_COUNT);
    canvasSize = tileSize * GRID_COUNT;
    canvas.width = canvasSize;
    canvas.height = canvasSize;
  }
  resizeBoard();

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

  let snake = [];
  let prevSnake = [];
  let food = { x: 12, y: 8 };
  let dir = { x: 1, y: 0 };
  let nextDir = { x: 1, y: 0 };
  let dirQueue = [];
  let score = 0;
  let elapsedSeconds = 0;
  let mode = 'menu';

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

  function escapeHtml(value) {
    return String(value ?? '').replace(/[&<>"']/g, (ch) => ({
      '&': '&amp;',
      '<': '&lt;',
      '>': '&gt;',
      '"': '&quot;',
      "'": '&#39;',
    }[ch]));
  }

  function getActivePlayer() {
    return (
      localStorage.getItem('brokulgames_user') ||
      localStorage.getItem('brokulgames_username') ||
      localStorage.getItem('activeUser') ||
      ''
    ).trim();
  }

  async function renderLeaderboard() {
    if (!rankBodyEl) return;

    if (activeRankTab !== 'classic') {
      rankBodyEl.innerHTML = '<div class="snake-rank-msg">Ranking dla tego trybu wkrótce.</div>';
      return;
    }

    const { leaderboard, error } = await getSnakeLeaderboard(15);

    if (error) {
      rankBodyEl.innerHTML = `<div class="snake-rank-msg">Błąd bazy: ${escapeHtml(error.message || 'sprawdź kolumnę snake_best_score i RLS')}</div>`;
      return;
    }

    if (!leaderboard.length) {
      rankBodyEl.innerHTML = '<div class="snake-rank-msg">Brak wyników w bazie.</div>';
      return;
    }

    rankBodyEl.innerHTML = leaderboard
      .map((entry, idx) => {
        const pos = idx + 1;
        const posClass = pos === 1 ? 'pos-1' : pos === 2 ? 'pos-2' : pos === 3 ? 'pos-3' : '';
        const initial = escapeHtml((entry.username || '?').charAt(0).toUpperCase());
        return `
          <div class="snake-rank-row">
            <div class="snake-rank-left">
              <span class="snake-rank-pos ${posClass}">${pos}</span>
              <span class="snake-rank-avatar">${initial}</span>
              <span class="snake-rank-name">${escapeHtml(entry.username)}</span>
            </div>
            <span class="snake-rank-score">🥦 ${entry.bestScore}</span>
          </div>
        `;
      })
      .join('');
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

  function goToLobby() {
    stopTimer();
    if (animId) cancelAnimationFrame(animId);
    window.removeEventListener('keydown', handleKey);
    window.removeEventListener('resize', resizeBoard);
    container.innerHTML = '';
  }

  function startGame() {
    resetState();
    mode = 'playing';
    lobbyBar.classList.add('hidden');
    gameOverOverlay.classList.add('hidden');
    startTimer();
  }

  function triggerGameOver() {
    if (mode === 'gameover') return;
    mode = 'gameover';
    stopTimer();

    const finalScore = score;
    const finalTime = formatTime(elapsedSeconds);
    const { bestScore: localBest, isNewRecord } = saveLocalBest(finalScore);
    updateLobbyBestText();

    finalStatsEl.textContent = isNewRecord
      ? `🥦 ${finalScore} (+${finalScore} 🪙)  •  ⏱️ ${finalTime}  •  🏆 Nowy rekord: ${localBest}`
      : `🥦 ${finalScore} (+${finalScore} 🪙)  •  ⏱️ ${finalTime}  •  🏆 Rekord: ${localBest}`;
    gameOverOverlay.classList.remove('hidden');

    const player = getActivePlayer();
    if (!player) {
      renderLeaderboard();
      return;
    }

    saveSnakeBestScore(player, finalScore).then(({ bestScore, updated }) => {
      const topBest = Math.max(localBest, Number(bestScore) || 0);
      saveLocalBest(topBest);
      updateLobbyBestText();
      finalStatsEl.textContent = updated || isNewRecord
        ? `🥦 ${finalScore} (+${finalScore} 🪙)  •  ⏱️ ${finalTime}  •  🏆 Nowy rekord: ${topBest}`
        : `🥦 ${finalScore} (+${finalScore} 🪙)  •  ⏱️ ${finalTime}  •  🏆 Rekord: ${topBest}`;
      renderLeaderboard();
    });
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
      addCoins(1);
      food = randomFood();
      prevSnake.push({ ...prevSnake[prevSnake.length - 1] });
    } else {
      snake.pop();
    }
  }

  function drawBoard() {
    for (let y = 0; y < GRID_COUNT; y++) {
      for (let x = 0; x < GRID_COUNT; x++) {
        ctx.fillStyle = (x + y) % 2 === 0 ? '#aad751' : '#a2d149';
        ctx.fillRect(x * tileSize, y * tileSize, tileSize, tileSize);
      }
    }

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

  function drawBroccoli() {
    const cx = (food.x + 0.5) * tileSize;
    const cy = (food.y + 0.5) * tileSize;
    const bob = Math.sin(pulseTime * 4.2) * (tileSize * 0.05);
    const pulse = 1 + Math.sin(pulseTime * 5.2) * 0.07;
    const s = tileSize * 0.54 * pulse;

    ctx.save();
    ctx.translate(cx, cy + bob);

    ctx.fillStyle = 'rgba(0, 0, 0, 0.22)';
    ctx.beginPath();
    ctx.ellipse(0, s * 0.82 - bob * 0.6, s * 0.56, s * 0.19, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#84cc16';
    ctx.strokeStyle = '#365314';
    ctx.lineWidth = Math.max(1.6, tileSize * 0.045);
    ctx.lineJoin = 'round';
    ctx.beginPath();
    ctx.moveTo(-s * 0.22, s * 0.08);
    ctx.lineTo(s * 0.22, s * 0.08);
    ctx.lineTo(s * 0.17, s * 0.7);
    ctx.quadraticCurveTo(0, s * 0.84, -s * 0.17, s * 0.7);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#a3e635';
    ctx.beginPath();
    ctx.moveTo(-s * 0.15, s * 0.14);
    ctx.lineTo(-s * 0.03, s * 0.14);
    ctx.lineTo(-s * 0.05, s * 0.7);
    ctx.lineTo(-s * 0.13, s * 0.66);
    ctx.closePath();
    ctx.fill();

    ctx.strokeStyle = '#365314';
    ctx.lineWidth = Math.max(1.3, tileSize * 0.036);
    ctx.beginPath();
    ctx.moveTo(-s * 0.08, s * 0.36);
    ctx.quadraticCurveTo(-s * 0.28, s * 0.3, -s * 0.34, s * 0.12);
    ctx.moveTo(s * 0.08, s * 0.36);
    ctx.quadraticCurveTo(s * 0.28, s * 0.3, s * 0.34, s * 0.12);
    ctx.stroke();

    const florets = [
      { x: -s * 0.44, y: -s * 0.02, r: s * 0.34 },
      { x: s * 0.44, y: -s * 0.02, r: s * 0.34 },
      { x: -s * 0.25, y: -s * 0.32, r: s * 0.36 },
      { x: s * 0.25, y: -s * 0.32, r: s * 0.36 },
      { x: 0, y: -s * 0.42, r: s * 0.32 },
      { x: 0, y: -s * 0.1, r: s * 0.38 },
    ];

    ctx.fillStyle = '#14532d';
    for (const f of florets) {
      ctx.beginPath();
      ctx.arc(f.x, f.y, f.r + s * 0.045, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.fillStyle = '#15803d';
    for (const f of florets) {
      ctx.beginPath();
      ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.fillStyle = '#22c55e';
    for (const f of florets) {
      ctx.beginPath();
      ctx.arc(f.x - f.r * 0.12, f.y - f.r * 0.16, f.r * 0.7, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.fillStyle = '#4ade80';
    const bumps = [
      { x: -s * 0.34, y: -s * 0.42, r: s * 0.11 },
      { x: -s * 0.08, y: -s * 0.52, r: s * 0.12 },
      { x: s * 0.22, y: -s * 0.4, r: s * 0.1 },
      { x: -s * 0.5, y: -s * 0.12, r: s * 0.09 },
      { x: s * 0.38, y: -s * 0.12, r: s * 0.09 },
      { x: -s * 0.08, y: -s * 0.18, r: s * 0.12 },
    ];
    for (const b of bumps) {
      ctx.beginPath();
      ctx.arc(b.x, b.y, b.r, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.fillStyle = 'rgba(220, 252, 231, 0.55)';
    ctx.beginPath();
    ctx.ellipse(-s * 0.12, -s * 0.54, s * 0.15, s * 0.075, -0.35, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
  }

  function drawSnake(alpha) {
    const t = mode === 'playing' ? Math.min(1, Math.max(0, alpha)) : 1;
    const skin = getActiveSkin();

    const points = snake.map((curr, i) => {
      const prev = prevSnake[i] || curr;
      const baseX = (prev.x + (curr.x - prev.x) * t + 0.5) * tileSize;
      const baseY = (prev.y + (curr.y - prev.y) * t + 0.5) * tileSize;

      const wave =
        mode === 'playing' && i > 0
          ? Math.sin(pulseTime * 9 - i * 0.85) * (tileSize * 0.045)
          : 0;

      const dx = curr.x - prev.x;
      const dy = curr.y - prev.y;
      const isHoriz = Math.abs(dx) >= Math.abs(dy);

      return {
        x: baseX + (isHoriz ? 0 : wave),
        y: baseY + (isHoriz ? wave : 0),
      };
    });

    if (points.length === 0) return;

    ctx.save();
    for (let i = points.length - 1; i >= 0; i--) {
      const progress = i / Math.max(1, points.length - 1);
      const r = tileSize * (0.41 - progress * 0.13);
      ctx.fillStyle = 'rgba(0, 0, 0, 0.16)';
      ctx.beginPath();
      ctx.arc(points[i].x, points[i].y + tileSize * 0.1, r, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();

    ctx.save();
    for (let i = points.length - 1; i >= 0; i--) {
      const p = points[i];
      const progress = i / Math.max(1, points.length - 1);
      const r = tileSize * (0.41 - progress * 0.13);

      let outerColor = skin.outer;
      let innerColor = skin.inner;

      if (skin.rainbow) {
        const hue = (i * 28 - pulseTime * 150) % 360;
        outerColor = `hsl(${hue}, 82%, 44%)`;
        innerColor = `hsl(${hue}, 92%, 62%)`;
      }

      ctx.fillStyle = outerColor;
      ctx.beginPath();
      ctx.arc(p.x, p.y, r, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = innerColor;
      ctx.beginPath();
      ctx.arc(p.x, p.y - r * 0.08, r * 0.78, 0, Math.PI * 2);
      ctx.fill();

      if (i > 0 && i % 2 === 0 && !skin.rainbow) {
        ctx.fillStyle = 'rgba(255, 255, 255, 0.18)';
        ctx.beginPath();
        ctx.arc(p.x, p.y, r * 0.45, 0, Math.PI * 2);
        ctx.fill();
      }

      ctx.fillStyle = 'rgba(255, 255, 255, 0.28)';
      ctx.beginPath();
      ctx.ellipse(p.x - r * 0.18, p.y - r * 0.34, r * 0.32, r * 0.14, -0.35, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();

    const head = points[0];
    const angle = Math.atan2(dir.y, dir.x);

    ctx.save();
    ctx.translate(head.x, head.y);
    ctx.rotate(angle);

    if (Math.sin(pulseTime * 4.5) > 0.55 && mode === 'playing') {
      const tongueLen = tileSize * (0.28 + Math.sin(pulseTime * 18) * 0.05);
      ctx.strokeStyle = '#ef4444';
      ctx.lineWidth = Math.max(2, tileSize * 0.06);
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(tileSize * 0.32, 0);
      ctx.lineTo(tileSize * 0.32 + tongueLen, 0);
      ctx.moveTo(tileSize * 0.32 + tongueLen, 0);
      ctx.lineTo(tileSize * 0.32 + tongueLen + tileSize * 0.08, -tileSize * 0.06);
      ctx.moveTo(tileSize * 0.32 + tongueLen, 0);
      ctx.lineTo(tileSize * 0.32 + tongueLen + tileSize * 0.08, tileSize * 0.06);
      ctx.stroke();
    }

    ctx.fillStyle = 'rgba(15, 23, 42, 0.35)';
    ctx.beginPath();
    ctx.arc(tileSize * 0.29, -tileSize * 0.09, tileSize * 0.028, 0, Math.PI * 2);
    ctx.arc(tileSize * 0.29, tileSize * 0.09, tileSize * 0.028, 0, Math.PI * 2);
    ctx.fill();

    const eyeOffsetX = tileSize * 0.1;
    const eyeOffsetY = tileSize * 0.22;
    const eyeR = tileSize * 0.15;
    const pupilR = tileSize * 0.075;

    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(eyeOffsetX, -eyeOffsetY, eyeR, 0, Math.PI * 2);
    ctx.arc(eyeOffsetX, eyeOffsetY, eyeR, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#1e293b';
    ctx.beginPath();
    ctx.arc(eyeOffsetX + eyeR * 0.35, -eyeOffsetY, pupilR, 0, Math.PI * 2);
    ctx.arc(eyeOffsetX + eyeR * 0.35, eyeOffsetY, pupilR, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(eyeOffsetX + eyeR * 0.5, -eyeOffsetY - pupilR * 0.35, pupilR * 0.32, 0, Math.PI * 2);
    ctx.arc(eyeOffsetX + eyeR * 0.5, eyeOffsetY - pupilR * 0.35, pupilR * 0.32, 0, Math.PI * 2);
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
    drawBroccoli();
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
    if (e.key === 'Escape') {
      if (!rankModal.classList.contains('hidden')) {
        rankModal.classList.add('hidden');
        return;
      }
      if (!shopModal.classList.contains('hidden')) {
        shopModal.classList.add('hidden');
        return;
      }
    }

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
  backBtn.addEventListener('click', goToLobby);

  shopBtn.addEventListener('click', () => {
    shopModal.classList.remove('hidden');
    renderShop();
  });

  shopCloseBtn.addEventListener('click', () => {
    shopModal.classList.add('hidden');
  });

  shopModal.addEventListener('click', (e) => {
    if (e.target === shopModal) {
      shopModal.classList.add('hidden');
    }
  });

  rankBtn.addEventListener('click', () => {
    rankModal.classList.remove('hidden');
    renderLeaderboard();
  });

  rankCloseBtn.addEventListener('click', () => {
    rankModal.classList.add('hidden');
  });

  rankModal.addEventListener('click', (e) => {
    if (e.target === rankModal) {
      rankModal.classList.add('hidden');
    }
  });

  rankTabs.forEach((tab) => {
    tab.addEventListener('click', () => {
      activeRankTab = tab.dataset.rankTab || 'classic';
      rankTabs.forEach((t) => t.classList.toggle('active', t === tab));
      renderLeaderboard();
    });
  });

  setCoins(getCoins());
  resetState();
  updateLobbyBestText();
  mode = 'menu';
  lobbyBar.classList.remove('hidden');
  gameOverOverlay.classList.add('hidden');
  renderLeaderboard();
  animId = requestAnimationFrame(frame);
}