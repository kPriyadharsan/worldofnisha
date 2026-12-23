import { navigationManager } from '../../core/map/NavigationManager';

// Centralized Environmental Wind System for Tsushima Region
export const GLOBAL_WIND = {
  directionX: 0.8,
  directionZ: 0.6,
  baseStrength: 0.15,
  gustFrequency: 1.2,
};

export function calculateWindOffset(x, z, time) {
  // Read active navigation route waypoint vector for Guiding Wind alignment
  let dirX = GLOBAL_WIND.directionX;
  let dirZ = GLOBAL_WIND.directionZ;

  const playerPos = navigationManager.lastPlayerPos;
  const nextWp = navigationManager.getNextWaypoint(playerPos);
  
  if (nextWp) {
    const dx = nextWp.x - playerPos.x;
    const dz = nextWp.z - playerPos.z;
    const len = Math.sqrt(dx * dx + dz * dz);
    if (len > 2.0) {
      dirX = dx / len;
      dirZ = dz / len;
    }
  }

  // Travelling wave calculation across world coordinates
  const wave = Math.sin(time * 2.0 + x * 0.08 + z * 0.08);
  const gust = Math.sin(time * 0.5 + x * 0.02) * 0.5 + 0.5;
  const leanAmount = (GLOBAL_WIND.baseStrength + wave * 0.1 + gust * 0.15);

  return {
    offsetX: dirX * leanAmount,
    offsetZ: dirZ * leanAmount,
    angle: (wave * 0.15 + gust * 0.1)
  };
}
