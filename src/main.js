import { WizardMatch } from "./match.js";
import { BOARD_SIZE, squareKey } from "./chessboard.js";

const PIECE_SYMBOLS = {
  white: {
    king: "♔",
    queen: "♕",
    rook: "♖",
    bishop: "♗",
    knight: "♘",
    pawn: "♙",
  },
  black: {
    king: "♚",
    queen: "♛",
    rook: "♜",
    bishop: "♝",
    knight: "♞",
    pawn: "♟",
  },
};

let match = new WizardMatch();
let selected = null;
let legalTargets = [];
let lastCaptureKey = null;

function bindControls() {
  const resetBtn = document.getElementById("reset-btn");
  if (!resetBtn) return;

  resetBtn.addEventListener("click", () => {
    match = new WizardMatch();
    selected = null;
    legalTargets = [];
    lastCaptureKey = null;
    render();
  });
}

function handleSquareClick(x, y) {
  if (match.status !== "active") return;

  const clicked = [x, y];
  const clickedKey = squareKey(clicked);
  const isLegalDestination = legalTargets.some((sq) => squareKey(sq) === clickedKey);

  if (selected && isLegalDestination) {
    const outcome = match.makeMove(selected, clicked);
    lastCaptureKey = outcome.ok && outcome.result?.captured ? clickedKey : null;
    selected = null;
    legalTargets = [];
    render();
    return;
  }

  const occupant = match.board.getPieceAt(clicked);
  if (occupant && occupant.side === match.turn) {
    selected = clicked;
    legalTargets = match.getLegalMoves(clicked);
  } else {
    selected = null;
    legalTargets = [];
  }

  lastCaptureKey = null;
  render();
}

function render() {
  const turnEl = document.getElementById("turn-indicator");
  const boardEl = document.getElementById("board");
  const logEl = document.getElementById("log-list");
  if (!turnEl || !boardEl || !logEl) return;

  turnEl.textContent =
    match.status === "finished"
      ? `Victory — ${match.winner} commands the chamber`
      : `Turn: ${match.turn}`;

  const legalSet = new Set(legalTargets.map(squareKey));
  const selectedKey = selected ? squareKey(selected) : null;

  boardEl.innerHTML = "";

  for (let y = BOARD_SIZE - 1; y >= 0; y--) {
    for (let x = 0; x < BOARD_SIZE; x++) {
      const key = squareKey([x, y]);
      const cell = document.createElement("div");
      const isLight = (x + y) % 2 === 1;
      const piece = match.board.getPieceAt([x, y]);

      cell.className = `square ${isLight ? "light" : "dark"}`;
      if (key === selectedKey) cell.classList.add("selected");
      if (legalSet.has(key)) {
        cell.classList.add("legal");
        if (piece) cell.classList.add("capture");
      }
      if (key === lastCaptureKey) cell.classList.add("shatter");

      if (piece) {
        const span = document.createElement("span");
        span.className = `piece-${piece.side}`;
        span.textContent = PIECE_SYMBOLS[piece.side][piece.type];
        cell.appendChild(span);
      }

      cell.addEventListener("click", () => handleSquareClick(x, y));
      boardEl.appendChild(cell);
    }
  }

  logEl.innerHTML = "";
  [...match.battleLog].reverse().forEach((entry) => {
    const li = document.createElement("li");
    if (
      entry.includes("shattering") ||
      entry.includes("toppling") ||
      entry.includes("overthrowing")
    ) {
      li.classList.add("capture-entry");
    }
    li.textContent = entry;
    logEl.appendChild(li);
  });
}

export function startChamber() {
  bindControls();
  render();
}