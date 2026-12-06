export const BOARD_SIZE = 8;

export function isValidSquare(square) {
  if (!Array.isArray(square) || square.length !== 2) {
    return false;
  }

  const [x, y] = square;
  return (
    Number.isInteger(x) &&
    Number.isInteger(y) &&
    x >= 0 &&
    x < BOARD_SIZE &&
    y >= 0 &&
    y < BOARD_SIZE
  );
}

export function squareKey([x, y]) {
  return `${x},${y}`;
}

export class Chessboard {
  constructor() {
    this.grid = new Map();
  }

  getPieceAt(square) {
    if (!isValidSquare(square)) return null;
    return this.grid.get(squareKey(square)) ?? null;
  }

  placePiece(piece, square) {
    if (!isValidSquare(square)) {
      throw new RangeError(`Invalid square: [${square}]`);
    }
    this.grid.set(squareKey(square), piece);
    piece.position = [...square];
  }

  removePiece(square) {
    if (!isValidSquare(square)) return null;
    const key = squareKey(square);
    const piece = this.grid.get(key) ?? null;
    this.grid.delete(key);
    return piece;
  }

  movePiece(from, to) {
    if (!isValidSquare(from) || !isValidSquare(to)) {
      throw new RangeError("Move coordinates must be inside 0..7.");
    }

    const mover = this.getPieceAt(from);
    if (!mover) {
      throw new Error(`No piece at [${from[0]},${from[1]}].`);
    }

    const target = this.removePiece(to);
    this.removePiece(from);
    this.placePiece(mover, to);
    mover.hasMoved = true;

    return { mover, captured: target, from: [...from], to: [...to] };
  }

  render() {
    const rows = [];

    for (let y = BOARD_SIZE - 1; y >= 0; y--) {
      const cells = [];
      for (let x = 0; x < BOARD_SIZE; x++) {
        const piece = this.getPieceAt([x, y]);
        cells.push(piece ? piece.glyph : ".");
      }
      rows.push(`${y}  ${cells.join(" ")}`);
    }

    rows.push("   0 1 2 3 4 5 6 7");
    return rows.join("\n");
  }
}