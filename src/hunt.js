import { BOARD_SIZE, squareKey } from "./chessboard.js";

const KNIGHT_OFFSETS = [
  [1, 2],
  [2, 1],
  [2, -1],
  [1, -2],
  [-1, -2],
  [-2, -1],
  [-2, 1],
  [-1, 2],
];

export function isInsideStoneBoard([x, y]) {
  return (
    Number.isInteger(x) &&
    Number.isInteger(y) &&
    x >= 0 &&
    x < BOARD_SIZE &&
    y >= 0 &&
    y < BOARD_SIZE
  );
}

/**
 * Finds the shortest L-leap path from `start` to `target` using BFS.
 * Returns an ordered array of [x, y] squares including `start` and `target`,
 * or [] if unreachable / invalid.
 */
export function findKnightHuntPath(start, target) {
  if (!start || !target || !isInsideStoneBoard(start) || !isInsideStoneBoard(target)) {
    return [];
  }

  const startKey = squareKey(start);
  const targetKey = squareKey(target);

  if (startKey === targetKey) {
    return [[start[0], start[1]]];
  }

  const queue = [[start[0], start[1]]];
  const visited = new Set([startKey]);
  const cameFrom = new Map();

  let head = 0;
  while (head < queue.length) {
    const current = queue[head++];
    const currentKey = squareKey(current);

    if (currentKey === targetKey) {
      const path = [];
      let traceKey = targetKey;
      const coordByKey = new Map([[startKey, [start[0], start[1]]]]);

      for (const [childKey, parentCoord] of cameFrom.entries()) {
        if (!coordByKey.has(childKey)) {
          const [cx, cy] = childKey.split(",").map(Number);
          coordByKey.set(childKey, [cx, cy]);
        }
        if (!coordByKey.has(squareKey(parentCoord))) {
          coordByKey.set(squareKey(parentCoord), parentCoord);
        }
      }

      while (traceKey) {
        const pt = coordByKey.get(traceKey);
        if (!pt) break;
        path.push(pt);
        if (traceKey === startKey) break;
        const parent = cameFrom.get(traceKey);
        traceKey = parent ? squareKey(parent) : null;
      }

      return path.reverse();
    }

    for (const [dx, dy] of KNIGHT_OFFSETS) {
      const next = [current[0] + dx, current[1] + dy];
      if (!isInsideStoneBoard(next)) continue;

      const nextKey = squareKey(next);
      if (visited.has(nextKey)) continue;

      visited.add(nextKey);
      cameFrom.set(nextKey, current);
      queue.push(next);
    }
  }

  return [];
}

/**
 * Finds the enemy piece closest in knight-leaps to the friendly queen
 * (or to the knight itself if no friendly queen remains on the board).
 */
export function findPriorityEnemyTarget(board, attackerSide, knightCoord) {
  let anchor = knightCoord;

  for (let y = 0; y < BOARD_SIZE; y++) {
    for (let x = 0; x < BOARD_SIZE; x++) {
      const piece = board.getPieceAt([x, y]);
      if (piece && piece.side === attackerSide && piece.type === "queen") {
        anchor = [x, y];
        break;
      }
    }
  }

  let bestTarget = null;
  let shortestLength = Infinity;

  for (let y = 0; y < BOARD_SIZE; y++) {
    for (let x = 0; x < BOARD_SIZE; x++) {
      const piece = board.getPieceAt([x, y]);
      if (!piece || piece.side === attackerSide) continue;

      const path = findKnightHuntPath(anchor, [x, y]);
      if (path.length > 1 && path.length < shortestLength) {
        shortestLength = path.length;
        bestTarget = { coord: [x, y], piece, path };
      }
    }
  }

  return bestTarget;
}