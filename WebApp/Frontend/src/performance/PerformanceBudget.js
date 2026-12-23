/**
 * PerformanceBudget.js
 * Centralized budgets and thresholds for gameplay, rendering, streaming, and network metrics.
 */

export const PERFORMANCE_BUDGETS = {
  // FRAME
  TARGET_FPS: 60,
  MAX_FRAME_TIME_MS: 16.67,
  MAX_SIMULATION_TIME_MS: 5.0,
  MAX_RENDERING_TIME_MS: 10.0,
  MAX_STREAMING_TIME_MS: 2.0,
  MAX_UI_TIME_MS: 3.0,

  // RENDER
  MAX_DRAW_CALLS: 250,
  MAX_TRIANGLES: 1000000,
  MAX_GEOMETRIES: 500,
  MAX_TEXTURES: 300,
  MAX_ACTIVE_MESHES: 1000,
  MAX_INSTANCED_MESHES: 500,

  // STREAMING
  MAX_ACTIVE_CELLS: 16,
  MAX_QUEUED_CELLS: 5,
  MAX_LOADING_CELLS: 5,
  MAX_LOADED_CELLS: 50,
  MAX_UNLOAD_QUEUE: 10,
  MAX_CACHE_SIZE_MB: 200,
  MAX_LOAD_DURATION_MS: 100,

  // NETWORK
  MAX_RTT_MS: 150,
  MAX_INCOMING_MSG_PER_SEC: 100,
  MAX_OUTGOING_MSG_PER_SEC: 50,
  MAX_CORRECTION_COUNT_PER_SEC: 5,

  // GAMEPLAY
  MAX_NPC_COUNT: 200,
  MAX_INTERACTION_QUERIES_PER_SEC: 10,
};

export class PerformanceBudgetManager {
  constructor() {
    this.budgets = { ...PERFORMANCE_BUDGETS };
  }

  get(key) {
    return this.budgets[key];
  }

  set(key, value) {
    this.budgets[key] = value;
  }

  getAll() {
    return this.budgets;
  }

  reset() {
    this.budgets = { ...PERFORMANCE_BUDGETS };
  }
}

export const PerformanceBudget = new PerformanceBudgetManager();
export default PerformanceBudget;
