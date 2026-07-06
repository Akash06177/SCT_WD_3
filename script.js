const homeScreen = document.getElementById("homeScreen");
const gameScreen = document.getElementById("gameScreen");
const boardElement = document.getElementById("board");
const statusText = document.getElementById("statusText");
const currentPlayerBadge = document.getElementById("currentPlayerBadge");
const scoreX = document.getElementById("scoreX");
const scoreO = document.getElementById("scoreO");
const scoreComputer = document.getElementById("scoreComputer");
const scoreDraws = document.getElementById("scoreDraws");

const winningCombos = [
  [0, 1, 2],
  [3, 4, 5],
  [6, 7, 8],
  [0, 3, 6],
  [1, 4, 7],
  [2, 5, 8],
  [0, 4, 8],
  [2, 4, 6],
];

const state = {
  board: Array(9).fill(""),
  currentPlayer: "X",
  gameActive: false,
  mode: null,
  winner: null,
  winningCells: [],
  scores: {
    X: 0,
    O: 0,
    computer: 0,
    draws: 0,
  },
};

function init() {
  attachEventListeners();
  updateScoreboard();
  setGameScreen(false);
  updateStatus("Select a mode to begin.");
  updateBadge("?");
}

function attachEventListeners() {
  document.querySelectorAll(".mode-btn").forEach((button) => {
    button.addEventListener("click", () => startGame(button.dataset.mode));
  });

  document.getElementById("restartBtn").addEventListener("click", restartGame);
  document.getElementById("newGameBtn").addEventListener("click", newGame);
  document.getElementById("backBtn").addEventListener("click", backToMenu);
}

function startGame(mode) {
  state.mode = mode;
  state.board = Array(9).fill("");
  state.currentPlayer = "X";
  state.gameActive = true;
  state.winner = null;
  state.winningCells = [];
  setGameScreen(true);
  renderBoard();
  updateStatus(mode === "pvp" ? "Player X's Turn" : "Player X's Turn");
  updateBadge("X");
}

function renderBoard() {
  boardElement.innerHTML = "";

  state.board.forEach((value, index) => {
    const cellButton = document.createElement("button");
    cellButton.className = "cell";
    cellButton.type = "button";
    cellButton.setAttribute("role", "gridcell");
    cellButton.setAttribute("aria-label", value ? `${value} at position ${index + 1}` : `Empty cell ${index + 1}`);

    if (value) {
      cellButton.classList.add("filled", value === "X" ? "cross" : "circle");
      cellButton.textContent = value;
    }

    if (state.winningCells.includes(index)) {
      cellButton.classList.add("winning");
    }

    const isDisabled = !state.gameActive || Boolean(value) || state.winningCells.length > 0;
    cellButton.disabled = isDisabled;

    cellButton.addEventListener("click", () => handleCellClick(index));
    boardElement.appendChild(cellButton);
  });
}

function handleCellClick(index) {
  if (!state.gameActive || state.board[index] || state.winningCells.length > 0) {
    return;
  }

  if (state.mode === "pvc" && state.currentPlayer === "O") {
    return;
  }

  makeMove(index, state.currentPlayer);

  if (!state.gameActive) {
    return;
  }

  if (state.mode === "pvc" && state.currentPlayer === "O") {
    return;
  }

  if (state.mode === "pvc") {
    window.setTimeout(() => {
      if (state.gameActive && state.currentPlayer === "O") {
        computerMove();
      }
    }, 500);
  }
}

function makeMove(index, player) {
  state.board[index] = player;
  const winningLine = checkWinner(state.board);

  if (winningLine) {
    state.gameActive = false;
    state.winner = player;
    state.winningCells = winningLine;
    updateScoreForWinner(player);
    updateStatus(getVictoryMessage(player));
    updateBadge(player);
    renderBoard();
    return true;
  }

  if (state.board.every(Boolean)) {
    state.gameActive = false;
    state.winner = "draw";
    state.scores.draws += 1;
    updateScoreboard();
    updateStatus("It's a Draw!");
    updateBadge("—");
    renderBoard();
    return true;
  }

  state.currentPlayer = state.currentPlayer === "X" ? "O" : "X";
  updateTurnUI();
  renderBoard();
  return true;
}

