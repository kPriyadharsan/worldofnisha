import CentralizedWorldStreamingManager from '../../core/streaming/CentralizedWorldStreamingManager';
import PredictiveTracker from '../../core/streaming/PredictiveTracker';
import { WorldMapManager } from '../../core/map/WorldMapManager';

export class PlayerLegacyObserverSystem {
  constructor() {
    this.name = 'PlayerLegacyObserverSystem';
    this.priority = 0; // Runs last
    this.lastSaveTime = performance.now();
    this.lastPos = null;
  }

  async init(runtime) {
    this.runtime = runtime;
  }

  update(deltaTime, runtime) {
    const position = runtime.gameState.get('player.position');
    const rotationY = runtime.gameState.get('player.rotationY');
    const isMounted = runtime.gameState.get('player.isMounted');

    if (!position) return;

    // Only push if changed to avoid unnecessary overhead
    if (
      this.lastPos &&
      this.lastPos.x === position.x &&
      this.lastPos.y === position.y &&
      this.lastPos.z === position.z &&
      this.lastPos.rotationY === rotationY &&
      this.lastPos.isMounted === isMounted
    ) {
      return;
    }

    this.lastPos = { x: position.x, y: position.y, z: position.z, rotationY, isMounted };

    const posObj = { x: position.x, y: position.y, z: position.z };
    const transportType = isMounted ? 'horse' : null;

    // Push down to legacy singletons
    CentralizedWorldStreamingManager.setPlayerPosition(posObj.x, posObj.y, posObj.z, isMounted, transportType);
    PredictiveTracker.update(posObj, isMounted, transportType);
    WorldMapManager.updatePlayer(posObj.x, posObj.z, rotationY);

    // Throttled Persistence
    const now = performance.now();
    if (now - this.lastSaveTime > 1000) {
      this.lastSaveTime = now;
      try {
        localStorage.setItem('rdr_last_player_transform', JSON.stringify({
          x: position.x,
          y: position.y,
          z: position.z,
          rotation: rotationY,
          timestamp: Date.now()
        }));
      } catch (e) {}
    }
  }

  async destroy() {
  }
}

export default PlayerLegacyObserverSystem;
