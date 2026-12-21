const WORDS = (window.SLO_WORDS && window.SLO_WORDS.length > 0)
  ? window.SLO_WORDS
  : ["BOŽIČ","VEČERJA","SMREČICA","DARILO","SNEŽINKA","PRAZNIK","DRUŽINA","SVEČA","ZVEZDA","KRIŽANKA"];

const MAX_MISTAKES = 8;
const SLO_ALPHA = ['A','B','C','Č','D','E','F','G','H','I','J','K','L','M','N','O','P','R','S','Š','T','U','V','Z','Ž'];

let currentWord = "";
let guessedLetters = new Set();
let wrongGuesses = 0;
let isPeekEnabled = false;
let gameEnded = false;

function startRound(customWord = null) {
  if (customWord && customWord.trim().length > 0) {
    currentWord = customWord.trim().toUpperCase();
  } else {
    const mode = document.getElementById('poolSelect').value;
    const pool = mode === 'easy' ? WORDS.slice(0, 1500) : mode === 'medium' ? WORDS.slice(0, 5000) : WORDS;
    currentWord = pool[Math.floor(Math.random() * pool.length)].toUpperCase();
  }
  guessedLetters.clear(); wrongGuesses = 0; isPeekEnabled = false; gameEnded = false;
  document.getElementById('statusBanner').innerHTML = '';
  document.getElementById('toggleSecretBtn').textContent = 'Pokaži rešitev';
  document.getElementById('mistakes').textContent = `Napake: 0 / ${MAX_MISTAKES}`;
  renderGame();
}

function handleLetterGuess(letter) {
  if (gameEnded) return;
  const ch = letter.toUpperCase();
  if (!SLO_ALPHA.includes(ch) || guessedLetters.has(ch)) return;
  guessedLetters.add(ch);
  const positions = [];
  let letterIdx = 0;
  for (let i = 0; i < currentWord.length; i++) {
    const c = currentWord[i];
    if (SLO_ALPHA.includes(c)) letterIdx++;
    if (c === ch) positions.push(letterIdx);
  }
  if (positions.length > 0) showPositionToast(ch, positions);
  else {
    wrongGuesses++;
    document.getElementById('mistakes').textContent = `Napake: ${wrongGuesses} / ${MAX_MISTAKES}`;
  }
  checkGameOver(); renderGame();
}

function showPositionToast(letter, positions) {
  document.querySelectorAll('.position-toast').forEach(el => el.remove());
  const toast = document.createElement('div');
  toast.className = 'position-toast';
  toast.textContent = `Črka '${letter}' na mestih: ${positions.join(', ')}`;
  document.body.appendChild(toast);
  setTimeout(() => toast.remove(), 2400);
}

function renderWord() {
  let html = '', slotNum = 0;
  for (let i = 0; i < currentWord.length; i++) {
    const char = currentWord[i];
    if (char === ' ' || char === '-') {
      html += `<div class="slot-col"><span class="position-label">&nbsp;</span><div class="letter-box spacer">${char === '-' ? '-' : ''}</div></div>`;
      continue;
    }
    slotNum++;
    const guessed = guessedLetters.has(char);
    const show = guessed || isPeekEnabled || gameEnded;
    const cls = guessed ? 'revealed' : (isPeekEnabled || gameEnded) ? 'peeked' : '';
    html += `<div class="slot-col"><span class="position-label">${slotNum}</span><div class="letter-box ${cls}">${show ? char : '_'}</div></div>`;
  }
  document.getElementById('letterBoxes').innerHTML = html;
}

