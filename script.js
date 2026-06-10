const cellElements = document.querySelectorAll('.cell');
const board = document.getElementById('board');
const startGameBtn = document.getElementById('startGameBtn');
const resetBtn = document.getElementById('resetBtn');
const clearHistoryBtn = document.getElementById('clearHistoryBtn');
const themeToggle = document.getElementById('themeToggle');
const player1Input = document.getElementById('player1Name');
const player2Input = document.getElementById('player2Name');
const modeLabel = document.getElementById('modeLabel');
const turnLabel = document.getElementById('turnLabel');
const scoreX = document.getElementById('scoreX');
const scoreO = document.getElementById('scoreO');
const scoreTies = document.getElementById('scoreTies');
const historyList = document.getElementById('historyList');

let boardState = Array(9).fill('');
let currentPlayer = 'X';
let gameActive = false;
let gameMode = 'local';
let scores = { X: 0, O: 0, ties: 0 };
let history = [];

const winningPatterns = [
  [0, 1, 2],
  [3, 4, 5],
  [6, 7, 8],
  [0, 3, 6],
  [1, 4, 7],
  [2, 5, 8],
  [0, 4, 8],
  [2, 4, 6],
];

function getPlayerName(symbol) {
  if (symbol === 'X') return player1Input.value.trim() || 'Player 1';
  if (gameMode === 'computer') return symbol === 'O' ? 'Computer' : player1Input.value.trim() || 'Player';
  return player2Input.value.trim() || 'Player 2';
}

function updateModeLabel() {
  modeLabel.textContent = gameMode === 'computer' ? 'Play against computer' : 'Local multiplayer';
}

function updateScoreboard() {
  scoreX.textContent = `${getPlayerName('X')} (X) Wins: ${scores.X}`;
  scoreO.textContent = `${getPlayerName('O')} (O) Wins: ${scores.O}`;
  scoreTies.textContent = `Ties: ${scores.ties}`;
}

function updateTurnLabel() {
  turnLabel.textContent = `${getPlayerName(currentPlayer)} (${currentPlayer})`;
}

function startGame() {
  boardState.fill('');
  currentPlayer = 'X';
  gameActive = true;
  clearWinningLine();
  cellElements.forEach((button) => {
    button.textContent = '';
    button.disabled = false;
    button.classList.remove('won');
  });
  const selectedMode = document.querySelector('input[name="mode"]:checked');
  gameMode = selectedMode ? selectedMode.value : 'local';
  updateModeLabel();
  updateScoreboard();
  updateTurnLabel();
  board.classList.remove('board-active');
  setTimeout(() => board.classList.add('board-active'), 50);
  if (gameMode === 'computer' && currentPlayer === 'O') {
    makeComputerMove();
  }
}

function endGame(result) {
  gameActive = false;
  if (result === 'tie') {
    scores.ties += 1;
    addHistoryEntry('Tie');
  } else {
    scores[result] += 1;
    addHistoryEntry(`${getPlayerName(result)} (${result}) wins`);
  }
  updateScoreboard();
}

function addHistoryEntry(resultText) {
  const timestamp = new Date().toLocaleString();
  const entry = {
    result: resultText,
    mode: gameMode === 'computer' ? 'Single player' : 'Multiplayer',
    players: `${getPlayerName('X')} vs ${getPlayerName('O')}`,
    time: timestamp,
  };
  history.unshift(entry);
  renderHistory();
}

function renderHistory() {
  historyList.innerHTML = '';
  if (!history.length) {
    const empty = document.createElement('p');
    empty.className = 'empty-state';
    empty.textContent = 'No games played yet. Start a match to record a win.';
    historyList.appendChild(empty);
    return;
  }
  history.forEach((item) => {
    const entry = document.createElement('div');
    entry.className = 'history-item';
    entry.innerHTML = `
      <strong>${item.result}</strong>
      <span>${item.players}</span>
      <span>${item.mode}</span>
      <span>${item.time}</span>
    `;
    historyList.appendChild(entry);
  });
}

function validateBoard() {
  for (const pattern of winningPatterns) {
    const [a, b, c] = pattern;
    if (boardState[a] && boardState[a] === boardState[b] && boardState[a] === boardState[c]) {
      return { winner: boardState[a], pattern };
    }
  }
  if (boardState.every((cell) => cell !== '')) return { winner: 'tie' };
  return null;
}

