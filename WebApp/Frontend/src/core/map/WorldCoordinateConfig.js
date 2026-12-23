/**
 * WorldCoordinateConfig.js
 * Authoritative, single source of truth for all regional world coordinates.
 *
 * Coordinate Convention (Three.js right-handed, Y-up):
 * - Units: 1.0 unit = 1 meter
 * - X: Horizontal East (+X) / West (-X)
 * - Y: Vertical elevation Up (+Y) / Down (-Y)
 * - Z: Horizontal South (+Z) / North (-Z)
 *
 * Distinction between anchors and local offsets:
 * - CENTER / BOUNDS / RADIUS / SPAWN define a region's world-space anchor and envelope.
 * - Individual buildings, props, roads, and child <group>s keep intentional local
 *   offsets relative to their parent group or region anchor. Use the conversion
 *   helpers below whenever converting between parent/region-local and world space.
 *
 * Notes on intentional sub-anchors kept separate from region CENTER:
 * - Rhodes bridge approach / terrain pad center is (-110, -85), intentionally 25m south
 *   of the commercial town center (-110, -60) to keep the highway bridge approach clear.
 * - Central Village (Buildings.jsx / Props.jsx) is always mounted around world (0, 0)
 *   spanning roughly X[-39, 8.5], Z[-42, 9.8] and is not one of the 7 streamed regions.
 */

function deepFreeze(obj) {
  if (obj && typeof obj === 'object' && !Object.isFrozen(obj)) {
    Object.values(obj).forEach(deepFreeze);
    Object.freeze(obj);
  }
  return obj;
}

export const WORLD_COORDINATE_CONVENTION = deepFreeze({
  handedness: 'right-handed',
  upAxis: 'Y',
  horizontalAxes: ['X', 'Z'],
  units: 'meters',
});

// Single source of truth for the rendered global terrain mesh (VillageTerrain.jsx & TerrainUtils.js).
export const TERRAIN_CONFIG = deepFreeze({
  SIZE: 1800,
  SEGMENTS: 450,
  CELL_SIZE: 1800 / 450, // 4m vertex spacing (Nyquist wavelength = 8m)
  HALF_SIZE: 900,
  CENTER: { x: 0, z: 0 },
});

// Footprint of the always-mounted Central Village (Buildings.jsx / Props.jsx).
export const CENTRAL_VILLAGE_BOUNDS = deepFreeze({
  minX: -45,
  maxX: 15,
  minZ: -45,
  maxZ: 15,
});

export const PLAYABLE_MARGIN_METERS = 50;

export const ACTIVE_STREAMED_REGION_KEYS = deepFreeze([
  'VALENTINE',
  'RHODES',
  'SAINT_DENIS',
  'CUMBERLAND_FALLS',
  'TSUSHIMA',
  'JAPANESE_SUBURBS',
  'FREEFIRE_OUTPOST',
]);

