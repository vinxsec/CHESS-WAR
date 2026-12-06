import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { WizardMatch } from "./match.js";

describe("WizardMatch core rules", () => {
  it("starts on white's turn with 32 pieces placed", () => {
    const match = new WizardMatch();
    assert.equal(match.turn, "white");
    assert.equal(match.status, "active");
    assert.equal(match.board.grid.size, 32);
  });

  it("allows a white knight to leap over pawns on move 1", () => {
    const match = new WizardMatch();
    const res = match.makeMove([1, 0], [2, 2]);
    assert.equal(res.ok, true);
    assert.equal(match.turn, "black");
    assert.equal(match.board.getPieceAt([2, 2]).type, "knight");
  });

  it("blocks moving an opponent piece out of turn", () => {
    const match = new WizardMatch();
    const res = match.makeMove([0, 6], [0, 5]);
    assert.equal(res.ok, false);
    assert.equal(match.turn, "white");
  });

  it("records captures and ends the match when a king is shattered", () => {
    const match = new WizardMatch();
    // Clear path and place white knight in striking range of black king at [4, 7]
    const knight = match.board.removePiece([1, 0]);
    match.board.placePiece(knight, [3, 5]);

    const outcome = match.makeMove([3, 5], [4, 7]);
    assert.equal(outcome.ok, true);
    assert.equal(outcome.gameOver, true);
    assert.equal(match.status, "finished");
    assert.equal(match.winner, "white");
  });
});