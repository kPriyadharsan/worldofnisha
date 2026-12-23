/**
 * WorldCoordinateConfig.js
 * Authoritative, canonical config file for all world coordinates.
 * Eliminates duplicate hardcoded values throughout the codebase.
 */

export const WORLD_COORDINATES = Object.freeze({
  VALENTINE: {
    CENTER: { x: -500, z: 350 },
    SPAWN: { x: -500, y: 0.61, z: 350 },
    BOUNDS: { minX: -800, maxX: -200, minZ: 100, maxZ: 600 },
    RADIUS: 350
  },
  RHODES: {
    CENTER: { x: -110, z: -60 },
    BOUNDS: { minX: -300, maxX: 80, minZ: -100, maxZ: 50 },
    RADIUS: 200
  },
  SAINT_DENIS: {
    CENTER: { x: 50, z: 350 },
    BOUNDS: { minX: -100, maxX: 370, minZ: 200, maxZ: 670 },
    RADIUS: 320
  },
  CUMBERLAND_FALLS: {
    CENTER: { x: -110, z: -150 },
    BOUNDS: { minX: -300, maxX: 0, minZ: -300, maxZ: -105 },
    RADIUS: 200
  },
  TSUSHIMA: {
    CENTER: { x: 350, z: 80 },
    BOUNDS: { minX: 50, maxX: 650, minZ: -220, maxZ: 380 },
    RADIUS: 300
  },
  JAPANESE_SUBURBS: {
    CENTER: { x: 100, z: 95 },
    BOUNDS: { minX: -100, maxX: 300, minZ: -105, maxZ: 295 },
    RADIUS: 200
  },
  FREEFIRE_OUTPOST: {
    CENTER: { x: 0, z: 0 },
    BOUNDS: { minX: -50, maxX: 50, minZ: -50, maxZ: 50 },
    RADIUS: 70
  },
  NEW_HANOVER: {
    CENTER: { x: 0, z: 0 },
    BOUNDS: { minX: -2000, maxX: 2000, minZ: -2000, maxZ: 2000 },
    RADIUS: 2000
  }
});

export default WORLD_COORDINATES;
