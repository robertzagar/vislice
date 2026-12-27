let soundEnabled = localStorage.getItem('vis_sound') === '1';
let audioCtx = null;

function playTone(freqs, dur = 0.09, type = 'sine') {
  if (!soundEnabled) return;
  try {
    if (!audioCtx) audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    if (audioCtx.state === 'suspended') audioCtx.resume();
    freqs.forEach((f, idx) => {
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.type = type;
      osc.frequency.value = f;
      const start = audioCtx.currentTime + idx * 0.075;
      gain.gain.setValueAtTime(0.08, start);
      gain.gain.exponentialRampToValueAtTime(0.001, start + dur);
      osc.connect(gain);
      gain.connect(audioCtx.destination);
      osc.start(start);
      osc.stop(start + dur);
    });
  } catch (e) {}
}

const WORDS = (window.SLO_WORDS && window.SLO_WORDS.length > 0)
  ? window.SLO_WORDS
  : ["BOŽIČ","VEČERJA","SMREČICA","DARILO","SNEŽINKA","PRAZNIK","DRUŽINA","SVEČA","ZVEZDA","KRIŽANKA"];

const MAX_MISTAKES = 8;
const HINT_COST = 15;
const SLO_ALPHA = ['A','B','C','Č','D','E','F','G','H','I','J','K','L','M','N','O','P','R','S','Š','T','U','V','Z','Ž'];

let points = localStorage.getItem('vis_points') !== null ? parseInt(localStorage.getItem('vis_points'), 10) : 30;
let streak = parseInt(localStorage.getItem('vis_streak'), 10) || 0;
let bestStreak = parseInt(localStorage.getItem('vis_best_streak'), 10) || 0;
let usedWords = new Set();

let currentWord = "";
let guessedLetters = new Set();
let wrongGuesses = 0;
let gameEnded = false;

function saveProgress() {
  localStorage.setItem('vis_points', String(points));
  localStorage.setItem('vis_streak', String(streak));
  localStorage.setItem('vis_best_streak', String(bestStreak));
}

function updateHUD() {
  document.getElementById('pointsBadge').textContent = `Točke: ${points}`;
  document.getElementById('streakBadge').textContent = `Niz: ${streak}${bestStreak > 1 ? ` (rek. ${bestStreak})` : ''}`;
  const hintBtn = document.getElementById('hintBtn');
  if (hintBtn) hintBtn.disabled = gameEnded || points < HINT_COST;
  const gwBtn = document.getElementById("guessWordBtn");
  if (gwBtn) gwBtn.disabled = gameEnded;
  const soundBtn = document.getElementById('soundBtn');
  if (soundBtn) soundBtn.textContent = soundEnabled ? '🔊 Zvok' : '🔇 Zvok';
}

function startRound() {
  const mode = document.getElementById('poolSelect').value;
  const basePool = mode === 'easy' ? WORDS.slice(0, 1500) : mode === 'medium' ? WORDS.slice(0, 5000) : WORDS;
  let available = basePool.filter(w => !usedWords.has(w));
  if (available.length === 0) { usedWords.clear(); available = basePool; }
  const pick = available[Math.floor(Math.random() * available.length)].toUpperCase();
  usedWords.add(pick);
  currentWord = pick;
  guessedLetters.clear();
  wrongGuesses = 0;
  gameEnded = false;
  document.getElementById('statusBanner').innerHTML = '';
  const gr = document.getElementById('guessRow'); if (gr) gr.style.display = 'none';
  document.getElementById('mistakes').textContent = `Napake: 0 / ${MAX_MISTAKES}`;
  renderGame();
}

function handleLetterGuess(letter, isHint = false) {
  if (gameEnded) return;
  const ch = letter.toUpperCase();
  if (!SLO_ALPHA.includes(ch) || guessedLetters.has(ch)) return;
  guessedLetters.add(ch);
  if (currentWord.includes(ch)) {
    playTone(isHint ? new Array(440, 660) : new Array(523), 0.08, 'sine');
  } else {
    wrongGuesses++;
    document.getElementById('mistakes').textContent = `Napake: ${wrongGuesses} / ${MAX_MISTAKES}`;
    playTone([220, 175], 0.11, 'triangle');
  }
  checkGameOver();
  renderGame();
}

function useHint() {
  if (gameEnded || points < HINT_COST) return;
  const unguessed = [...new Set([...currentWord].filter(ch => SLO_ALPHA.includes(ch) && !guessedLetters.has(ch)))];
  if (unguessed.length === 0) return;
  points -= HINT_COST;
  saveProgress();
  const chosen = unguessed[Math.floor(Math.random() * unguessed.length)];
  handleLetterGuess(chosen, true);
}

function renderWord() {
  let html = '';
  for (let i = 0; i < currentWord.length; i++) {
    const char = currentWord[i];
    if (char === ' ' || char === '-') {
      html += `<div class="letter-box spacer">${char === '-' ? '-' : ''}</div>`;
      continue;
    }
    const guessed = guessedLetters.has(char);
    const show = guessed || gameEnded;
    const cls = guessed ? 'revealed' : gameEnded ? 'peeked' : '';
    html += `<div class="letter-box ${cls}">${show ? char : '_'}</div>`;
  }
  document.getElementById('letterBoxes').innerHTML = html;
}

