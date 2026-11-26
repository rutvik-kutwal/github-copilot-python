// Client-side rendering and interaction for the Flask-backed Sudoku
const SIZE = 9;
let puzzle = [];
let puzzleStartedAt = null;
let puzzleCompleted = false;
let timerInterval = null;
let timerElement = null;
let elapsedTime = 0;
let hintsUsed = 0;
let completionRecorded = false;
const LEADERBOARD_KEY = 'sudokuTop10';
const THEME_KEY = 'sudokuTheme';

function createBoardElement() {
  const boardDiv = document.getElementById('sudoku-board');
  boardDiv.innerHTML = '';
  for (let i = 0; i < SIZE; i++) {
    const rowDiv = document.createElement('div');
    rowDiv.className = 'sudoku-row';
    for (let j = 0; j < SIZE; j++) {
      const input = document.createElement('input');
      input.type = 'text';
      input.maxLength = 1;
      input.className = 'sudoku-cell';
      input.dataset.row = i;
      input.dataset.col = j;
      input.addEventListener('input', (e) => {
        const val = e.target.value.replace(/[^1-9]/g, '');
        e.target.value = val;
        validateEnteredValues();
        checkPuzzleCompletion(e.target.closest('#sudoku-board').getElementsByTagName('input'));
      });
      rowDiv.appendChild(input);
    }
    boardDiv.appendChild(rowDiv);
  }
}

function renderPuzzle(puz) {
  puzzle = puz;
  createBoardElement();
  const boardDiv = document.getElementById('sudoku-board');
  const inputs = boardDiv.getElementsByTagName('input');
  for (let i = 0; i < SIZE; i++) {
    for (let j = 0; j < SIZE; j++) {
      const idx = i * SIZE + j;
      const val = puzzle[i][j];
      const inp = inputs[idx];
      if (val !== 0) {
        inp.value = val;
        inp.disabled = true;
        inp.className += ' prefilled';
      } else {
        inp.value = '';
        inp.disabled = false;
      }
    }
  }
}

async function newGame() {
  const difficulty = document.getElementById('difficulty').value;
  const res = await fetch(`/new?difficulty=${encodeURIComponent(difficulty)}`);
  const data = await res.json();
  renderPuzzle(data.puzzle);
  document.getElementById('message').innerText = '';
  puzzleStartedAt = Date.now();
  puzzleCompleted = false;
  hintsUsed = 0;
  completionRecorded = false;
  const hintCount = document.getElementById('hint-count');
  if (hintCount) hintCount.innerText = 'Hints used: 0';
  startTimer();
}

async function checkSolution() {
  const boardDiv = document.getElementById('sudoku-board');
  const inputs = boardDiv.getElementsByTagName('input');
  const board = [];
  for (let i = 0; i < SIZE; i++) {
    board[i] = [];
    for (let j = 0; j < SIZE; j++) {
      const idx = i * SIZE + j;
      const val = inputs[idx].value;
      board[i][j] = val ? parseInt(val, 10) : 0;
    }
  }
  const res = await fetch('/check', {
    method: 'POST',
    headers: {'Content-Type': 'application/json'},
    body: JSON.stringify({board})
  });
  const data = await res.json();
  const msg = document.getElementById('message');
  if (data.error) {
    msg.style.color = '#d32f2f';
    msg.innerText = data.error;
    return;
  }
  const incorrect = new Set(data.incorrect.map(x => x[0]*SIZE + x[1]));
  for (let idx = 0; idx < inputs.length; idx++) {
    const inp = inputs[idx];
    if (inp.disabled) continue;
    inp.className = 'sudoku-cell';
    if (incorrect.has(idx)) {
      inp.className = 'sudoku-cell incorrect';
    }
  }
  if (incorrect.size === 0 && isBoardComplete(inputs)) {
    puzzleCompleted = true;
    stopTimer();
    const elapsedTime = formatElapsedTime();
    msg.style.color = '#388e3c';
    msg.innerText = elapsedTime
      ? `Congratulations! You solved it in ${elapsedTime}!`
      : 'Congratulations! You solved it!';
    recordCompletion(elapsedTime);
  } else {
    msg.style.color = '#d32f2f';
    msg.innerText = 'Some cells are incorrect.';
  }
}

