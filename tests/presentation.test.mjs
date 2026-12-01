
import test from 'node:test';
import assert from 'node:assert/strict';

import { getMoveAnalysis } from '../dist/presentation.js';
import {
  initialState,
  REFERENCE_BOARD
} from '../dist/rules.js';

test('initial position identifies permitted moves', () => {
  const state = initialState(REFERENCE_BOARD);

  const result = getMoveAnalysis(REFERENCE_BOARD, state);

  assert.deepEqual(result.permittedDirections, ['east', 'south']);
});

test('position beside wall identifies legal directions', () => {
  const state = {
    position: { x: 1, y: 0 },
    movesRemaining: 5,
    score: 0,
    collected: [],
    status: 'playing'
  };

  const result = getMoveAnalysis(REFERENCE_BOARD, state);

  assert.deepEqual(result.permittedDirections, ['east', 'west']);
});

test('permitted hint receives a positive explanation', () => {
  const state = initialState(REFERENCE_BOARD);

  const result = getMoveAnalysis(
    REFERENCE_BOARD,
    state,
    'east'
  );

  assert.equal(result.hintPermitted, true);
  assert.match(result.hintExplanation, /permitted/i);
});

test('blocked hint receives a negative explanation', () => {
  const state = initialState(REFERENCE_BOARD);

  const result = getMoveAnalysis(
    REFERENCE_BOARD,
    state,
    'west'
  );

  assert.equal(result.hintPermitted, false);
  assert.match(result.hintExplanation, /not permitted/i);
});

test('analysis does not modify the original game state', () => {
  const state = initialState(REFERENCE_BOARD);
  const originalState = structuredClone(state);

  getMoveAnalysis(REFERENCE_BOARD, state, 'east');

  assert.deepEqual(state, originalState);
});

test('completed game has no permitted moves', () => {
  const state = initialState(REFERENCE_BOARD);
  state.status = 'won';

  const result = getMoveAnalysis(REFERENCE_BOARD, state);

  assert.deepEqual(result.permittedDirections, []);
});
