import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { WizardMatch } from "./match.js";
import { findKnightHuntPath } from "./hunt.js";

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

describe("Knight Hunt & Vanguard pathfinder", () => {
  it("finds a shortest knight path between two squares", () => {
    const path = findKnightHuntPath([1, 0], [2, 2]);
    assert.ok(Array.isArray(path));
    assert.deepEqual(path[0], [1, 0]);
    assert.deepEqual(path[path.length - 1], [2, 2]);
    assert.equal(path.length, 2);
  });

  it("returns an empty array for an off-board target", () => {
    const path = findKnightHuntPath([1, 0], [8, 2]);
    assert.deepEqual(path, []);
  });

  it("plans and executes a knight hunt and appends to battleLog", () => {
    const match = new WizardMatch();
    const plan = match.planKnightHunt([1, 0], [2, 2]);
    assert.equal(plan.ok, true);

    const beforeLogCount = match.battleLog.length;
    const outcome = match.executeKnightHunt([1, 0], [2, 2]);
    assert.equal(outcome.ok, true);
    assert.equal(match.board.getPieceAt([1, 0]), null);
    assert.equal(match.board.getPieceAt([2, 2])?.type, "knight");
    assert.ok(match.battleLog.length > beforeLogCount);
  });
});