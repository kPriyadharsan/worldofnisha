/**
 * EditorState.js
 * Tracks active state of the editor (selection, transformMode, tool).
 * Decouples state mutations from direct React state hooks so the engine can update/notify cleanly.
 */

class EditorStateClass {
  constructor() {
    this.isEditMode = false;
    this.selectedAsset = null;
    this.selectedObjectId = null;
    this.selectedRoadId = null;
    this.selectedPointIndex = null;
    this.transformMode = 'translate';
    this.editorTool = 'select';
    this.activeCategory = 'WESTERN BUILDINGS';
    this.lockHeight = true;
    this.canUndo = false;
    this.canRedo = false;
    
    this.listeners = new Set();
  }

  update(updates) {
    let changed = false;
    for (const [key, val] of Object.entries(updates)) {
      if (this[key] !== val) {
        this[key] = val;
        changed = true;
      }
    }
    if (changed) {
      this.notify();
    }
  }

  subscribe(cb) {
    this.listeners.add(cb);
    return () => this.listeners.delete(cb);
  }

  notify() {
    const snapshot = {
      isEditMode: this.isEditMode,
      selectedAsset: this.selectedAsset,
      selectedObjectId: this.selectedObjectId,
      selectedRoadId: this.selectedRoadId,
      selectedPointIndex: this.selectedPointIndex,
      transformMode: this.transformMode,
      editorTool: this.editorTool,
      activeCategory: this.activeCategory,
      lockHeight: this.lockHeight,
      canUndo: this.canUndo,
      canRedo: this.canRedo
    };
    for (const cb of this.listeners) {
      cb(snapshot);
    }
  }

  clearSelection() {
    this.update({
      selectedObjectId: null,
      selectedRoadId: null,
      selectedPointIndex: null
    });
  }
}

export const EditorState = new EditorStateClass();
export default EditorState;
