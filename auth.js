import { findPlayerByUsername, hashPassword, registerPlayer } from './db.js';

const authScreen = document.getElementById('auth-screen');
const portalShell = document.getElementById('portal-shell');
const loginView = document.getElementById('login-view');
const registerView = document.getElementById('register-view');
const goRegisterBtn = document.getElementById('go-register');
const goLoginBtn = document.getElementById('go-login');

const loginForm = document.getElementById('login-form');
const registerForm = document.getElementById('register-form');
const loginMsg = document.getElementById('login-msg');
const regMsg = document.getElementById('reg-msg');
const activePlayerName = document.getElementById('active-player-name');
const logoutBtn = document.getElementById('logout-btn');

// Przełączanie widoku Logowanie <-> Rejestracja z animacją
function showAuthMode(mode) {
  loginMsg.textContent = '';
  regMsg.textContent = '';

  if (mode === 'register') {
    loginView.style.display = 'none';
    registerView.style.display = 'block';
    registerView.style.animation = 'none';
    void registerView.offsetWidth;
    registerView.style.animation = 'formFade 0.24s ease';
  } else {
    registerView.style.display = 'none';
    loginView.style.display = 'block';
    loginView.style.animation = 'none';
    void loginView.offsetWidth;
    loginView.style.animation = 'formFade 0.24s ease';
  }
}

goRegisterBtn.addEventListener('click', () => showAuthMode('register'));
goLoginBtn.addEventListener('click', () => showAuthMode('login'));

// Przyciski "oczka" do pokazywania / ukrywania haseł
document.querySelectorAll('.eye-btn').forEach((btn) => {
  btn.addEventListener('click', () => {
    const inputId = btn.getAttribute('data-target');
    const input = document.getElementById(inputId);
    if (!input) return;
    const isHidden = input.type === 'password';
    input.type = isHidden ? 'text' : 'password';
    btn.textContent = isHidden ? '🙈' : '👁️';
  });
});

function enterPortal(username, instant = false) {
  activePlayerName.textContent = username;
  localStorage.setItem('brokulgames_user', username);

  if (instant) {
    authScreen.style.display = 'none';
    portalShell.classList.add('active');
    return;
  }

  authScreen.classList.add('is-leaving');
  setTimeout(() => {
    authScreen.style.display = 'none';
    authScreen.classList.remove('is-leaving');
    portalShell.classList.add('active');
  }, 260);
}

function leavePortal() {
  localStorage.removeItem('brokulgames_user');
  portalShell.classList.remove('active');
  authScreen.style.display = 'flex';
  authScreen.style.animation = 'none';
  void authScreen.offsetWidth;
  authScreen.style.animation = 'screenEnter 0.32s cubic-bezier(0.22, 1, 0.36, 1) both';
  showAuthMode('login');
}

const savedUser = localStorage.getItem('brokulgames_user');
if (savedUser) {
  enterPortal(savedUser, true);
}

registerForm.addEventListener('submit', async (e) => {
  e.preventDefault();
  regMsg.className = 'auth-msg';
  regMsg.textContent = 'Tworzenie konta...';

  const username = document.getElementById('reg-username').value.trim();
  const password = document.getElementById('reg-password').value;
  const passwordRepeat = document.getElementById('reg-password-repeat').value;

  if (password !== passwordRepeat) {
    regMsg.className = 'auth-msg err';
    regMsg.textContent = 'Hasła nie są takie same. Popraw powtórzenie hasła.';
    return;
  }

  try {
    const { error } = await registerPlayer(username, password);

    if (error) {
      regMsg.className = 'auth-msg err';
      regMsg.textContent = error.code === '23505'
        ? 'Taki nick już istnieje — wybierz inny.'
        : `Błąd rejestracji: ${error.message}`;
      return;
    }

    regMsg.className = 'auth-msg ok';
    regMsg.textContent = 'Konto utworzone! Przełączam na logowanie...';
    registerForm.reset();

    setTimeout(() => {
      showAuthMode('login');
      document.getElementById('login-username').value = username;
      loginMsg.className = 'auth-msg ok';
      loginMsg.textContent = 'Konto gotowe — wpisz hasło i zaloguj się.';
    }, 650);
  } catch {
    regMsg.className = 'auth-msg err';
    regMsg.textContent = 'Wystąpił błąd zapisu konta.';
  }
});

loginForm.addEventListener('submit', async (e) => {
  e.preventDefault();
  loginMsg.className = 'auth-msg';
  loginMsg.textContent = 'Logowanie...';

  const username = document.getElementById('login-username').value.trim();
  const password = document.getElementById('login-password').value;

  try {
    const passwordHash = await hashPassword(password);
    const { data, error } = await findPlayerByUsername(username);

    if (error) {
      loginMsg.className = 'auth-msg err';
      loginMsg.textContent = `Błąd logowania: ${error.message}`;
      return;
    }

    if (!data || data.password_hash !== passwordHash) {
      loginMsg.className = 'auth-msg err';
      loginMsg.textContent = 'Nieprawidłowa nazwa użytkownika lub hasło.';
      return;
    }

    loginMsg.className = 'auth-msg ok';
    loginMsg.textContent = `Witaj, ${data.username}!`;
    loginForm.reset();

    setTimeout(() => {
      enterPortal(data.username, false);
    }, 280);
  } catch {
    loginMsg.className = 'auth-msg err';
    loginMsg.textContent = 'Wystąpił błąd podczas logowania.';
  }
});

logoutBtn.addEventListener('click', leavePortal);

const gameHost = document.getElementById('game-host');

document.addEventListener('click', async (e) => {
  const btn = e.target.closest('[data-start-game="snake"]');
  if (!btn || !gameHost) return;

  const { openSnakeGame } = await import('./snake.js');
  openSnakeGame(gameHost);
});
