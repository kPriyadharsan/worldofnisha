import { getTerrainHeight } from '../../components/world/TerrainUtils.js';

export class PlayerMovement {
  calculateNextPosition(currentPos, dirX, dirZ, speed, deltaTime, placedObjects, isMounted, runtime) {
    const nextX = currentPos.x + dirX * speed * deltaTime;
    const nextZ = currentPos.z + dirZ * speed * deltaTime;

    const canMove = Math.abs(nextX) <= 600 && Math.abs(nextZ) <= 600;

    let finalX = currentPos.x;
    let finalZ = currentPos.z;
    const playerRadius = isMounted ? 0.6 : 0.3; // Give horse a wider bounding box

    if (canMove && runtime && runtime.physicsSystem) {
      // Direct collision port via Physics System
      if (!runtime.physicsSystem.checkCollision(nextX, nextZ, playerRadius)) {
        finalX = nextX;
        finalZ = nextZ;
      } else {
        // Slide along walls
        if (!runtime.physicsSystem.checkCollision(nextX, currentPos.z, playerRadius)) {
          finalX = nextX;
        } else if (!runtime.physicsSystem.checkCollision(currentPos.x, nextZ, playerRadius)) {
          finalZ = nextZ;
        }
      }
    } else if (canMove) {
      finalX = nextX;
      finalZ = nextZ;
    }

    const terrainY = getTerrainHeight(finalX, finalZ);
    const finalY = terrainY + (isMounted ? 1.15 : 0.45);

    return {
      position: { x: finalX, y: finalY, z: finalZ }
    };
  }
}
