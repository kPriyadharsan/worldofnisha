/**
 * EditorSelection.js
 * Utility helper to manage editor selection states.
 */

import { EditorState } from './EditorState.js';

export class EditorSelection {
  static selectObject(id) {
    EditorState.update({
      selectedObjectId: id,
      selectedRoadId: null,
      selectedPointIndex: null,
    });
  }

  static selectRoad(id) {
    EditorState.update({
      selectedObjectId: null,
      selectedRoadId: id,
      selectedPointIndex: null,
    });
  }

  static selectRoadPoint(roadId, index) {
    EditorState.update({
      selectedObjectId: null,
      selectedRoadId: roadId,
      selectedPointIndex: index,
    });
  }

  static clear() {
    EditorState.clearSelection();
  }
}

export default EditorSelection;
