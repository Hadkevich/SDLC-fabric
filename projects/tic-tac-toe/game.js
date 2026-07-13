/**
 * game.js — Tic-Tac-Toe game logic
 *
 * Board is a 9-element array (row-major, index 0 = top-left).
 * No external dependencies; runs in any modern browser.
 */

'use strict';

// ---------------------------------------------------------------------------
// Constants
// ---------------------------------------------------------------------------

const WINNING_LINES = [
  [0, 1, 2], // top row
  [3, 4, 5], // middle row
  [6, 7, 8], // bottom row
  [0, 3, 6], // left column
  [1, 4, 7], // middle column
  [2, 5, 8], // right column
  [0, 4, 8], // diagonal top-left → bottom-right
  [2, 4, 6]  // diagonal top-right → bottom-left
];

// ---------------------------------------------------------------------------
// State
// ---------------------------------------------------------------------------

let board = Array(9).fill(null); // null | 'X' | 'O'
let currentPlayer = 'X';
let gameOver = false;
let winningLine = null;

// ---------------------------------------------------------------------------
// DOM references (populated on DOMContentLoaded)
// ---------------------------------------------------------------------------

let cells;
let statusEl;
let resetBtn;

// ---------------------------------------------------------------------------
// Core game logic (pure functions — no DOM access)
// ---------------------------------------------------------------------------

/**
 * Check whether `player` has won on the given board.
 * Returns the winning line (array of 3 indices) or null.
 */
function checkWin(boardState, player) {
  for (const line of WINNING_LINES) {
    const [a, b, c] = line;
    if (
      boardState[a] === player &&
      boardState[b] === player &&
      boardState[c] === player
    ) {
      return line;
    }
  }
  return null;
}

/**
 * Returns true if every cell is filled (used after no win found).
 */
function checkDraw(boardState) {
  return boardState.every(cell => cell !== null);
}

// ---------------------------------------------------------------------------
// DOM helpers
// ---------------------------------------------------------------------------

function updateCellDOM(index, player) {
  const cell = cells[index];
  cell.textContent = player;
  cell.classList.add('taken', player === 'X' ? 'x-mark' : 'o-mark');
  cell.setAttribute('aria-label', `Cell ${index + 1}: ${player}`);
}

function highlightWinningCells(line) {
  line.forEach(index => cells[index].classList.add('winner'));
}

function setStatus(message) {
  statusEl.textContent = message;
}

// ---------------------------------------------------------------------------
// Event handlers
// ---------------------------------------------------------------------------

/**
 * Handle a cell click.
 * @param {number} index - zero-based board index
 */
function handleCellClick(index) {
  // Guard: ignore clicks on filled cells or after game ends
  if (gameOver || board[index] !== null) {
    return;
  }

  // Place mark
  board[index] = currentPlayer;
  updateCellDOM(index, currentPlayer);

  // Check win
  const line = checkWin(board, currentPlayer);
  if (line) {
    winningLine = line;
    gameOver = true;
    highlightWinningCells(line);
    setStatus(`Player ${currentPlayer} wins!`);
    return;
  }

  // Check draw
  if (checkDraw(board)) {
    gameOver = true;
    setStatus("It's a draw!");
    return;
  }

  // Alternate turn
  currentPlayer = currentPlayer === 'X' ? 'O' : 'X';
  setStatus(`Player ${currentPlayer}'s turn`);
}

/**
 * Reset all state and DOM to the initial game state.
 */
function resetGame() {
  board = Array(9).fill(null);
  currentPlayer = 'X';
  gameOver = false;
  winningLine = null;

  cells.forEach((cell, index) => {
    cell.textContent = '';
    cell.className = 'cell'; // removes taken, x-mark, o-mark, winner
    cell.setAttribute('aria-label', `Cell ${index + 1}`);
  });

  setStatus("Player X's turn");
}

// ---------------------------------------------------------------------------
// Initialisation
// ---------------------------------------------------------------------------

if (typeof document !== 'undefined') {
  document.addEventListener('DOMContentLoaded', () => {
    cells = Array.from(document.querySelectorAll('.cell'));
    statusEl = document.getElementById('status');
    resetBtn = document.getElementById('reset-btn');

    // Attach cell click listeners
    cells.forEach(cell => {
      cell.addEventListener('click', () => {
        const index = parseInt(cell.dataset.index, 10);
        handleCellClick(index);
      });

      // Keyboard accessibility: Enter / Space triggers click
      cell.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          const index = parseInt(cell.dataset.index, 10);
          handleCellClick(index);
        }
      });
    });

    // Attach reset button listener
    resetBtn.addEventListener('click', resetGame);
  });
}

// ---------------------------------------------------------------------------
// Exports (for test environments that support CommonJS / ESM)
// ---------------------------------------------------------------------------

if (typeof module !== 'undefined' && module.exports) {
  module.exports = { checkWin, checkDraw, WINNING_LINES };
}