export const WORLD_COORDINATES = deepFreeze({
  VALENTINE: {
    CENTER: { x: -500, z: 350 },
    SPAWN: { x: -500, y: 0.61, z: 350 },
    BOUNDS: { minX: -800, maxX: -200, minZ: 100, maxZ: 600 },
    RADIUS: 350,
  },
  RHODES: {
    // Town main street center; bridge approach & terrain pad remain intentionally at (-110, -85).
    CENTER: { x: -110, z: -60 },
    // Expanded minZ to -155 so Scarlett Red Barn (-110, -135) sits inside region bounds.
    BOUNDS: { minX: -200, maxX: -40, minZ: -155, maxZ: -20 },
    RADIUS: 200,
  },
  SAINT_DENIS: {
    CENTER: { x: 50, z: 350 },
    BOUNDS: { minX: -150, maxX: 250, minZ: 200, maxZ: 600 },
    RADIUS: 320,
  },
  CUMBERLAND_FALLS: {
    // Reconciled to actual rendered CumberlandFallsLayout X[-165, -85], Z[5, 33] & TerrainUtils dFalls.
    CENTER: { x: -115, z: 20 },
    BOUNDS: { minX: -180, maxX: -55, minZ: -15, maxZ: 60 },
    RADIUS: 200,
  },
  TSUSHIMA: {
    // Reconciled to actual TsushimaRegion (regionX=350, regionZ=100) & TerrainUtils dTsu.
    CENTER: { x: 350, z: 100 },
    BOUNDS: { minX: 200, maxX: 650, minZ: -20, maxZ: 220 },
    RADIUS: 300,
  },
  JAPANESE_SUBURBS: {
    // Reconciled to TerrainUtils dSub (105, 95) & rendered Nerima street loop X[42..145], Z[65..135].
    CENTER: { x: 105, z: 95 },
    BOUNDS: { minX: 30, maxX: 170, minZ: 55, maxZ: 155 },
    RADIUS: 200,
  },
  FREEFIRE_OUTPOST: {
    // Reconciled to actual rendered FreeFireLayout X[29..126], Z[-53..122] (Factory/Hangar/Shipyard/Observatory).
    // Note: Shipyard (50, 110) borders JAPANESE_SUBURBS; RegionRegistry/RegionAwareness resolve nearest anchor.
    CENTER: { x: 75, z: 35 },
    BOUNDS: { minX: 20, maxX: 140, minZ: -65, maxZ: 130 },
    RADIUS: 110,
  },
  NEW_HANOVER: {
    CENTER: { x: 0, z: 0 },
    BOUNDS: { minX: -2000, maxX: 2000, minZ: -2000, maxZ: 2000 },
    RADIUS: 2000,
  },
});

function computePlayableBounds() {
  let minX = CENTRAL_VILLAGE_BOUNDS.minX;
  let maxX = CENTRAL_VILLAGE_BOUNDS.maxX;
  let minZ = CENTRAL_VILLAGE_BOUNDS.minZ;
  let maxZ = CENTRAL_VILLAGE_BOUNDS.maxZ;

  for (const key of ACTIVE_STREAMED_REGION_KEYS) {
    const { BOUNDS } = WORLD_COORDINATES[key];
    if (BOUNDS.minX < minX) minX = BOUNDS.minX;
    if (BOUNDS.maxX > maxX) maxX = BOUNDS.maxX;
    if (BOUNDS.minZ < minZ) minZ = BOUNDS.minZ;
    if (BOUNDS.maxZ > maxZ) maxZ = BOUNDS.maxZ;
  }

  return deepFreeze({
    minX: Math.max(-TERRAIN_CONFIG.HALF_SIZE, minX - PLAYABLE_MARGIN_METERS),
    maxX: Math.min(TERRAIN_CONFIG.HALF_SIZE, maxX + PLAYABLE_MARGIN_METERS),
    minZ: Math.max(-TERRAIN_CONFIG.HALF_SIZE, minZ - PLAYABLE_MARGIN_METERS),
    maxZ: Math.min(TERRAIN_CONFIG.HALF_SIZE, maxZ + PLAYABLE_MARGIN_METERS),
  });
}

// Derived from all 7 active streamed regions + Central Village + 50m playable margin.
// Verified contained inside TERRAIN_CONFIG ([-900, 900]): X[-850, 700], Z[-205, 650].
export const PLAYABLE_BOUNDS = computePlayableBounds();

/**
 * Safely clamps an arbitrary (x, z) coordinate into PLAYABLE_BOUNDS.
 * Non-finite inputs (NaN, Infinity, non-numeric) recover deterministically to VALENTINE.SPAWN.
 */
export function clampToPlayableBounds(pos) {
  const spawn = WORLD_COORDINATES.VALENTINE.SPAWN;
  const rawX = pos?.x;
  const rawZ = pos?.z;
  const x = Number.isFinite(rawX) ? rawX : spawn.x;
  const z = Number.isFinite(rawZ) ? rawZ : spawn.z;

  return {
    x: Math.max(PLAYABLE_BOUNDS.minX, Math.min(PLAYABLE_BOUNDS.maxX, x)),
    z: Math.max(PLAYABLE_BOUNDS.minZ, Math.min(PLAYABLE_BOUNDS.maxZ, z)),
  };
}

/**
 * Retrieves an authoritative region coordinate config by key (e.g. 'TSUSHIMA').
 * Throws explicitly on unknown keys to catch typos early.
 */