function hasDuplicateValue(inputs, row, col, value) {
  if (!value) return false;

  for (let index = 0; index < SIZE; index++) {
    if (index !== col && parseInt(inputs[row * SIZE + index].value, 10) === value) return true;
    if (index !== row && parseInt(inputs[index * SIZE + col].value, 10) === value) return true;
  }

  const boxRow = Math.floor(row / 3) * 3;
  const boxCol = Math.floor(col / 3) * 3;
  for (let boxR = boxRow; boxR < boxRow + 3; boxR++) {
    for (let boxC = boxCol; boxC < boxCol + 3; boxC++) {
      if (boxR !== row || boxC !== col) {
        if (parseInt(inputs[boxR * SIZE + boxC].value, 10) === value) return true;
      }
    }
  }

  return false;
}

function validateEnteredValues() {
  const boardDiv = document.getElementById('sudoku-board');
  const inputs = boardDiv.getElementsByTagName('input');
  let foundInvalid = false;

  for (let row = 0; row < SIZE; row++) {
    for (let col = 0; col < SIZE; col++) {
      const input = inputs[row * SIZE + col];
      if (input.disabled) continue;

      const value = parseInt(input.value, 10);
      const invalid = hasDuplicateValue(inputs, row, col, value);
      input.classList.remove('incorrect');
      input.removeAttribute('aria-invalid');

      if (invalid) {
        input.classList.add('incorrect');
        input.setAttribute('aria-invalid', 'true');
        foundInvalid = true;
      }
    }
  }

  const message = document.getElementById('message');
  message.style.color = '#d32f2f';
  message.innerText = foundInvalid ? 'Invalid entry: this number conflicts with the Sudoku rules.' : '';
}

async function provideHint() {
  const boardDiv = document.getElementById('sudoku-board');
  const inputs = boardDiv.getElementsByTagName('input');
  const emptyCells = [];
  for (let i = 0; i < SIZE; i++) {
    for (let j = 0; j < SIZE; j++) {
      const idx = i * SIZE + j;
      if (inputs[idx].value === '') {
        emptyCells.push({row: i, col: j});
      }
    }
  }

  if (emptyCells.length === 0) {
    alert('No empty cells available for a hint!');
    return;
  }

  const randomCell = emptyCells[Math.floor(Math.random() * emptyCells.length)];
  const res = await fetch('/check', {
    method: 'POST',
    headers: {'Content-Type': 'application/json'},
    body: JSON.stringify({
      board: puzzle,
      hint: true,
      hintCell: randomCell
    })
  });

  const data = await res.json();
  if (data.error) {
    alert('Error fetching hint: ' + data.error);
    return;
  }

  const {row, col, value} = data.hint;
  const idx = row * SIZE + col;
  inputs[idx].value = value;
  inputs[idx].disabled = true;
  inputs[idx].className += ' prefilled';

  puzzle[row][col] = value; // Update the puzzle state with the hint
}

