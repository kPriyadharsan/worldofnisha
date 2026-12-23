/**
 * StreamingProfiler.js
 * Profiles streaming cell statistics, queue sizes, cache metrics, and load times.
 */

import { CentralizedWorldStreamingManager } from '../core/streaming/CentralizedWorldStreamingManager.js';

export class StreamingProfilerClass {
  getMetrics() {
    const manager = CentralizedWorldStreamingManager;
    if (!manager) {
      return {
        activeCells: 0,
        queuedCells: 0,
        loadingCells: 0,
        loadedCells: 0,
        unloadQueue: 0,
        cacheSizeMb: 0,
        loadDurationMs: 0
      };
    }

    const metrics = manager.metrics || {};
    const queuedCells = manager.asyncLoadQueue ? manager.asyncLoadQueue.length : 0;
    const unloadQueue = manager.asyncUnloadQueue ? manager.asyncUnloadQueue.length : 0;

    return {
      activeCells: metrics.activeCellCount || 0,
      queuedCells: queuedCells,
      loadingCells: metrics.loadingCellCount || 0,
      loadedCells: metrics.loadedCellCount || 0,
      unloadQueue: unloadQueue,
      cacheSizeMb: metrics.estimatedMemoryMb || 0,
      loadDurationMs: metrics.lastProcessDurationMs || 0
    };
  }
}

export const StreamingProfiler = new StreamingProfilerClass();
export default StreamingProfiler;
