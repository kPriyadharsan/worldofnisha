import { getTerrainHeight, getBridgeElevation } from '../../components/world/TerrainUtils';
import { WORLD_COORDINATES } from '../map/WorldCoordinateConfig.js';

// Import the legacy singletons for bridge compatibility during migration
import CentralizedWorldStreamingManager from '../../core/streaming/CentralizedWorldStreamingManager';
import PredictiveTracker from '../../core/streaming/PredictiveTracker';
import { WorldMapManager } from '../../core/map/WorldMapManager';
import { checkAllObstacles } from '../../components/player/PlayerAvatar';

class PlayerSystem {
  constructor() {
    this.name = 'PlayerSystem';
    this.priority = 100; // High priority so physics runs early
    
    // Abstracted keyboard intents
    this.intents = {
      forward: false,
      backward: false,
      left: false,
      right: false,
      sprint: false,
      toggleMount: false,
      cameraForward: { x: 0, z: 1 },
      cameraRight: { x: 1, z: 0 }
    };
    
    // Internal state
    this.position = { ...WORLD_COORDINATES.VALENTINE.SPAWN };
    this.rotationY = 0;
    this.isMounted = false;
    
    // Hardcoded logic ported from PlayerAvatar for now, pending Phase 2 decoupling
    this.placedObjects = [];
  }

  async init(runtime) {
    this.runtime = runtime;
    
    // Load last position
    try {
      const lastSave = localStorage.getItem('rdr_last_player_transform');
      if (lastSave) {
        const parsed = JSON.parse(lastSave);
        this.position = { x: parsed.x, y: parsed.y, z: parsed.z };
        this.rotationY = parsed.rotation || 0;
      }
    } catch (e) {
      console.warn('Could not load saved position', e);
    }
    
    // Initialize GameState
    this.runtime.gameState.set('player.position', this.position);
    this.runtime.gameState.set('player.rotationY', this.rotationY);
    this.runtime.gameState.set('player.isMounted', this.isMounted);
    this.runtime.gameState.set('player.intents', this.intents);
    this.runtime.gameState.set('editor.placedObjects', this.placedObjects);
    
    // Listen for inputs pushed from the adapter/React
    this.runtime.eventBus.on('input:intent', (intentData) => {
      Object.assign(this.intents, intentData);
    });

    this.runtime.eventBus.on('editor:placedObjects', (objects) => {
       this.placedObjects = objects;
       this.runtime.gameState.set('editor.placedObjects', this.placedObjects);
    });
    
    this.runtime.eventBus.on('player:mount_toggle', () => {
      this.isMounted = !this.isMounted;
      this.runtime.gameState.set('player.isMounted', this.isMounted);
    });

    this.lastSaveTime = performance.now();
  }

  update(deltaTime, runtime) {
    // 1. Process movement intents
    const isSprinting = this.intents.sprint;
    const speed = this.isMounted ? (isSprinting ? 12.0 : 7.5) : (isSprinting ? 8.5 : 6.0);
    
    let moveX = 0;
    let moveZ = 0;
    
    if (this.intents.forward) { moveX += this.intents.cameraForward.x; moveZ += this.intents.cameraForward.z; }
    if (this.intents.backward) { moveX -= this.intents.cameraForward.x; moveZ -= this.intents.cameraForward.z; }
    if (this.intents.left) { moveX -= this.intents.cameraRight.x; moveZ -= this.intents.cameraRight.z; }
    if (this.intents.right) { moveX += this.intents.cameraRight.x; moveZ += this.intents.cameraRight.z; }

    const moveLength = Math.hypot(moveX, moveZ);
    if (moveLength > 0) {
      moveX /= moveLength;
      moveZ /= moveLength;
      
      const nextX = this.position.x + moveX * speed * deltaTime;
      const nextZ = this.position.z + moveZ * speed * deltaTime;
      
      const canMove = Math.abs(nextX) <= 600 && Math.abs(nextZ) <= 600;

      if (canMove) {
        let finalX = this.position.x;
        let finalZ = this.position.z;
        
        if (!checkAllObstacles(nextX, nextZ, this.placedObjects)) {
          finalX = nextX;
          finalZ = nextZ;
        } else {
          // Slide along walls
          if (!checkAllObstacles(nextX, this.position.z, this.placedObjects)) {
            finalX = nextX;
          } else if (!checkAllObstacles(this.position.x, nextZ, this.placedObjects)) {
            finalZ = nextZ;
          }
        }
        
        this.position.x = finalX;
        this.position.z = finalZ;
        this.position.y = getTerrainHeight(finalX, finalZ) + (this.isMounted ? 1.15 : 0.45);
      }

      // Smooth rotation
      const targetRotation = Math.atan2(moveX, moveZ);
      let diff = targetRotation - this.rotationY;
      diff = Math.atan2(Math.sin(diff), Math.cos(diff));
      this.rotationY += diff * 10 * deltaTime;
      
      // Write to GameState
      runtime.gameState.set('player.position', { ...this.position });
      runtime.gameState.set('player.rotationY', this.rotationY);
    }
    
    // 2. Compatibility Bridge to Legacy Singletons
    const posObj = { x: this.position.x, y: this.position.y, z: this.position.z };
    CentralizedWorldStreamingManager.setPlayerPosition(posObj.x, posObj.y, posObj.z, this.isMounted, this.isMounted ? 'horse' : null);
    PredictiveTracker.update(posObj, this.isMounted, this.isMounted ? 'horse' : null);
    WorldMapManager.updatePlayer(posObj.x, posObj.z, this.rotationY);

    // 3. Decoupled Persistence
    const now = performance.now();
    if (now - this.lastSaveTime > 1000) { // Save every 1s instead of 400ms
      this.lastSaveTime = now;
      // Ideally move this to a SaveManager service, but keeping it simple for Phase 1
      try {
        localStorage.setItem('rdr_last_player_transform', JSON.stringify({
          x: this.position.x,
          y: this.position.y,
          z: this.position.z,
          rotation: this.rotationY,
          timestamp: Date.now()
        }));
      } catch (e) {}
    }
  }

  async destroy(runtime) {
    // cleanup if necessary
  }
}

export default PlayerSystem;