const winningLineClasses = [
  'line-row-0',
  'line-row-1',
  'line-row-2',
  'line-col-0',
  'line-col-1',
  'line-col-2',
  'line-diag-l',
  'line-diag-r',
];

function clearWinningLine() {
  winningLineClasses.forEach((className) => board.classList.remove(className));
}

function getLineClass(pattern) {
  const key = pattern.join(',');
  const map = {
    '0,1,2': 'line-row-0',
    '3,4,5': 'line-row-1',
    '6,7,8': 'line-row-2',
    '0,3,6': 'line-col-0',
    '1,4,7': 'line-col-1',
    '2,5,8': 'line-col-2',
    '0,4,8': 'line-diag-r',
    '2,4,6': 'line-diag-l',
  };
  return map[key] || '';
}

function highlightPattern(pattern) {
  clearWinningLine();
  pattern.forEach((index) => {
    cellElements[index].classList.add('won');
  });
  const className = getLineClass(pattern);
  if (className) board.classList.add(className);
}

function handleCellClick(event) {
  const button = event.target;
  const index = Number(button.dataset.index);
  if (!gameActive || boardState[index]) return;

  boardState[index] = currentPlayer;
  button.textContent = currentPlayer;
  button.disabled = true;

  const validation = validateBoard();
  if (validation) {
    if (validation.winner === 'tie') {
      endGame('tie');
      turnLabel.textContent = 'It is a tie!';
    } else {
      highlightPattern(validation.pattern);
      endGame(validation.winner);
      turnLabel.textContent = `${getPlayerName(validation.winner)} (${validation.winner}) wins!`;
    }
    return;
  }

  currentPlayer = currentPlayer === 'X' ? 'O' : 'X';
  updateTurnLabel();

  if (gameMode === 'computer' && currentPlayer === 'O') {
    setTimeout(makeComputerMove, 350);
  }
}

function makeComputerMove() {
  if (!gameActive) return;
  const move = chooseComputerMove();
  if (move === null) return;
  boardState[move] = 'O';
  const button = document.querySelector(`.cell[data-index='${move}']`);
  button.textContent = 'O';
  button.disabled = true;

  const validation = validateBoard();
  if (validation) {
    if (validation.winner === 'tie') {
      endGame('tie');
      turnLabel.textContent = 'It is a tie!';
    } else {
      highlightPattern(validation.pattern);
      endGame(validation.winner);
      turnLabel.textContent = `${getPlayerName(validation.winner)} (${validation.winner}) wins!`;
    }
    return;
  }
  currentPlayer = 'X';
  updateTurnLabel();
}

function chooseComputerMove() {
  const freeIndexes = boardState.map((value, index) => (value === '' ? index : null)).filter((value) => value !== null);

  const findWinningMove = (symbol) => {
    for (const pattern of winningPatterns) {
      const values = pattern.map((index) => boardState[index]);
      if (values.filter((val) => val === symbol).length === 2 && values.includes('')) {
        return pattern[values.indexOf('')];
      }
    }
    return null;
  };

  const winMove = findWinningMove('O');
  if (winMove !== null) return winMove;

  const blockMove = findWinningMove('X');
  if (blockMove !== null) return blockMove;

  if (boardState[4] === '') return 4;

  const corners = [0, 2, 6, 8].filter((index) => boardState[index] === '');
  if (corners.length) return corners[Math.floor(Math.random() * corners.length)];

  return freeIndexes[Math.floor(Math.random() * freeIndexes.length)] || null;
}

function clearHistory() {
  history = [];
  renderHistory();
}

function toggleTheme() {
  document.documentElement.classList.toggle('night');
  const isNight = document.documentElement.classList.contains('night');
  themeToggle.textContent = isNight ? 'Light mode' : 'Night mode';
}

cellElements.forEach((cell) => cell.addEventListener('click', handleCellClick));
startGameBtn.addEventListener('click', startGame);
resetBtn.addEventListener('click', startGame);
clearHistoryBtn.addEventListener('click', clearHistory);
themeToggle.addEventListener('click', toggleTheme);

startGame();
renderHistory();
