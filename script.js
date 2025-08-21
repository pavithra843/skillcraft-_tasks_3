// --- Game logic: Player vs Player or Player vs Computer (Minimax AI) ---

const boardEl = document.getElementById('board');
const cells = Array.from(document.querySelectorAll('.cell'));
const statusEl = document.getElementById('status');
const restartBtn = document.getElementById('restartBtn');
const modeSelect = document.getElementById('modeSelect');
const playerSymbolSelect = document.getElementById('playerSymbol');
const scoreX = document.getElementById('scoreX');
const scoreO = document.getElementById('scoreO');
const scoreD = document.getElementById('scoreD');

let boardState = Array(9).fill(null); // 'X' | 'O' | null
let currentPlayer = 'X';
let humanSymbol = 'X';
let aiSymbol = 'O';
let gameOver = false;
let scores = { X:0, O:0, D:0 };

const WIN_COMBINATIONS = [
  [0,1,2],[3,4,5],[6,7,8],
  [0,3,6],[1,4,7],[2,5,8],
  [0,4,8],[2,4,6]
];

function startGame(){
  // initialize based on options
  boardState.fill(null);
  cells.forEach(c => {
    c.textContent = '';
    c.className = 'cell';
    c.classList.remove('disabled','x','o','win');
  });
  const mode = modeSelect.value;
  humanSymbol = playerSymbolSelect.value;
  aiSymbol = humanSymbol === 'X' ? 'O' : 'X';
  currentPlayer = 'X'; // X always starts
  gameOver = false;
  statusEl.textContent = `Mode: ${mode === 'pvp' ? 'Player vs Player' : 'Player vs Computer'} — ${currentPlayer}'s turn`;
  // If PvC and AI goes first (human chose O), let AI move
  if(mode === 'pvc' && aiSymbol === 'X'){
    // small delay for better UX
    setTimeout(() => aiMove(), 300);
  }
}

function cellClickHandler(e){
  const idx = Number(e.currentTarget.dataset.index);
  if(gameOver || boardState[idx]) return;
  const mode = modeSelect.value;

  if(mode === 'pvp'){
    makeMove(idx, currentPlayer);
    return;
  }

  // pvc mode
  // if it's human turn
  if(currentPlayer === humanSymbol){
    makeMove(idx, humanSymbol);
  }
}

function makeMove(index, symbol){
  if(gameOver || boardState[index]) return;
  boardState[index] = symbol;
  const cell = cells[index];
  cell.textContent = symbol;
  cell.classList.add(symbol === 'X' ? 'x' : 'o');
  cell.classList.add('disabled');

  const winner = checkWinner(boardState);
  if(winner){
    finishGame(winner);
    return;
  }
  if(boardState.every(Boolean)){
    finishGame('draw');
    return;
  }

  // swap player
  currentPlayer = (symbol === 'X') ? 'O' : 'X';
  statusEl.textContent = `${currentPlayer}'s turn`;

  // If PvC and it's AI turn, call AI
  if(modeSelect.value === 'pvc' && currentPlayer === aiSymbol && !gameOver){
    // small delay so user sees their move before AI responds
    setTimeout(() => aiMove(), 300);
  }
}

function finishGame(result){
  gameOver = true;
  if(result === 'draw'){
    statusEl.textContent = `It's a draw!`;
    scores.D++;
    scoreD.textContent = scores.D;
  } else {
    statusEl.textContent = `${result} wins!`;
    // highlight winning cells
    const winLine = findWinningLine(boardState, result);
    if(winLine){
      winLine.forEach(i => cells[i].classList.add('win'));
    }
    scores[result]++;
    if(result === 'X') scoreX.textContent = scores.X;
    else scoreO.textContent = scores.O;
  }
}

// Check for a winner, returns 'X' | 'O' | null
function checkWinner(board){
  for(const [a,b,c] of WIN_COMBINATIONS){
    if(board[a] && board[a] === board[b] && board[a] === board[c]) {
      return board[a];
    }
  }
  return null;
}

function findWinningLine(board, player){
  for(const line of WIN_COMBINATIONS){
    const [a,b,c] = line;
    if(board[a] === player && board[b] === player && board[c] === player) return line;
  }
  return null;
}

// --- AI using Minimax (unbeatable) ---
function aiMove(){
  const best = minimax(boardState.slice(), aiSymbol, true);
  if(typeof best.index === 'number'){
    makeMove(best.index, aiSymbol);
  }
}

// Minimax returns {index, score}
function minimax(newBoard, player, isRoot = false){
  // available spots
  const availSpots = newBoard.map((v,i) => v ? null : i).filter(v => v !== null);

  // terminal states
  const winner = checkWinner(newBoard);
  if(winner === humanSymbol) return { score: -10 };
  if(winner === aiSymbol) return { score: 10 };
  if(availSpots.length === 0) return { score: 0 };

  const moves = [];

  for(const i of availSpots){
    const move = { index: i };
    newBoard[i] = player;

    const nextPlayer = (player === aiSymbol) ? humanSymbol : aiSymbol;
    const result = minimax(newBoard, nextPlayer);
    move.score = result.score;

    // undo
    newBoard[i] = null;
    moves.push(move);
  }

  // choose best move
  let bestMove;
  if(player === aiSymbol){
    // maximize
    let bestScore = -Infinity;
    for(const m of moves){
      if(m.score > bestScore){
        bestScore = m.score;
        bestMove = m;
      }
    }
  } else {
    // minimize
    let bestScore = Infinity;
    for(const m of moves){
      if(m.score < bestScore){
        bestScore = m.score;
        bestMove = m;
      }
    }
  }

  return bestMove;
}

// --- UI wiring ---
cells.forEach(c => c.addEventListener('click', cellClickHandler));
restartBtn.addEventListener('click', () => {
  startGame();
});
modeSelect.addEventListener('change', startGame);
playerSymbolSelect.addEventListener('change', startGame);

// initialize
startGame();
