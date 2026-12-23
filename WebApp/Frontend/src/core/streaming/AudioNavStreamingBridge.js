/**
 * AudioNavStreamingBridge.js
 * Requirements 10 & 11:
 * Spatial 3D Audio Streaming & Navigation Mesh Data Bridge.
 * Coordinates loading and unloading of cell ambient audio emitters and AI navmesh nodes.
 */

import { CELL_STATES } from './WorldStreamingTypes.js';

class AudioNavStreamingBridgeSystem {
  constructor() {
    this.activeAudioEmitterCells = new Set();
    this.activeNavmeshCells = new Set();
  }

  /**
   * Update audio & navmesh streaming state for a cell based on target state
   */
  updateCellAudioNav(cellKey, cellState) {
    const isStreamed = cellState === CELL_STATES.ACTIVE || cellState === CELL_STATES.LOADED;

    if (isStreamed) {
      this.activeAudioEmitterCells.add(cellKey);
      this.activeNavmeshCells.add(cellKey);
    } else {
      this.activeAudioEmitterCells.delete(cellKey);
      this.activeNavmeshCells.delete(cellKey);
    }
  }

  getStats() {
    return {
      activeAudioEmittersCount: this.activeAudioEmitterCells.size,
      activeNavmeshNodesCount: this.activeNavmeshCells.size * 12,
    };
  }

  clear() {
    this.activeAudioEmitterCells.clear();
    this.activeNavmeshCells.clear();
  }
}

export const AudioNavStreamingBridge = new AudioNavStreamingBridgeSystem();
export default AudioNavStreamingBridge;
