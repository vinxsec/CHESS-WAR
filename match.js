import { Chessboard, BOARD_SIZE, isValidSquare } from "./chessboard.js";
import { createStandardArmy } from "./pieces.js";

export class WizardMatch {
  constructor() {
    this.board = new Chessboard();
    this.turn = "white";
    this.status = "active"; // "active" | "finished"
    this.winner = null;
    this.captured = { white: [], black: [] };
    this.battleLog = [];

    createStandardArmy("white", this.board);
    createStandardArmy("black", this.board);
    this.battleLog.push("The stone pieces take their positions. White commands the opening move.");
  }

  getLegalMoves(from) {
    if (this.status !== "active" || !isValidSquare(from)) return [];

    const piece = this.board.getPieceAt(from);
    if (!piece || piece.side !== this.turn) return [];

    const legal = [];
    for (let y = 0; y < BOARD_SIZE; y++) {
      for (let x = 0; x < BOARD_SIZE; x++) {
        if (piece.canMoveTo(from, [x, y], this.board)) {
          legal.push([x, y]);
        }
      }
    }
    return legal;
  }

  makeMove(from, to) {
    if (this.status !== "active") {
      return { ok: false, reason: "The match has already concluded." };
    }

    const piece = this.board.getPieceAt(from);
    if (!piece) {
      return { ok: false, reason: "No piece stands on that square." };
    }

    if (piece.side !== this.turn) {
      return { ok: false, reason: `It is ${this.turn}'s turn to command.` };
    }

    if (!piece.canMoveTo(from, to, this.board)) {
      return { ok: false, reason: `The ${piece.label} cannot make that move.` };
    }

    const result = this.board.movePiece(from, to);
    const entry = piece.describeMove(from, to, result.captured);
    this.battleLog.push(entry);

    if (result.captured) {
      this.captured[result.captured.side].push(result.captured);

      if (result.captured.type === "king") {
        this.status = "finished";
        this.winner = piece.side;
        const victoryNote = `${piece.side.toUpperCase()} claims victory as the ${result.captured.label} shatters across the stone floor!`;
        this.battleLog.push(victoryNote);
        return { ok: true, entry, result, gameOver: true };
      }
    }

    this.turn = this.turn === "white" ? "black" : "white";
    return { ok: true, entry, result, gameOver: false };
  }
}