export function getRegionConfig(regionKey) {
  const config = WORLD_COORDINATES[regionKey];
  if (!config) {
    throw new Error(`WorldCoordinateConfig: Unknown region key "${regionKey}"`);
  }
  return config;
}

/**
 * Converts a position in a parent group's local space to world space,
 * applying optional right-handed Three.js rotation around the Y axis.
 */
export function groupLocalToWorld(localPos, groupOffset = { x: 0, y: 0, z: 0 }, rotationY = 0) {
  const lx = localPos.x ?? 0;
  const ly = localPos.y ?? 0;
  const lz = localPos.z ?? 0;
  const ox = groupOffset.x ?? 0;
  const oy = groupOffset.y ?? 0;
  const oz = groupOffset.z ?? 0;

  if (!rotationY) {
    const world = { x: ox + lx, z: oz + lz };
    if (localPos.y !== undefined || groupOffset.y !== undefined) world.y = oy + ly;
    return world;
  }

  const cos = Math.cos(rotationY);
  const sin = Math.sin(rotationY);
  const world = {
    x: ox + lx * cos + lz * sin,
    z: oz - lx * sin + lz * cos,
  };
  if (localPos.y !== undefined || groupOffset.y !== undefined) world.y = oy + ly;
  return world;
}

/**
 * Inverse of groupLocalToWorld: converts a world position into a parent group's local space.
 */
export function worldToGroupLocal(worldPos, groupOffset = { x: 0, y: 0, z: 0 }, rotationY = 0) {
  const dx = (worldPos.x ?? 0) - (groupOffset.x ?? 0);
  const dy = (worldPos.y ?? 0) - (groupOffset.y ?? 0);
  const dz = (worldPos.z ?? 0) - (groupOffset.z ?? 0);

  if (!rotationY) {
    const local = { x: dx, z: dz };
    if (worldPos.y !== undefined || groupOffset.y !== undefined) local.y = dy;
    return local;
  }

  const cos = Math.cos(rotationY);
  const sin = Math.sin(rotationY);
  const local = {
    x: dx * cos - dz * sin,
    z: dx * sin + dz * cos,
  };
  if (worldPos.y !== undefined || groupOffset.y !== undefined) local.y = dy;
  return local;
}

/**
 * Converts a region-local coordinate (optionally nested inside a sub-group offset/rotation)
 * to world coordinates using the authoritative region CENTER.
 */
export function regionLocalToWorld(regionKey, localPos, groupTransform = null) {
  const { CENTER } = getRegionConfig(regionKey);
  const hasY = localPos.y !== undefined || groupTransform?.offset?.y !== undefined;
  const baseOffset = hasY
    ? { x: CENTER.x, y: CENTER.y ?? 0, z: CENTER.z }
    : { x: CENTER.x, z: CENTER.z };

  if (!groupTransform) {
    return groupLocalToWorld(localPos, baseOffset, 0);
  }

  const offset = groupTransform.offset ?? { x: 0, y: 0, z: 0 };
  const rotationY = groupTransform.rotationY ?? 0;
  const posInRegion = groupLocalToWorld(localPos, offset, rotationY);
  return groupLocalToWorld(posInRegion, baseOffset, 0);
}

/**
 * Converts a world coordinate into a region's local space (and optionally into a nested sub-group).
 */
export function worldToRegionLocal(regionKey, worldPos, groupTransform = null) {
  const { CENTER } = getRegionConfig(regionKey);
  const hasY = worldPos.y !== undefined || groupTransform?.offset?.y !== undefined;
  const baseOffset = hasY
    ? { x: CENTER.x, y: CENTER.y ?? 0, z: CENTER.z }
    : { x: CENTER.x, z: CENTER.z };

  const posInRegion = worldToGroupLocal(worldPos, baseOffset, 0);
  if (!groupTransform) return posInRegion;

  const offset = groupTransform.offset ?? { x: 0, y: 0, z: 0 };
  const rotationY = groupTransform.rotationY ?? 0;
  return worldToGroupLocal(posInRegion, offset, rotationY);
}

export default WORLD_COORDINATES;
