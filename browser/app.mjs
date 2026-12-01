
// Treasure Hunt game with contextual hint and move analysis.

import { getMoveAnalysis } from '/dist/presentation.js';
import {
  evaluate,
  initialState,
  REFERENCE_BOARD
} from '/dist/rules.js';

import { askForHint } from './client.mjs';

const board = REFERENCE_BOARD;
let state = initialState(board);
let stateVersion = 0;

// DOM helper
const $ = (selector) => document.querySelector(selector);
const hintButton = $('#hint');

// Display the current player, walls, treasure and exit.
function cellLabel(x, y) {
  if (state.position.x === x && state.position.y === y) return 'P';

  if (board.walls.some((w) => w.x === x && w.y === y)) return '#';

  const treasure = board.treasures.find((t) => t.x === x && t.y === y);

  if (treasure && !state.collected.includes(treasure.id)) return 'T';

  if (board.exit.x === x && board.exit.y === y) return 'E';

  return '.';
}

// Display permitted and blocked moves with an optional hint explanation.
function renderMoveAnalysis(suggestedDirection) {
  const analysis = getMoveAnalysis(
    board,
    state,
    suggestedDirection
  );

  const allDirections = ['north', 'east', 'south', 'west'];

  const permitted = analysis.permittedDirections;

  const blocked = allDirections.filter(
    (direction) => !permitted.includes(direction)
  );

  const lines = [
    `Permitted moves: ${permitted.join(', ') || 'None'}`,
    `Blocked moves: ${blocked.join(', ') || 'None'}`
  ];

  if (analysis.hintExplanation !== null) {
    lines.push(
      `Hint validation: ${
        analysis.hintPermitted ? 'Permitted' : 'Not permitted'
      }`
    );

    lines.push(analysis.hintExplanation);
  }

  $('#move-analysis').textContent = lines.join('\n');
}

// Render the complete game.
function render(message) {
  const rows = [];

  for (let y = 0; y < board.height; y += 1) {
    const cells = [];

    for (let x = 0; x < board.width; x += 1) {
      cells.push(`<td>${cellLabel(x, y)}</td>`);
    }

    rows.push(`<tr>${cells.join('')}</tr>`);
  }

  $('#board').innerHTML = rows.join('');

  $('#state').textContent = JSON.stringify(state);

  $('#status').textContent =
    `Status: ${state.status} | moves remaining: ${state.movesRemaining} | score: ${state.score}`;

  if (message !== undefined) {
    $('#message').textContent = message;
  }

  // Refresh move analysis whenever the game state changes.
  renderMoveAnalysis();
}

// Display hint messages.
function showAdvice(text) {
  $('#advice').textContent = text;
}

// Only player actions can update game state.
function move(direction) {
  const result = evaluate(
    board,
    state,
    { type: 'move', direction }
  );

  if (result.accepted) {
    state = result.state;
    stateVersion += 1;
  }

  render(
    result.accepted
      ? `Moved ${direction}.`
      : `Rejected (${result.reason}); state unchanged.`
  );
}

// Reset the game.
function reset() {
  state = initialState(board);
  stateVersion += 1;

  render('New game.');
  showAdvice('');
}

// Optional lab controls.
function controls() {
  const scenario = $('#scenario');
  const wait = $('#wait');

  return scenario && wait
    ? {
        scenario: scenario.value,
        waitMs: Number(wait.value)
      }
    : undefined;
}

// Request contextual advice.
async function onHint() {
  const version = stateVersion;

  // Send a snapshot, not the original mutable state.
  const snapshot = structuredClone(state);

  hintButton.disabled = true;

  showAdvice('Loading advice...');

  try {
    const envelope = await askForHint({
      boardId: board.id,
      state: snapshot,
      stateVersion: version,
      control: controls()
    });

    // Ignore advice if the game changed while waiting.
    if (version !== stateVersion) {
      showAdvice(
        'State changed while waiting; request fresh advice.'
      );

      return;
    }

    if (envelope.hint === null) {
      showAdvice(
        `No permitted action. (source: ${envelope.source}, request ID: ${envelope.requestId})`
      );

      renderMoveAnalysis();
    } else {
      const direction = envelope.hint.action.direction;

      showAdvice(
        `Suggested: ${direction} - ${envelope.hint.explanation} ` +
        `(source: ${envelope.source}, request ID: ${envelope.requestId})`
      );

      // Independently verify the suggested direction using game rules.
      renderMoveAnalysis(direction);
    }
  } catch {
    showAdvice('Advice unavailable; keep playing.');

    renderMoveAnalysis();
  } finally {
    // Always re-enable the Hint button.
    hintButton.disabled = false;
  }
}

// Movement controls.
for (const button of document.querySelectorAll('[data-move]')) {
  button.addEventListener('click', () => {
    move(button.dataset.move);
  });
}

// Reset and hint controls.
$('#reset').addEventListener('click', reset);

hintButton.addEventListener('click', onHint);

// Initial game display.
render('Collect t1 and reach the exit before the move budget runs out.');
