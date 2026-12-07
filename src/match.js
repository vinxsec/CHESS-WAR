import { Chessboard, BOARD_SIZE, isValidSquare } from "./chessboard.js";
import { createStandardArmy } from "./pieces.js";
import { findKnightHuntPath } from "./hunt.js";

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
    this.battleLog.push(
      "The stone pieces take their positions. White commands the opening move."
    );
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

    const moverSnapshot = { type: piece.type, side: piece.side, label: piece.label };
    const boardResult = this.board.movePiece(from, to);
    const result = {
      ...boardResult,
      mover: moverSnapshot,
    };

    const entry = piece.describeMove(from, to, result.captured);
    this.battleLog.push(entry);

    if (result.captured) {
      this.captured[result.captured.side].push(result.captured);

      if (result.captured.type === "king") {
        this.status = "finished";
        this.winner = piece.side;
        const victoryNote = `${piece.side.toUpperCase()} claims victory as the ${result.captured.label} shatters across the stone floor!`;
        this.battleLog.push(victoryNote);
        return { ok: true, entry, result, mover: moverSnapshot, gameOver: true };
      }
    }

    this.turn = this.turn === "white" ? "black" : "white";
    return { ok: true, entry, result, mover: moverSnapshot, gameOver: false };
  }

  planKnightHunt(from, to) {
    if (this.status !== "active") {
      return { ok: false, reason: "Match is already finished.", path: [] };
    }

    const piece = this.board.getPieceAt(from);
    if (!piece) {
      return { ok: false, reason: "No piece at starting square.", path: [] };
    }

    if (piece.side !== this.turn) {
      return { ok: false, reason: `It is ${this.turn}'s turn.`, path: [] };
    }

    if (piece.type !== "knight") {
      return { ok: false, reason: "Only a knight can execute a hunt march.", path: [] };
    }

    const path = findKnightHuntPath(from, to);
    if (path.length < 2) {
      return { ok: false, reason: "No valid hunt path to target.", path: [] };
    }

    const occupant = this.board.getPieceAt(to);
    if (occupant && occupant.side === piece.side) {
      return { ok: false, reason: "Target square is held by an allied statue.", path: [] };
    }

    return { ok: true, path, targetPiece: occupant || null };
  }

  executeKnightHunt(from, to) {
    const plan = this.planKnightHunt(from, to);
    if (!plan.ok) {
      return { ok: false, reason: plan.reason, path: [] };
    }

    const knight = this.board.removePiece(from);
    const moverSnapshot = {
      type: knight.type,
      side: knight.side,
      label: knight.label,
    };
    const captured = this.board.removePiece(to);
    this.board.placePiece(knight, to);

    if (captured) {
      this.captured[captured.side].push(captured);
    }

    const routeText = plan.path.map(([x, y]) => `[${x},${y}]`).join(" -> ");
    const leaps = plan.path.length - 1;

    let logEntry = `${knight.side} knight hunts in ${leaps} leap${leaps === 1 ? "" : "s"}: ${routeText}`;

    if (captured) {
      logEntry +=
        captured.type === "king"
          ? `, overthrowing the ${captured.side} king on the stone floor!`
          : `, shattering the ${captured.side} ${captured.type} on impact!`;
    }

    this.battleLog.push(logEntry);

    let gameOver = false;
    if (captured && captured.type === "king") {
      this.status = "finished";
      this.winner = knight.side;
      gameOver = true;
      this.battleLog.push(
        `${knight.side.toUpperCase()} claims the chamber in a single relentless hunt!`
      );
    } else {
      this.turn = this.turn === "white" ? "black" : "white";
    }

    return {
      ok: true,
      path: plan.path,
      mover: moverSnapshot,
      captured: captured || null,
      result: {
        mover: moverSnapshot,
        captured: captured || null,
      },
      gameOver,
      winner: this.winner || null,
    };
  }
}