function renderHangman() {
  const canvas = document.getElementById('hangmanCanvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  ctx.lineWidth = 3; ctx.lineCap = 'round';
  ctx.strokeStyle = wrongGuesses >= MAX_MISTAKES ? '#ff5252' : '#e2e8f0';
  const line = (x1, y1, x2, y2) => { ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke(); };
  if (wrongGuesses >= 1) line(25, 135, 115, 135);
  if (wrongGuesses >= 2) line(50, 135, 50, 18);
  if (wrongGuesses >= 3) { line(50, 18, 120, 18); line(50, 42, 74, 18); }
  if (wrongGuesses >= 4) line(120, 18, 120, 36);
  if (wrongGuesses >= 5) { ctx.beginPath(); ctx.arc(120, 50, 14, 0, Math.PI * 2); ctx.stroke(); }
  if (wrongGuesses >= 6) line(120, 64, 120, 102);
  if (wrongGuesses >= 7) { line(120, 74, 98, 92); line(120, 74, 142, 92); }
  if (wrongGuesses >= 8) { line(120, 102, 102, 126); line(120, 102, 138, 126); }
}

function checkGameOver() {
  const allGuessed = [...currentWord].every(ch => !SLO_ALPHA.includes(ch) || guessedLetters.has(ch));
  const banner = document.getElementById('statusBanner');
  if (allGuessed) {
    gameEnded = true;
    banner.innerHTML = `<div class="game-over win">Bravo! Beseda je uganjena: ${currentWord}</div>`;
  } else if (wrongGuesses >= MAX_MISTAKES) {
    gameEnded = true;
    banner.innerHTML = `<div class="game-over lose">Konec igre! Iskana beseda: ${currentWord}</div>`;
  }
}

function updateKeyboard() {
  const keyboard = document.getElementById('keyboard');
  keyboard.innerHTML = '';
  for (const letter of SLO_ALPHA) {
    const btn = document.createElement('button');
    btn.type = 'button'; btn.className = 'letter-btn'; btn.textContent = letter;
    if (guessedLetters.has(letter)) {
      btn.disabled = true;
      btn.classList.add(currentWord.includes(letter) ? 'guessed' : 'wrong');
    } else {
      btn.disabled = gameEnded;
      btn.addEventListener('click', () => handleLetterGuess(letter));
    }
    keyboard.appendChild(btn);
  }
}

function renderGame() { renderWord(); renderHangman(); updateKeyboard(); }

document.addEventListener('DOMContentLoaded', () => {
  startRound();
  document.getElementById('randomBtn').addEventListener('click', () => { document.getElementById('customRow').style.display = 'none'; startRound(); });
  document.getElementById('customBtn').addEventListener('click', () => {
    const row = document.getElementById('customRow');
    row.style.display = row.style.display === 'none' ? 'flex' : 'none';
    if (row.style.display === 'flex') document.getElementById('customInput').focus();
  });
  document.getElementById('startCustomBtn').addEventListener('click', () => {
    const val = document.getElementById('customInput').value;
    if (val.trim()) { document.getElementById('customRow').style.display = 'none'; document.getElementById('customInput').value = ''; startRound(val); }
  });
  document.getElementById('toggleSecretBtn').addEventListener('click', () => {
    isPeekEnabled = !isPeekEnabled;
    document.getElementById('toggleSecretBtn').textContent = isPeekEnabled ? 'Skrij rešitev' : 'Pokaži rešitev';
    renderWord();
  });
  document.addEventListener('keydown', (e) => {
    if (document.activeElement === document.getElementById('customInput')) { if (e.key === 'Enter') document.getElementById('startCustomBtn').click(); return; }
    const key = e.key.toUpperCase();
    if (SLO_ALPHA.includes(key)) handleLetterGuess(key);
  });
  let deferredPrompt = null;
  const installBtn = document.getElementById('installBtn');
  window.addEventListener('beforeinstallprompt', (e) => { e.preventDefault(); deferredPrompt = e; installBtn.style.display = 'inline-block'; });
  installBtn.addEventListener('click', async () => {
    if (!deferredPrompt) return;
    deferredPrompt.prompt(); await deferredPrompt.userChoice; deferredPrompt = null; installBtn.style.display = 'none';
  });
});
