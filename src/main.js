import { WizardMatch } from "./match.js";
import { BOARD_SIZE, squareKey } from "./chessboard.js";
import { createStatueElement } from "./statues.js";

const FILES = ["A", "B", "C", "D", "E", "F", "G", "H"];

let match = new WizardMatch();
let commanderName = "";
let activeSlot = null;
let selected = null;
let legalTargets = [];
let lastCaptureKey = null;
let lastMovedKey = null;
let capturedByWhite = [];
let capturedByBlack = [];
let boardLocked = false;
let onPieceCaptured = null;

export function setOnPieceCaptured(handler) {
  onPieceCaptured = typeof handler === "function" ? handler : null;
}

export function setChamberInputLocked(locked) {
  boardLocked = Boolean(locked);
}

export function resetBoardMatch(payload = {}) {
  const nextName =
    typeof payload === "string" ? payload : payload?.commanderName ?? commanderName;
  const nextSlot =
    typeof payload === "object" && payload !== null && "slot" in payload
      ? payload.slot
      : activeSlot;

  match = new WizardMatch();
  commanderName = (nextName || "").trim();
  activeSlot = nextSlot ?? null;

  if (commanderName) {
    const slotNote = activeSlot ? ` [Slot ${activeSlot}]` : "";
    match.battleLog.push(
      `Commander ${commanderName}${slotNote} takes command of the stone vanguard.`
    );
  }

  selected = null;
  legalTargets = [];
  lastCaptureKey = null;
  lastMovedKey = null;
  capturedByWhite = [];
  capturedByBlack = [];
  boardLocked = false;
  render();
}

function ensureChamberChrome() {
  const boardEl = document.getElementById("board");
  if (!boardEl || boardEl.parentElement.classList.contains("board-frame")) return;

  const frame = document.createElement("div");
  frame.className = "board-frame";
  boardEl.parentNode.insertBefore(frame, boardEl);
  frame.appendChild(boardEl);

  const graveyard = document.createElement("div");
  graveyard.className = "graveyard";
  graveyard.id = "graveyard";
  graveyard.innerHTML = `
    <div class="grave-row" id="grave-black"><span class="grave-label">Shattered Obsidian:</span></div>
    <div class="grave-row" id="grave-white"><span class="grave-label">Shattered Ivory:</span></div>
  `;
  frame.after(graveyard);
}

function spawnRubbleBurst(cell, capturedSide) {
  const burst = document.createElement("div");
  burst.className = "rubble-burst";

  const vectors = [
    ["-34px", "-28px", "-140deg"],
    ["32px", "-30px", "160deg"],
    ["-38px", "18px", "-95deg"],
    ["36px", "22px", "125deg"],
    ["-14px", "-40px", "75deg"],
    ["16px", "36px", "-110deg"],
    ["-26px", "34px", "190deg"],
    ["28px", "-14px", "-65deg"],
  ];

  vectors.forEach(([dx, dy, rot], idx) => {
    const shard = document.createElement("span");
    shard.className = `shard ${capturedSide === "black" && idx % 2 === 0 ? "crimson" : ""}`;
    shard.style.setProperty("--dx", dx);
    shard.style.setProperty("--dy", dy);
    shard.style.setProperty("--rot", rot);
    burst.appendChild(shard);
  });

  cell.appendChild(burst);
}

function handleSquareClick(x, y) {
  if (boardLocked || match.status !== "active") return;

  const clicked = [x, y];
  const clickedKey = squareKey(clicked);
  const isLegalDestination = legalTargets.some((sq) => squareKey(sq) === clickedKey);

  if (selected && isLegalDestination) {
    const originSquare = [...selected];
    const moverSide = match.turn;
    const outcome = match.makeMove(originSquare, clicked);
    if (outcome.ok) {
      const captured = outcome.result?.captured || null;
      const mover = outcome.result?.mover || null;

      lastMovedKey = clickedKey;
      if (captured) {
        lastCaptureKey = clickedKey;
        if (captured.side === "black") {
          capturedByWhite.push(captured);
        } else {
          capturedByBlack.push(captured);
        }
      } else {
        lastCaptureKey = null;
      }

      selected = null;
      legalTargets = [];

      if (captured && onPieceCaptured) {
        boardLocked = true;
        onPieceCaptured(
          {
            attackerRole: mover?.type || "soldier",
            attackerSide: mover?.side || moverSide,
            targetRole: captured.type || "soldier",
            targetSide: captured.side,
            from: originSquare,
            to: clicked,
          },
          () => {
            boardLocked = false;
            render();
          }
        );
      } else {
        render();
      }
      return;
    }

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
  lastMovedKey = null;
  render();
}

function renderGraveyard() {
  const blackRow = document.getElementById("grave-black");
  const whiteRow = document.getElementById("grave-white");
  if (!blackRow || !whiteRow) return;

  blackRow.innerHTML = `<span class="grave-label">Shattered Obsidian:</span>`;
  capturedByWhite.forEach((p) => blackRow.appendChild(createStatueElement(p.side, p.type)));

  whiteRow.innerHTML = `<span class="grave-label">Shattered Ivory:</span>`;
  capturedByBlack.forEach((p) => whiteRow.appendChild(createStatueElement(p.side, p.type)));
}

function render() {
  const turnEl = document.getElementById("turn-indicator");
  const boardEl = document.getElementById("board");
  const logEl = document.getElementById("log-list");
  if (!turnEl || !boardEl || !logEl) return;

  const slotPrefix = activeSlot ? `[Slot ${activeSlot}] ` : "";
  const namePrefix = commanderName ? `[${commanderName}] ` : "";
  const prefix = `${slotPrefix}${namePrefix}`;

  turnEl.textContent =
    match.status === "finished"
      ? `${prefix}Victory — ${match.winner} commands the chamber`
      : `${prefix}Turn: ${match.turn}`;

  const legalSet = new Set(legalTargets.map(squareKey));
  const selectedKey = selected ? squareKey(selected) : null;

  boardEl.classList.remove("quake");
  if (lastCaptureKey) {
    void boardEl.offsetWidth;
    boardEl.classList.add("quake");
  }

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

      if (x === 0) {
        const rank = document.createElement("span");
        rank.className = "coord-rank";
        rank.textContent = String(y + 1);
        cell.appendChild(rank);
      }

      if (y === 0) {
        const file = document.createElement("span");
        file.className = "coord-file";
        file.textContent = FILES[x];
        cell.appendChild(file);
      }

      if (piece) {
        const statue = createStatueElement(piece.side, piece.type);
        if (key === lastMovedKey && lastCaptureKey) {
          statue.classList.add("striking");
        }
        cell.appendChild(statue);
      }

      if (key === lastCaptureKey) {
        const fallenSide = piece?.side === "white" ? "black" : "white";
        spawnRubbleBurst(cell, fallenSide);
      }

      cell.addEventListener("click", () => handleSquareClick(x, y));
      boardEl.appendChild(cell);
    }
  }

  renderGraveyard();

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

export function initChamber() {
  ensureChamberChrome();
  render();
}

export function startChamber() {
  initChamber();
}