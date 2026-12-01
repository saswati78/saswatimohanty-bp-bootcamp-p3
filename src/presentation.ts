
import {
  allowedActions,
  type Board,
  type Direction,
  type GameState
} from './rules.js';

export interface MoveAnalysis {
  permittedDirections: Direction[];
  hintPermitted: boolean | null;
  hintExplanation: string | null;
}

/**
 * Creates display information about permitted moves and a suggested hint.
 * This function does not modify the board or game state.
 */
export function getMoveAnalysis(
  board: Board,
  state: GameState,
  suggestedDirection?: Direction
): MoveAnalysis {
  // Always get legal moves from the official game rules.
  const permittedDirections = allowedActions(board, state)
    .map((action) => action.direction);

  if (suggestedDirection === undefined) {
    return {
      permittedDirections,
      hintPermitted: null,
      hintExplanation: null
    };
  }

  const hintPermitted = permittedDirections.includes(suggestedDirection);

  return {
    permittedDirections,
    hintPermitted,
    hintExplanation: hintPermitted
      ? `${suggestedDirection} is permitted because it is a legal move from the current position.`
      : `${suggestedDirection} is not permitted from the current position.`
  };
}