function checkWinner(board) {
  for (const combo of winningCombos) {
    const [a, b, c] = combo;
    if (board[a] && board[a] === board[b] && board[a] === board[c]) {
      return combo;
    }
  }
  return null;
}

function updateTurnUI() {
  if (!state.gameActive) {
    return;
  }

  if (state.mode === "pvc") {
    updateStatus(state.currentPlayer === "X" ? "Player X's Turn" : "Computer's Turn");
  } else {
    updateStatus(`Player ${state.currentPlayer}'s Turn`);
  }

  updateBadge(state.currentPlayer);
}

function computerMove() {
  const availableMoves = state.board
    .map((value, index) => (value === "" ? index : null))
    .filter((value) => value !== null);

  if (availableMoves.length === 0 || !state.gameActive) {
    return;
  }

  const winningMove = findBestMove("O", state.board);
  const blockingMove = findBestMove("X", state.board);
  let chosenIndex = null;

  if (winningMove !== null) {
    chosenIndex = winningMove;
  } else if (blockingMove !== null) {
    chosenIndex = blockingMove;
  } else {
    chosenIndex = availableMoves[Math.floor(Math.random() * availableMoves.length)];
  }

  makeMove(chosenIndex, "O");
}

function findBestMove(player, board) {
  const availableMoves = board
    .map((value, index) => (value === "" ? index : null))
    .filter((value) => value !== null);

  for (const move of availableMoves) {
    const nextBoard = [...board];
    nextBoard[move] = player;
    if (checkWinner(nextBoard)) {
      return move;
    }
  }

  return null;
}

function updateScoreForWinner(player) {
  if (player === "X") {
    state.scores.X += 1;
  } else if (player === "O") {
    if (state.mode === "pvc") {
      state.scores.computer += 1;
    } else {
      state.scores.O += 1;
    }
  }
  updateScoreboard();
}

function updateScoreboard() {
  scoreX.textContent = state.scores.X;
  scoreO.textContent = state.scores.O;
  scoreComputer.textContent = state.scores.computer;
  scoreDraws.textContent = state.scores.draws;
}

function updateStatus(message) {
  statusText.textContent = message;
}

function updateBadge(symbol) {
  currentPlayerBadge.textContent = symbol;
}

function setGameScreen(isVisible) {
  homeScreen.classList.toggle("hidden", isVisible);
  gameScreen.classList.toggle("hidden", !isVisible);
}

function restartGame() {
  state.board = Array(9).fill("");
  state.currentPlayer = "X";
  state.gameActive = true;
  state.winner = null;
  state.winningCells = [];
  renderBoard();

  if (state.mode === "pvc") {
    updateStatus("Player X's Turn");
  } else {
    updateStatus("Player X's Turn");
  }

  updateBadge("X");
}

function newGame() {
  state.scores = {
    X: 0,
    O: 0,
    computer: 0,
    draws: 0,
  };
  updateScoreboard();
  state.board = Array(9).fill("");
  state.currentPlayer = "X";
  state.gameActive = false;
  state.winner = null;
  state.winningCells = [];
  setGameScreen(false);
  updateStatus("Select a mode to begin.");
  updateBadge("?");
  renderBoard();
}

function backToMenu() {
  state.board = Array(9).fill("");
  state.currentPlayer = "X";
  state.gameActive = false;
  state.winner = null;
  state.winningCells = [];
  setGameScreen(false);
  updateStatus("Select a mode to begin.");
  updateBadge("?");
  renderBoard();
}

function getVictoryMessage(player) {
  if (player === "X") {
    return "Player X Wins!";
  }

  if (state.mode === "pvc") {
    return "Computer Wins!";
  }

  return "Player O Wins!";
}

init();