async function useHint() {
  const boardDiv = document.getElementById('sudoku-board');
  const inputs = boardDiv.getElementsByTagName('input');
  let targetInput = null;
  let row = -1;
  let col = -1;

  for (let i = 0; i < SIZE && !targetInput; i++) {
    for (let j = 0; j < SIZE; j++) {
      const input = inputs[i * SIZE + j];
      if (!input.disabled && input.value === '') {
        targetInput = input;
        row = i;
        col = j;
        break;
      }
    }
  }

  const message = document.getElementById('message');
  if (!targetInput) {
    message.style.color = '#d32f2f';
    message.innerText = 'There are no empty editable cells.';
    return;
  }

  const hintButton = document.getElementById('hint');
  hintButton.disabled = true;

  for (let candidate = 1; candidate <= SIZE; candidate++) {
    const board = [];
    for (let i = 0; i < SIZE; i++) {
      board[i] = [];
      for (let j = 0; j < SIZE; j++) {
        const input = inputs[i * SIZE + j];
        if (i === row && j === col) {
          board[i][j] = candidate;
        } else {
          board[i][j] = input.value ? parseInt(input.value, 10) : 0;
        }
      }
    }

    const res = await fetch('/check', {
      method: 'POST',
      headers: {'Content-Type': 'application/json'},
      body: JSON.stringify({board})
    });
    const data = await res.json();

    if (!data.error) {
      const targetIsIncorrect = data.incorrect.some(([i, j]) => i === row && j === col);
      if (!targetIsIncorrect) {
        targetInput.value = candidate;
        targetInput.disabled = true;
        targetInput.className = 'sudoku-cell prefilled hint-filled';
        targetInput.removeAttribute('aria-invalid');
        validateEnteredValues();
        checkPuzzleCompletion(inputs);
        message.style.color = '#388e3c';
        message.innerText = 'Hint added. This cell is now locked.';
        hintsUsed++;
        const hintCount = document.getElementById('hint-count');
        if (hintCount) hintCount.innerText = `Hints used: ${hintsUsed}`;
        hintButton.disabled = false;
        return;
      }
    }
  }

  message.style.color = '#d32f2f';
  message.innerText = 'Unable to provide a hint.';
  hintButton.disabled = false;
}

function formatElapsedTime() {
  if (!puzzleStartedAt) return '0:00';

  const elapsedSeconds = Math.max(0, Math.floor((Date.now() - puzzleStartedAt) / 1000));
  const minutes = Math.floor(elapsedSeconds / 60);
  const seconds = elapsedSeconds % 60;
  return `${minutes}:${seconds.toString().padStart(2, '0')}`;
}

function ensureTimerElement() {
  if (!timerElement) {
    timerElement = document.createElement('span');
    timerElement.id = 'timer';
    timerElement.setAttribute('aria-live', 'polite');
    document.querySelector('.controls').prepend(timerElement);
  }
  return timerElement;
}

function updateTimerDisplay() {
  ensureTimerElement().innerText = `Time: ${formatElapsedTime()}`;
}

function startTimer() {
  stopTimer(false);
  puzzleStartedAt = Date.now();
  puzzleCompleted = false;
  updateTimerDisplay();
  timerInterval = window.setInterval(updateTimerDisplay, 1000);
}

function stopTimer(updateDisplay = true) {
  if (timerInterval !== null) {
    window.clearInterval(timerInterval);
    timerInterval = null;
  }
  if (updateDisplay) updateTimerDisplay();
}

function isBoardComplete(inputs) {
  for (let idx = 0; idx < inputs.length; idx++) {
    if (inputs[idx].value === '') return false;
  }
  return true;
}

async function checkPuzzleCompletion(inputs) {
  if (puzzleCompleted || !isBoardComplete(inputs)) return;

  const board = [];
  for (let row = 0; row < SIZE; row++) {
    board[row] = [];
    for (let col = 0; col < SIZE; col++) {
      board[row][col] = parseInt(inputs[row * SIZE + col].value, 10);
    }
  }

  const res = await fetch('/check', {
    method: 'POST',
    headers: {'Content-Type': 'application/json'},
    body: JSON.stringify({board})
  });
  const data = await res.json();

  if (!data.error && data.incorrect.length === 0) {
    puzzleCompleted = true;
    stopTimer();
    const message = document.getElementById('message');
    message.style.color = '#388e3c';
    message.innerText = `Congratulations! You solved it in ${formatElapsedTime()}!`;
    recordCompletion(formatElapsedTime());
  }
}

