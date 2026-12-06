import { isValidSquare, squareKey } from "./chessboard.js";

const KNIGHT_OFFSETS = [
  [2, 1],
  [1, 2],
  [-1, 2],
  [-2, 1],
  [-2, -1],
  [-1, -2],
  [1, -2],
  [2, -1],
];

const PIECE_GLYPHS = {
  white: {
    king: "K",
    queen: "Q",
    rook: "R",
    bishop: "B",
    knight: "N",
    pawn: "P",
  },
  black: {
    king: "k",
    queen: "q",
    rook: "r",
    bishop: "b",
    knight: "n",
    pawn: "p",
  },
};

function isPathClear(from, to, board) {
  const [x1, y1] = from;
  const [x2, y2] = to;
  const stepX = Math.sign(x2 - x1);
  const stepY = Math.sign(y2 - y1);

  let currX = x1 + stepX;
  let currY = y1 + stepY;

  while (currX !== x2 || currY !== y2) {
    if (board.getPieceAt([currX, currY]) !== null) {
      return false;
    }
    currX += stepX;
    currY += stepY;
  }

  return true;
}

export class Piece {
  constructor(type, side, position = null, glyph = null) {
    this.type = type;
    this.side = side;
    this.position = position ? [...position] : null;
    this.hasMoved = false;
    this.glyph = glyph ?? PIECE_GLYPHS[side]?.[type] ?? "?";
  }

  get label() {
    return `${this.side} ${this.type}`;
  }

  canMoveTo(from, to, board) {
    if (!isValidSquare(from) || !isValidSquare(to)) return false;
    if (squareKey(from) === squareKey(to)) return false;

    const occupant = board.getPieceAt(to);
    if (occupant && occupant.side === this.side) {
      return false;
    }

    const [x1, y1] = from;
    const [x2, y2] = to;
    const dx = x2 - x1;
    const dy = y2 - y1;
    const absX = Math.abs(dx);
    const absY = Math.abs(dy);

    switch (this.type) {
      case "knight":
        return KNIGHT_OFFSETS.some(([ox, oy]) => ox === dx && oy === dy);

      case "king":
        return absX <= 1 && absY <= 1;

      case "rook":
        if (x1 !== x2 && y1 !== y2) return false;
        return isPathClear(from, to, board);

      case "bishop":
        if (absX !== absY) return false;
        return isPathClear(from, to, board);

      case "queen":
        if (x1 !== x2 && y1 !== y2 && absX !== absY) return false;
        return isPathClear(from, to, board);

      case "pawn": {
        const dir = this.side === "white" ? 1 : -1;
        const startRow = this.side === "white" ? 1 : 6;

        // Forward advance (must be empty)
        if (dx === 0 && dy === dir && !occupant) {
          return true;
        }

        // Two-step opening surge (must not have moved, both squares clear)
        if (
          dx === 0 &&
          y1 === startRow &&
          dy === dir * 2 &&
          !occupant &&
          board.getPieceAt([x1, y1 + dir]) === null
        ) {
          return true;
        }

        // Diagonal capture (requires enemy piece)
        if (absX === 1 && dy === dir && occupant && occupant.side !== this.side) {
          return true;
        }

        return false;
      }

      default:
        return false;
    }
  }

  describeMove(from, to, captured = null) {
    const origin = `[${from[0]},${from[1]}]`;
    const dest = `[${to[0]},${to[1]}]`;

    if (!captured) {
      if (this.type === "knight") {
        return `${this.label} vaults in a heavy arc from ${origin} to ${dest}.`;
      }
      return `${this.label} advances from ${origin} to ${dest}.`;
    }

    if (this.type === "knight") {
      return `${this.label} charges from ${origin} to ${dest}, shattering the ${captured.label} with a stone-crushing blow!`;
    }
    if (this.type === "queen") {
      return `${this.label} sweeps across the arena to ${dest}, overthrowing the ${captured.label}!`;
    }
    return `${this.label} strikes from ${origin} to ${dest}, toppling the ${captured.label}!`;
  }
}

export function createStandardArmy(side, board = null) {
  const backRank = side === "white" ? 0 : 7;
  const pawnRank = side === "white" ? 1 : 6;
  const order = ["rook", "knight", "bishop", "queen", "king", "bishop", "knight", "rook"];
  const pieces = [];

  order.forEach((type, x) => {
    const piece = new Piece(type, side, [x, backRank]);
    if (board) board.placePiece(piece, [x, backRank]);
    pieces.push(piece);
  });

  for (let x = 0; x < 8; x++) {
    const pawn = new Piece("pawn", side, [x, pawnRank]);
    if (board) board.placePiece(pawn, [x, pawnRank]);
    pieces.push(pawn);
  }

  return pieces;
}