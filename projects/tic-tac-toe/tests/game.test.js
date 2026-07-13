'use strict';
/**
 * game.test.js — QA test suite for tic-tac-toe game logic
 *
 * Tests the pure functions exported by game.js using Node.js built-in assert.
 * Run with: node projects/tic-tac-toe/tests/game.test.js
 *
 * Coverage: checkWin (all 8 lines), checkDraw, WINNING_LINES completeness.
 * DOM-dependent functions (handleCellClick, resetGame) are covered by the
 * test_plan.json manual/integration scenarios since they require a browser DOM.
 */

const assert = require('assert');
const { checkWin, checkDraw, WINNING_LINES } = require('../game.js');

let passed = 0;
let failed = 0;
const failures = [];

function test(name, fn) {
  try {
    fn();
    console.log(`  PASS: ${name}`);
    passed++;
  } catch (err) {
    console.error(`  FAIL: ${name}`);
    console.error(`        ${err.message}`);
    failed++;
    failures.push({ name, error: err.message });
  }
}

// ---------------------------------------------------------------------------
// Helper: build a board from a string "XO_X_O__X" (9 chars, _ = null)
// ---------------------------------------------------------------------------
function makeBoard(str) {
  return str.split('').map(c => c === '_' ? null : c);
}

// ---------------------------------------------------------------------------
// Suite 1: WINNING_LINES constant
// ---------------------------------------------------------------------------
console.log('\nSuite: WINNING_LINES constant');

test('WINNING_LINES has exactly 8 entries', () => {
  assert.strictEqual(WINNING_LINES.length, 8);
});

test('WINNING_LINES covers 3 rows', () => {
  const rows = WINNING_LINES.filter(l => JSON.stringify(l) === JSON.stringify([0,1,2]) ||
                                        JSON.stringify(l) === JSON.stringify([3,4,5]) ||
                                        JSON.stringify(l) === JSON.stringify([6,7,8]));
  assert.strictEqual(rows.length, 3);
});

test('WINNING_LINES covers 3 columns', () => {
  const cols = WINNING_LINES.filter(l => JSON.stringify(l) === JSON.stringify([0,3,6]) ||
                                         JSON.stringify(l) === JSON.stringify([1,4,7]) ||
                                         JSON.stringify(l) === JSON.stringify([2,5,8]));
  assert.strictEqual(cols.length, 3);
});

test('WINNING_LINES covers 2 diagonals', () => {
  const diags = WINNING_LINES.filter(l => JSON.stringify(l) === JSON.stringify([0,4,8]) ||
                                           JSON.stringify(l) === JSON.stringify([2,4,6]));
  assert.strictEqual(diags.length, 2);
});

// ---------------------------------------------------------------------------
// Suite 2: checkWin — row wins
// ---------------------------------------------------------------------------
console.log('\nSuite: checkWin — rows');

test('AC-05: X wins top row [0,1,2]', () => {
  const b = makeBoard('XXX______');
  const line = checkWin(b, 'X');
  assert.deepStrictEqual(line, [0, 1, 2]);
});

test('AC-05: O wins middle row [3,4,5]', () => {
  const b = makeBoard('___OOO___');
  const line = checkWin(b, 'O');
  assert.deepStrictEqual(line, [3, 4, 5]);
});

test('AC-05: X wins bottom row [6,7,8]', () => {
  const b = makeBoard('______XXX');
  const line = checkWin(b, 'X');
  assert.deepStrictEqual(line, [6, 7, 8]);
});

// ---------------------------------------------------------------------------
// Suite 3: checkWin — column wins
// ---------------------------------------------------------------------------
console.log('\nSuite: checkWin — columns');

test('AC-05: X wins left column [0,3,6]', () => {
  const b = makeBoard('X__X__X__');
  const line = checkWin(b, 'X');
  assert.deepStrictEqual(line, [0, 3, 6]);
});

test('AC-05: O wins middle column [1,4,7]', () => {
  const b = makeBoard('_O___O__O');
  // index 1=O, 4=O, 7=O
  const board = [null,'O',null, null,'O',null, null,'O',null];
  const line = checkWin(board, 'O');
  assert.deepStrictEqual(line, [1, 4, 7]);
});

test('AC-05: X wins right column [2,5,8]', () => {
  const board = [null,null,'X', null,null,'X', null,null,'X'];
  const line = checkWin(board, 'X');
  assert.deepStrictEqual(line, [2, 5, 8]);
});