function renderHangman() {
  const canvas = document.getElementById('hangmanCanvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  ctx.lineWidth = 3;
  ctx.lineCap = 'round';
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

function handleFullWordGuess(rawGuess) {
  if (gameEnded) return;
  const guess = rawGuess.trim().toUpperCase();
  if (!guess) return;
  if (guess === currentWord) {
    const remainingUnique = [...new Set([...currentWord].filter(ch => SLO_ALPHA.includes(ch) && !guessedLetters.has(ch)))].length;
    const earlyBonus = Math.max(5, remainingUnique * 5);
    [...currentWord].forEach(ch => { if (SLO_ALPHA.includes(ch)) guessedLetters.add(ch); });
    checkGameOver(earlyBonus);
    renderGame();
  } else {
    wrongGuesses++;
    document.getElementById('mistakes').textContent = `Napake: ${wrongGuesses} / ${MAX_MISTAKES}`;
    playTone(new Array(220, 175), 0.11, 'triangle');
    const sb = document.getElementById('statusBanner');
    sb.innerHTML = `<div class="game-over lose">Napačna beseda: ${guess} (+1 napaka)</div>`;
    checkGameOver(0);
    renderGame();
  }
}

function checkGameOver(earlyBonus = 0) {
  const allGuessed = [...currentWord].every(ch => !SLO_ALPHA.includes(ch) || guessedLetters.has(ch));
  const banner = document.getElementById('statusBanner');
  if (allGuessed) {
    gameEnded = true;
    const mode = document.getElementById('poolSelect').value;
    const diffBonus = mode === 'all' ? 8 : mode === 'medium' ? 4 : 0;
    const lifeBonus = Math.max(0, (MAX_MISTAKES - wrongGuesses) * 2);
    streak++;
    if (streak > bestStreak) bestStreak = streak;
    const streakBonus = Math.min(15, (streak - 1) * 2);
    const earned = 10 + diffBonus + lifeBonus + streakBonus + earlyBonus;
    points += earned;
    saveProgress();
    playTone([523, 659, 784], 0.12, 'triangle');
    banner.innerHTML = `<div class="game-over win">Bravo! Beseda: ${currentWord} (+${earned} t.${earlyBonus > 0 ? `, od tega +${earlyBonus} t. za hiter uganek!` : ""})</div><button type="button" class="next-word-btn" id="nextWordBtn">Naslednja beseda ➔</button>`;
    document.getElementById('nextWordBtn').addEventListener('click', startRound);
  } else if (wrongGuesses >= MAX_MISTAKES) {
    gameEnded = true;
    streak = 0;
    saveProgress();
    playTone([220, 165], 0.16, 'sawtooth');
    banner.innerHTML = `<div class="game-over lose">Konec igre! Iskana beseda: ${currentWord}</div><button type="button" class="next-word-btn" id="nextWordBtn">Naslednja beseda ➔</button>`;
    document.getElementById('nextWordBtn').addEventListener('click', startRound);
  }
}

function updateKeyboard() {
  const keyboard = document.getElementById('keyboard');
  keyboard.innerHTML = '';
  for (const letter of SLO_ALPHA) {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'letter-btn';
    btn.textContent = letter;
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

function renderGame() { renderWord(); renderHangman(); updateKeyboard(); updateHUD(); }

document.addEventListener('DOMContentLoaded', () => {
  startRound();
  document.getElementById('randomBtn').addEventListener('click', startRound);
  document.getElementById('poolSelect').addEventListener('change', startRound);
  document.getElementById('hintBtn').addEventListener('click', useHint);
  document.getElementById('guessWordBtn').addEventListener('click', () => {
    if (gameEnded) return;
    const row = document.getElementById('guessRow');
    row.style.display = row.style.display === 'none' ? 'flex' : 'none';
    if (row.style.display === 'flex') document.getElementById('guessWordInput').focus();
  });
  document.getElementById('submitWordBtn').addEventListener('click', () => {
    const inp = document.getElementById('guessWordInput');
    const val = inp.value;
    if (val.trim()) {
      document.getElementById('guessRow').style.display = 'none';
      inp.value = '';
      handleFullWordGuess(val);
    }
  });
  document.getElementById('soundBtn').addEventListener('click', () => {
    soundEnabled = !soundEnabled;
    localStorage.setItem('vis_sound', soundEnabled ? '1' : '0');
    updateHUD();
    if (soundEnabled) playTone([523], 0.08, 'sine');
  });
  document.addEventListener('keydown', (e) => {
    const key = e.key.toUpperCase();
    if (document.activeElement === document.getElementById('guessWordInput')) { if (e.key === 'Enter') document.getElementById('submitWordBtn').click(); return; }
    if (gameEnded && e.key === 'Enter') { startRound(); return; }
    if (SLO_ALPHA.includes(key)) handleLetterGuess(key);
  });
  let deferredPrompt = null;
  const installBtn = document.getElementById('installBtn');
  window.addEventListener('beforeinstallprompt', (e) => { e.preventDefault(); deferredPrompt = e; installBtn.style.display = 'inline-block'; });
  installBtn.addEventListener('click', async () => {
    if (!deferredPrompt) return;
    deferredPrompt.prompt();
    await deferredPrompt.userChoice;
    deferredPrompt = null;
    installBtn.style.display = 'none';
  });
});
