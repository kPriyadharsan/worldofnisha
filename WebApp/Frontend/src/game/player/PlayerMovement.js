import { getTerrainHeight } from '../../components/world/TerrainUtils.js';
import { clampToPlayableBounds } from '../../core/map/WorldCoordinateConfig.js';

export const FOOT_GROUND_OFFSET = 0.45;
export const MOUNTED_GROUND_OFFSET = 1.15;

export class PlayerMovement {
  resolveGroundY(x, z, isMounted = false) {
    const terrainY = getTerrainHeight(x, z);
    return terrainY + (isMounted ? MOUNTED_GROUND_OFFSET : FOOT_GROUND_OFFSET);
  }

  calculateNextPosition(currentPos, dirX, dirZ, speed, deltaTime, placedObjects, isMounted, runtime) {
    // Recover deterministically if player starts outside playable bounds (no permanent trap)
    const safeCurrent = clampToPlayableBounds(currentPos);
    const candidate = clampToPlayableBounds({
      x: safeCurrent.x + dirX * speed * deltaTime,
      z: safeCurrent.z + dirZ * speed * deltaTime,
    });

    const nextX = candidate.x;
    const nextZ = candidate.z;

    let finalX = safeCurrent.x;
    let finalZ = safeCurrent.z;
    const playerRadius = isMounted ? 0.6 : 0.3; // Give horse a wider bounding box

    if (runtime && runtime.physicsSystem) {
      // Direct collision port via Physics System
      if (!runtime.physicsSystem.checkCollision(nextX, nextZ, playerRadius)) {
        finalX = nextX;
        finalZ = nextZ;
      } else {
        // Slide along walls
        if (!runtime.physicsSystem.checkCollision(nextX, safeCurrent.z, playerRadius)) {
          finalX = nextX;
        } else if (!runtime.physicsSystem.checkCollision(safeCurrent.x, nextZ, playerRadius)) {
          finalZ = nextZ;
        }
      }
    } else {
      finalX = nextX;
      finalZ = nextZ;
    }

    const finalY = this.resolveGroundY(finalX, finalZ, isMounted);

    return {
      position: { x: finalX, y: finalY, z: finalZ }
    };
  }
}