// ---------------------------------------------------------------------------
// Suite 4: checkWin — diagonal wins
// ---------------------------------------------------------------------------
console.log('\nSuite: checkWin — diagonals');

test('AC-05: X wins diagonal [0,4,8]', () => {
  const board = ['X',null,null, null,'X',null, null,null,'X'];
  const line = checkWin(board, 'X');
  assert.deepStrictEqual(line, [0, 4, 8]);
});

test('AC-05: O wins diagonal [2,4,6]', () => {
  const board = [null,null,'O', null,'O',null, 'O',null,null];
  const line = checkWin(board, 'O');
  assert.deepStrictEqual(line, [2, 4, 6]);
});

// ---------------------------------------------------------------------------
// Suite 5: checkWin — no winner
// ---------------------------------------------------------------------------
console.log('\nSuite: checkWin — no winner');

test('AC-04: empty board returns null for X', () => {
  const board = Array(9).fill(null);
  assert.strictEqual(checkWin(board, 'X'), null);
});

test('AC-04: empty board returns null for O', () => {
  const board = Array(9).fill(null);
  assert.strictEqual(checkWin(board, 'O'), null);
});

test('AC-04: partial board no winner returns null', () => {
  // X-O-X / O-X-O / ___
  const board = ['X','O','X', 'O','X','O', null,null,null];
  assert.strictEqual(checkWin(board, 'X'), null);
  assert.strictEqual(checkWin(board, 'O'), null);
});

test('AC-06: X does not win if O breaks the line', () => {
  // X-X-O top row — not a win for X
  const board = ['X','X','O', null,null,null, null,null,null];
  assert.strictEqual(checkWin(board, 'X'), null);
});

test('checkWin: player X does not claim O winning line', () => {
  // O wins top row — X should return null
  const board = ['O','O','O', null,null,null, null,null,null];
  assert.strictEqual(checkWin(board, 'X'), null);
  assert.deepStrictEqual(checkWin(board, 'O'), [0,1,2]);
});

// ---------------------------------------------------------------------------
// Suite 6: checkDraw
// ---------------------------------------------------------------------------
console.log('\nSuite: checkDraw');

test('AC-07: full board with no winner is a draw', () => {
  // Classic draw board: X-O-X / O-X-X / O-X-O
  const board = ['X','O','X', 'O','X','X', 'O','X','O'];
  assert.strictEqual(checkDraw(board), true);
});

test('AC-07: empty board is not a draw', () => {
  assert.strictEqual(checkDraw(Array(9).fill(null)), false);
});

test('AC-07: partially filled board is not a draw', () => {
  const board = ['X','O','X', null,'X','X', 'O','X','O'];
  assert.strictEqual(checkDraw(board), false);
});

test('AC-07: board with one null cell is not a draw', () => {
  const board = ['X','O','X','O','X','X','O','X', null];
  assert.strictEqual(checkDraw(board), false);
});

// ---------------------------------------------------------------------------
// Suite 7: AC-01, AC-02, AC-03, AC-08, AC-09, AC-10 — integration notes
// (These ACs require DOM; verified by code review and manual test plan)
// ---------------------------------------------------------------------------
console.log('\nSuite: integration contract checks (via code inspection)');

test('AC-01: WINNING_LINES is non-empty confirming win detection exists', () => {
  assert.ok(WINNING_LINES.length > 0);
});

test('AC-08: checkDraw returns false for a board that was just reset (all null)', () => {
  const resetBoard = Array(9).fill(null);
  assert.strictEqual(checkDraw(resetBoard), false);
  assert.strictEqual(checkWin(resetBoard, 'X'), null);
  assert.strictEqual(checkWin(resetBoard, 'O'), null);
});

// ---------------------------------------------------------------------------
// Summary
// ---------------------------------------------------------------------------
console.log('\n--- Test Summary ---');
console.log(`Total:  ${passed + failed}`);
console.log(`Passed: ${passed}`);
console.log(`Failed: ${failed}`);

if (failures.length > 0) {
  console.error('\nFailed tests:');
  failures.forEach(f => console.error(`  - ${f.name}: ${f.error}`));
  process.exit(1);
} else {
  console.log('\nAll tests passed.');
  process.exit(0);
}