function getElapsedSeconds() {
  if (!puzzleStartedAt) return 0;
  return Math.max(0, Math.floor((Date.now() - puzzleStartedAt) / 1000));
}

function loadLeaderboard() {
  try {
    const stored = JSON.parse(localStorage.getItem(LEADERBOARD_KEY));
    return Array.isArray(stored) ? stored : [];
  } catch (error) {
    return [];
  }
}

function formatLeaderboardTime(seconds) {
  const minutes = Math.floor(seconds / 60);
  const remainingSeconds = seconds % 60;
  return `${minutes}:${remainingSeconds.toString().padStart(2, '0')}`;
}

function renderLeaderboard() {
  const leaderboard = document.getElementById('leaderboard');
  if (!leaderboard) return;

  const scores = loadLeaderboard();
  leaderboard.innerHTML = '';

  if (scores.length === 0) {
    const emptyItem = document.createElement('li');
    emptyItem.textContent = 'No completed puzzles yet.';
    leaderboard.appendChild(emptyItem);
    return;
  }

  scores.forEach((score, index) => {
    const item = document.createElement('li');
    item.textContent = `${index + 1}. ${score.name} — ${formatLeaderboardTime(score.timeSeconds)} — ${score.difficulty} — ${score.hints} hint${score.hints === 1 ? '' : 's'}`;
    leaderboard.appendChild(item);
  });
}

function recordCompletion() {
  if (completionRecorded) return;
  completionRecorded = true;

  const playerName = window.prompt('Congratulations! Enter your name for the Top 10 leaderboard:');
  if (playerName === null) return;

  const name = playerName.trim();
  if (!name) return;

  const scores = loadLeaderboard();
  scores.push({
    name,
    timeSeconds: getElapsedSeconds(),
    difficulty: document.getElementById('difficulty').value,
    hints: hintsUsed
  });
  scores.sort((a, b) => a.timeSeconds - b.timeSeconds);
  localStorage.setItem(LEADERBOARD_KEY, JSON.stringify(scores.slice(0, 10)));
  renderLeaderboard();
}

function applyTheme(isDark) {
  document.body.classList.toggle('dark-mode', isDark);

  const toggle = document.getElementById('theme-toggle');
  if (toggle) {
    toggle.textContent = isDark ? 'Light Mode' : 'Dark Mode';
    toggle.setAttribute('aria-pressed', isDark ? 'true' : 'false');
  }
}

function initializeTheme() {
  const savedTheme = localStorage.getItem(THEME_KEY);
  applyTheme(savedTheme === 'dark');
}

function toggleTheme() {
  const isDark = !document.body.classList.contains('dark-mode');
  applyTheme(isDark);
  localStorage.setItem(THEME_KEY, isDark ? 'dark' : 'light');
}

// Wire buttons
window.addEventListener('load', () => {
  let hintButton = document.getElementById('hint');
  if (!hintButton) {
    hintButton = document.createElement('button');
    hintButton.id = 'hint';
    hintButton.type = 'button';
    hintButton.innerText = 'Hint';
    document.querySelector('.controls').appendChild(hintButton);
  }

  let hintCount = document.getElementById('hint-count');
  if (!hintCount) {
    hintCount = document.createElement('span');
    hintCount.id = 'hint-count';
    hintCount.innerText = 'Hints used: 0';
    document.querySelector('.controls').appendChild(hintCount);
  }

  document.getElementById('new-game').addEventListener('click', newGame);
  document.getElementById('check-solution').addEventListener('click', checkSolution);
  hintButton.addEventListener('click', useHint);

  // Theme initialization
  initializeTheme();

  const themeToggle = document.getElementById('theme-toggle');
  if (themeToggle) {
    themeToggle.addEventListener('click', toggleTheme);
  }

  // initialize
  newGame();
  renderLeaderboard();
});