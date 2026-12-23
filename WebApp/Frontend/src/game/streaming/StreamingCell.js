export const CELL_STATES = Object.freeze({
  UNLOADED: 0,
  PRELOADING: 1,
  LOADING: 2,
  LOADED: 3,
  ACTIVE: 4,
  DEACTIVATING: 5,
  UNLOADING: 6
});

export class StreamingCell {
  constructor(cellId) {
    this.cellId = cellId;
    this.state = CELL_STATES.UNLOADED;
    this.references = 0; // Number of systems/sources that require this cell active
    this.lastStateChange = performance.now();
    this.priority = 0; // Calculated dynamically each frame
  }

  addReference() {
    this.references++;
  }

  removeReference() {
    if (this.references > 0) this.references--;
  }

  hasReferences() {
    return this.references > 0;
  }

  setState(newState) {
    this.state = newState;
    this.lastStateChange = performance.now();
  }
}
