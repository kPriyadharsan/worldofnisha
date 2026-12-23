import { CELL_STATES, StreamingCell } from './StreamingCell.js';

export class StreamingStateMachine {
  constructor(cellsMap, budget) {
    this.cells = cellsMap;
    this.budget = budget;
    this.metrics = {
      requested: 0, loading: 0, loaded: 0, 
      active: 0, cancelled: 0, failed: 0
    };
  }

  processQueue(queue) {
    for (const job of queue) {
      if (!this.budget.hasTimeLeft()) break; // Time budget exceeded!
      
      let cell = this.cells.get(job.cellId);
      if (!cell && job.action === 'LOAD') {
        cell = new StreamingCell(job.cellId);
        this.cells.set(job.cellId, cell);
      }

      if (!cell) continue;

      if (job.action === 'LOAD') {
        this.advanceLoadState(cell);
      } else if (job.action === 'UNLOAD') {
        this.advanceUnloadState(cell);
      }
    }
  }

  advanceLoadState(cell) {
    switch (cell.state) {
      case CELL_STATES.UNLOADED:
      case CELL_STATES.UNLOADING:
        cell.setState(CELL_STATES.PRELOADING);
        this.metrics.requested++;
        break;
      case CELL_STATES.PRELOADING:
        // Mock async start
        cell.setState(CELL_STATES.LOADING);
        this.metrics.loading++;
        break;
      case CELL_STATES.LOADING:
        // Mock async finish
        cell.setState(CELL_STATES.LOADED);
        this.metrics.loaded++;
        break;
      case CELL_STATES.LOADED:
        // Add to scene
        cell.setState(CELL_STATES.ACTIVE);
        this.metrics.active++;
        break;
      case CELL_STATES.ACTIVE:
        // Already fully loaded
        break;
    }
  }

  advanceUnloadState(cell) {
    if (cell.hasReferences()) return; // Cannot unload, still referenced!

    switch (cell.state) {
      case CELL_STATES.PRELOADING:
      case CELL_STATES.LOADING:
        // Cancellation!
        cell.setState(CELL_STATES.UNLOADED);
        this.metrics.cancelled++;
        break;
      case CELL_STATES.ACTIVE:
      case CELL_STATES.LOADED:
        cell.setState(CELL_STATES.DEACTIVATING);
        break;
      case CELL_STATES.DEACTIVATING:
        cell.setState(CELL_STATES.UNLOADING);
        break;
      case CELL_STATES.UNLOADING:
        cell.setState(CELL_STATES.UNLOADED);
        this.cells.delete(cell.cellId);
        break;
    }
  }
}
