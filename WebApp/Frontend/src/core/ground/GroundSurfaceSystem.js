/**
 * GroundSurfaceSystem.js
 * 
 * Global Ground Surface System for world terrain.
 * Architecture:
 * GroundSurfaceSystem
 *     ↓
 * SurfaceProfiles (Base profiles for all 16 supported surface types)
 *     ↓
 * RegionalProfiles (Regional spatial zone resolvers and optional regional overrides)
 * 
 * Updating a base profile (e.g. DIRT) automatically propagates to every region using DIRT.
 */

import { distanceToSegment, getNaturalTerrainHeight } from '../../components/world/TerrainUtils.js';
import { WORLD_COORDINATES } from '../map/WorldCoordinateConfig.js';

export const SURFACE_TYPES = Object.freeze({
  GRASS: 'GRASS',
  SHORT_GRASS: 'SHORT_GRASS',
  DRY_GRASS: 'DRY_GRASS',
  DIRT: 'DIRT',
  COMPACTED_DIRT: 'COMPACTED_DIRT',
  MUD: 'MUD',
  WET_MUD: 'WET_MUD',
  SAND: 'SAND',
  ROCK: 'ROCK',
  STONE: 'STONE',
  PEBBLE: 'PEBBLE',
  FOREST_FLOOR: 'FOREST_FLOOR',
  FARM_SOIL: 'FARM_SOIL',
  ROAD_DUST: 'ROAD_DUST',
  WET_GRASS: 'WET_GRASS',
  SHALLOW_WATER_EDGE: 'SHALLOW_WATER_EDGE',
});

// ---------------------------------------------------------
// 1. BASE SURFACE PROFILES (Centralized defaults)
// ---------------------------------------------------------
export const DEFAULT_SURFACE_PROFILES = {
  [SURFACE_TYPES.GRASS]: {
    surfaceType: SURFACE_TYPES.GRASS,
    movementMultiplier: 1.0,
    footstepType: 'grass_soft',
    footstepVFX: { particle: 'grass_blades', color: '#4ade80', density: 1.0, size: 0.2 },
    footstepAudio: { soundKey: 'step_grass', category: 'grass', volume: 0.8, pitchVar: 0.1 },
    deformationType: 'LIGHT_IMPRINT',
    navigationCost: 1.0,
    weatherResponse: {
      rainSurfaceTransform: SURFACE_TYPES.WET_GRASS,
      rainMovementPenalty: 0.05,
      moistureCap: 1.0,
    },
  },
  [SURFACE_TYPES.SHORT_GRASS]: {
    surfaceType: SURFACE_TYPES.SHORT_GRASS,
    movementMultiplier: 1.05,
    footstepType: 'grass_manicured',
    footstepVFX: { particle: 'clipping_dust', color: '#86efac', density: 0.6, size: 0.15 },
    footstepAudio: { soundKey: 'step_lawn', category: 'grass', volume: 0.75, pitchVar: 0.08 },
    deformationType: 'LIGHT_IMPRINT',
    navigationCost: 0.95,
    weatherResponse: {
      rainSurfaceTransform: SURFACE_TYPES.WET_GRASS,
      rainMovementPenalty: 0.05,
      moistureCap: 0.9,
    },
  },
  [SURFACE_TYPES.DRY_GRASS]: {
    surfaceType: SURFACE_TYPES.DRY_GRASS,
    movementMultiplier: 0.98,
    footstepType: 'grass_dry_crunch',
    footstepVFX: { particle: 'dry_chaff', color: '#eab308', density: 0.8, size: 0.18 },
    footstepAudio: { soundKey: 'step_dry_grass', category: 'straw', volume: 0.85, pitchVar: 0.12 },
    deformationType: 'LIGHT_IMPRINT',
    navigationCost: 1.05,
    weatherResponse: {
      rainSurfaceTransform: SURFACE_TYPES.GRASS,
      rainMovementPenalty: 0.0,
      moistureCap: 0.8,
    },
  },
  [SURFACE_TYPES.DIRT]: {
    surfaceType: SURFACE_TYPES.DIRT,
    movementMultiplier: 0.95,
    footstepType: 'dirt_loose',
    footstepVFX: { particle: 'dirt_puff', color: '#92400e', density: 1.2, size: 0.25 },
    footstepAudio: { soundKey: 'step_dirt', category: 'earth', volume: 0.8, pitchVar: 0.1 },
    deformationType: 'DUST_PUFF',
    navigationCost: 1.1,
    weatherResponse: {
      rainSurfaceTransform: SURFACE_TYPES.MUD,
      rainMovementPenalty: 0.15,
      moistureCap: 1.2,
    },
  },
  [SURFACE_TYPES.COMPACTED_DIRT]: {
    surfaceType: SURFACE_TYPES.COMPACTED_DIRT,
    movementMultiplier: 1.0,
    footstepType: 'dirt_hard',
    footstepVFX: { particle: 'fine_dust', color: '#b45309', density: 0.7, size: 0.15 },
    footstepAudio: { soundKey: 'step_compact_dirt', category: 'earth', volume: 0.82, pitchVar: 0.08 },
    deformationType: 'LIGHT_IMPRINT',
    navigationCost: 1.0,
    weatherResponse: {
      rainSurfaceTransform: SURFACE_TYPES.MUD,
      rainMovementPenalty: 0.1,
      moistureCap: 1.0,
    },
  },
  [SURFACE_TYPES.MUD]: {
    surfaceType: SURFACE_TYPES.MUD,
    movementMultiplier: 0.8,
    footstepType: 'mud_squelch',
    footstepVFX: { particle: 'mud_splat', color: '#451a03', density: 1.8, size: 0.35 },
    footstepAudio: { soundKey: 'step_mud', category: 'squelch', volume: 0.95, pitchVar: 0.15 },
    deformationType: 'DEEP_RUT',
    navigationCost: 1.5,
    weatherResponse: {
      rainSurfaceTransform: SURFACE_TYPES.WET_MUD,
      rainMovementPenalty: 0.1,
      moistureCap: 1.5,
    },
  },
  [SURFACE_TYPES.WET_MUD]: {
    surfaceType: SURFACE_TYPES.WET_MUD,
    movementMultiplier: 0.7,
    footstepType: 'mud_deep_squelch',
    footstepVFX: { particle: 'heavy_mud_splash', color: '#291003', density: 2.2, size: 0.4 },
    footstepAudio: { soundKey: 'step_wet_mud', category: 'squelch', volume: 1.0, pitchVar: 0.18 },
    deformationType: 'MUD_DISPLACEMENT',
    navigationCost: 1.8,
    weatherResponse: {
      rainSurfaceTransform: SURFACE_TYPES.WET_MUD,
      rainMovementPenalty: 0.05,
      moistureCap: 2.0,
    },
  },
  [SURFACE_TYPES.SAND]: {
    surfaceType: SURFACE_TYPES.SAND,
    movementMultiplier: 0.9,
    footstepType: 'sand_soft',
    footstepVFX: { particle: 'sand_dust', color: '#fde047', density: 1.1, size: 0.22 },
    footstepAudio: { soundKey: 'step_sand', category: 'sand', volume: 0.75, pitchVar: 0.1 },
    deformationType: 'LIGHT_IMPRINT',
    navigationCost: 1.25,
    weatherResponse: {
      rainSurfaceTransform: SURFACE_TYPES.SAND,
      rainMovementPenalty: 0.05,
      moistureCap: 0.7,
    },
  },
  [SURFACE_TYPES.ROCK]: {
    surfaceType: SURFACE_TYPES.ROCK,
    movementMultiplier: 0.95,
    footstepType: 'rock_clack',
    footstepVFX: { particle: 'stone_chip', color: '#64748b', density: 0.4, size: 0.1 },
    footstepAudio: { soundKey: 'step_rock', category: 'stone', volume: 0.9, pitchVar: 0.05 },
    deformationType: 'NONE',
    navigationCost: 1.2,
    weatherResponse: {
      rainSurfaceTransform: SURFACE_TYPES.ROCK,
      rainMovementPenalty: 0.08,
      moistureCap: 0.3,
    },
  },
  [SURFACE_TYPES.STONE]: {
    surfaceType: SURFACE_TYPES.STONE,
    movementMultiplier: 1.0,
    footstepType: 'stone_cobble',
    footstepVFX: { particle: 'cobble_dust', color: '#94a3b8', density: 0.3, size: 0.1 },
    footstepAudio: { soundKey: 'step_stone', category: 'stone', volume: 0.88, pitchVar: 0.06 },
    deformationType: 'NONE',
    navigationCost: 1.0,
    weatherResponse: {
      rainSurfaceTransform: SURFACE_TYPES.STONE,
      rainMovementPenalty: 0.05,
      moistureCap: 0.2,
    },
  },
  [SURFACE_TYPES.PEBBLE]: {
    surfaceType: SURFACE_TYPES.PEBBLE,
    movementMultiplier: 0.92,
    footstepType: 'gravel_crunch',
    footstepVFX: { particle: 'pebble_scatter', color: '#78716c', density: 1.3, size: 0.18 },
    footstepAudio: { soundKey: 'step_pebble', category: 'gravel', volume: 0.85, pitchVar: 0.14 },
    deformationType: 'LIGHT_IMPRINT',
    navigationCost: 1.15,
    weatherResponse: {
      rainSurfaceTransform: SURFACE_TYPES.PEBBLE,
      rainMovementPenalty: 0.05,
      moistureCap: 0.5,
    },
  },
  [SURFACE_TYPES.FOREST_FLOOR]: {
    surfaceType: SURFACE_TYPES.FOREST_FLOOR,
    movementMultiplier: 0.97,
    footstepType: 'leaf_rustle',
    footstepVFX: { particle: 'leaf_fragments', color: '#713f12', density: 1.4, size: 0.28 },
    footstepAudio: { soundKey: 'step_forest', category: 'foliage', volume: 0.82, pitchVar: 0.12 },
    deformationType: 'LIGHT_IMPRINT',
    navigationCost: 1.1,
    weatherResponse: {
      rainSurfaceTransform: SURFACE_TYPES.FOREST_FLOOR,
      rainMovementPenalty: 0.05,
      moistureCap: 1.3,
    },
  },
  [SURFACE_TYPES.FARM_SOIL]: {
    surfaceType: SURFACE_TYPES.FARM_SOIL,
    movementMultiplier: 0.88,
    footstepType: 'tilled_earth',
    footstepVFX: { particle: 'loam_puff', color: '#7c2d12', density: 1.5, size: 0.3 },
    footstepAudio: { soundKey: 'step_farm', category: 'earth', volume: 0.85, pitchVar: 0.1 },
    deformationType: 'DEEP_RUT',
    navigationCost: 1.35,
    weatherResponse: {
      rainSurfaceTransform: SURFACE_TYPES.MUD,
      rainMovementPenalty: 0.15,
      moistureCap: 1.6,
    },
  },
  [SURFACE_TYPES.ROAD_DUST]: {
    surfaceType: SURFACE_TYPES.ROAD_DUST,
    movementMultiplier: 0.98,
    footstepType: 'trail_dust',
    footstepVFX: { particle: 'dust_billow', color: '#d97706', density: 1.6, size: 0.35 },
    footstepAudio: { soundKey: 'step_trail', category: 'dust', volume: 0.78, pitchVar: 0.12 },
    deformationType: 'DUST_PUFF',
    navigationCost: 1.05,
    weatherResponse: {
      rainSurfaceTransform: SURFACE_TYPES.MUD,
      rainMovementPenalty: 0.12,
      moistureCap: 1.1,
    },
  },
  [SURFACE_TYPES.WET_GRASS]: {
    surfaceType: SURFACE_TYPES.WET_GRASS,
    movementMultiplier: 0.92,
    footstepType: 'grass_wet_squish',
    footstepVFX: { particle: 'water_droplets', color: '#38bdf8', density: 1.5, size: 0.2 },
    footstepAudio: { soundKey: 'step_wet_grass', category: 'grass', volume: 0.85, pitchVar: 0.1 },
    deformationType: 'LIGHT_IMPRINT',
    navigationCost: 1.1,
    weatherResponse: {
      rainSurfaceTransform: SURFACE_TYPES.WET_GRASS,
      rainMovementPenalty: 0.0,
      moistureCap: 1.0,
    },
  },
  [SURFACE_TYPES.SHALLOW_WATER_EDGE]: {
    surfaceType: SURFACE_TYPES.SHALLOW_WATER_EDGE,
    movementMultiplier: 0.75,
    footstepType: 'water_splash',
    footstepVFX: { particle: 'water_ripple', color: '#7dd3fc', density: 2.5, size: 0.4 },
    footstepAudio: { soundKey: 'step_shallow_water', category: 'water', volume: 1.0, pitchVar: 0.15 },
    deformationType: 'WATER_RIPPLE',
    navigationCost: 1.7,
    weatherResponse: {
      rainSurfaceTransform: SURFACE_TYPES.SHALLOW_WATER_EDGE,
      rainMovementPenalty: 0.0,
      moistureCap: 2.0,
    },
  },
};

// ---------------------------------------------------------
// 2. GROUND SURFACE SYSTEM CLASS
// ---------------------------------------------------------
export class GroundSurfaceSystemClass {
  constructor() {
    // Clone baseline profiles so dynamic runtime updates don't mutate frozen source
    this.profiles = {};
    Object.keys(DEFAULT_SURFACE_PROFILES).forEach((type) => {
      this.profiles[type] = JSON.parse(JSON.stringify(DEFAULT_SURFACE_PROFILES[type]));
    });

    // Custom regional overrides registry
    this.regionalOverrides = new Map();

    // Register dedicated Valentine Hero Region ground profile (covers town + northern ridge outpost)
    this.registerRegionalProfile('VALENTINE', {
      bounds: { minX: -660, maxX: -340, minZ: 220, maxZ: 500 },
      surfaceType: (x, z, y) => getValentineSurfaceType(x, z, y),
    });
  }

  /**
   * Resets all profiles to baseline defaults.
   */
  resetProfiles() {
    Object.keys(DEFAULT_SURFACE_PROFILES).forEach((type) => {
      this.profiles[type] = JSON.parse(JSON.stringify(DEFAULT_SURFACE_PROFILES[type]));
    });
  }

  /**
   * Dynamically updates a base surface profile (e.g. DIRT).
   * EVERY region using this surface type will automatically reflect the update!
   * 
   * @param {string} surfaceType - Target surface type (e.g. 'DIRT')
   * @param {Object} partialProfile - Properties to override (e.g. { movementMultiplier: 0.9 })
   */
  updateSurfaceProfile(surfaceType, partialProfile) {
    if (!this.profiles[surfaceType]) {
      console.warn(`[GroundSurfaceSystem] Unknown surface type: ${surfaceType}`);
      return;
    }
    this.profiles[surfaceType] = {
      ...this.profiles[surfaceType],
      ...partialProfile,
      // Ensure key object fields merge properly if passed
      footstepVFX: { ...this.profiles[surfaceType].footstepVFX, ...(partialProfile.footstepVFX || {}) },
      footstepAudio: { ...this.profiles[surfaceType].footstepAudio, ...(partialProfile.footstepAudio || {}) },
      weatherResponse: { ...this.profiles[surfaceType].weatherResponse, ...(partialProfile.weatherResponse || {}) },
    };
  }

  /**
   * Register a custom regional profile override zone.
   * @param {string} regionId 
   * @param {Object} regionConfig 
   */
  registerRegionalProfile(regionId, regionConfig) {
    this.regionalOverrides.set(regionId, regionConfig);
  }

  /**
   * Removes a registered regional profile override zone.
   * @param {string} regionId 
   */
  unregisterRegionalProfile(regionId) {
    this.regionalOverrides.delete(regionId);
  }

  /**
   * Resolves the surface type for given world coordinates (x, z, y).
   * 
   * @param {number} x - World X coordinate
   * @param {number} z - World Z coordinate
   * @param {number|null} y - Optional Y elevation
   * @returns {string} One of the 16 SURFACE_TYPES
   */
  resolveSurfaceTypeAt(x, z, y = null) {
    // 0. Check solid bridges (Stone / Timber Deck) first
    const isBridge = [
      distanceToSegment(x, z, -110, -85, 50, 200), // SD Highway Bridge
      distanceToSegment(x, z, -12.8, -12.8, -33, -33), // Village Bridge
      distanceToSegment(x, z, 350, 100, 375, 125), // Tsushima River Bridge
      distanceToSegment(x, z, -129, 19, -124, 19), // Cumberland Log Bridge
      distanceToSegment(x, z, 90, 67.5, 90, 72.5), // Nerima Bridge 1
      distanceToSegment(x, z, 125, 67.5, 125, 72.5), // Nerima Bridge 2
    ].some((d) => d < 2.5);

    if (isBridge) {
      return SURFACE_TYPES.STONE;
    }

    // 1. Check custom registered regional overrides next
    for (const [id, config] of this.regionalOverrides.entries()) {
      if (config.bounds) {
        const { minX, maxX, minZ, maxZ } = config.bounds;
        if (x >= minX && x <= maxX && z >= minZ && z <= maxZ) {
          if (typeof config.surfaceType === 'function') {
            return config.surfaceType(x, z, y);
          }
          if (config.surfaceType) {
            return config.surfaceType;
          }
        }
      }
    }

    // 2. Lake Omi & Shallow Water / Beach (Tsushima Region: X ~ 230 to 480, Z ~ -20 to 220)
    const dLakeOmi = Math.sqrt((x - 380) ** 2 + (z - 140) ** 2);
    if (dLakeOmi < 45) {
      if (dLakeOmi < 30) {
        return SURFACE_TYPES.SHALLOW_WATER_EDGE;
      }
      return SURFACE_TYPES.SAND;
    }

    // Cumberland Falls River & Ledge (X ~ -160 to -70, Z ~ -40 to 40)
    const dUpperRiver = distanceToSegment(x, z, -60, 18, -115, 20);
    const dLowerRiver = distanceToSegment(x, z, -126, 18, -160, 5);
    if (dUpperRiver < 6.0 || dLowerRiver < 8.0) {
      return SURFACE_TYPES.SHALLOW_WATER_EDGE;
    }

    // 3. Saint Denis City (X ~ -100 to 200, Z ~ 170 to 550)
    if (x >= -100 && x <= 200 && z >= 170 && z <= 550) {
      // Docks area
      if (z > 480) {
        return SURFACE_TYPES.SHALLOW_WATER_EDGE;
      }
      // Industrial / Slums dirt area vs main city cobblestone
      if (x < -10 || z > 420) {
        return SURFACE_TYPES.COMPACTED_DIRT;
      }
      return SURFACE_TYPES.STONE;
    }

    // 4. Valentine Town fallback check (authoritative center from WorldCoordinateConfig)
    const isChurchLawn = Math.sqrt((x + 405) ** 2 + (z - 350) ** 2) < 25;
    if (isChurchLawn) {
      return SURFACE_TYPES.SHORT_GRASS;
    }

    const valCenter = WORLD_COORDINATES.VALENTINE.CENTER;
    const valX = x - valCenter.x;
    const valZ = z - valCenter.z;
    const dVal = Math.sqrt(valX * valX + valZ * valZ);

    if (dVal < 55) {
      const isMainStreet = Math.abs(valZ) < 8.5 && Math.abs(valX) < 60;
      if (isMainStreet) {
        return SURFACE_TYPES.MUD; // Valentine muddy main street
      }
      return SURFACE_TYPES.COMPACTED_DIRT;
    }

    // 5. Rhodes Town & Scarlett Meadows (X ~ -170 to -50, Z ~ -140 to -30)
    const dRhodes = Math.sqrt((x + 110) ** 2 + (z + 85) ** 2);
    if (dRhodes < 55) {
      // Farm fields around red barn
      if (z < -100) {
        return SURFACE_TYPES.FARM_SOIL;
      }
      const isRhodesRoad = Math.abs(x + 110) < 15 || Math.abs(z + 60) < 15;
      if (isRhodesRoad) {
        return SURFACE_TYPES.DIRT;
      }
      return SURFACE_TYPES.DRY_GRASS;
    }

    // 6. Ghost of Tsushima / Omi Province (X ~ 230 to 480, Z ~ -20 to 220)
    if (x >= 230 && x <= 480 && z >= -20 && z <= 220) {
      // Sakai Estate & Dojo (North-East: x ~ 360, z ~ 20)
      const dSakai = Math.sqrt((x - 360) ** 2 + (z - 20) ** 2);
      if (dSakai < 35) {
        return SURFACE_TYPES.SHORT_GRASS;
      }
      // Terraced Farmland (South: z > 120)
      if (z > 120 && x < 350) {
        return SURFACE_TYPES.FARM_SOIL;
      }
      // Mountain Shrine Ridge (East: x > 410, z < 70)
      if (x > 410 && z < 70) {
        return SURFACE_TYPES.PEBBLE;
      }
      // Coastal Cliff Overlook
      if (x > 450) {
        return SURFACE_TYPES.ROCK;
      }
      return SURFACE_TYPES.GRASS;
    }

    // 7. Cumberland Forest & Cliff Ridges (Z > 95, X < 0)
    if (z > 95 && x < 0) {
      const natY = getNaturalTerrainHeight(x, z);
      if (natY > 3.0) {
        return SURFACE_TYPES.ROCK;
      }
      return SURFACE_TYPES.FOREST_FLOOR;
    }

    // 8. Nerima Suburb (X ~ 45 to 165, Z ~ 35 to 155)
    if (x >= 45 && x <= 165 && z >= 35 && z <= 155) {
      // Canal bed
      if (z > 68.5 && z < 71.5 && x > 65 && x < 155) {
        return SURFACE_TYPES.SHALLOW_WATER_EDGE;
      }
      // Park area
      if (x >= 95 && x <= 108 && z >= 82 && z <= 92) {
        return SURFACE_TYPES.SHORT_GRASS;
      }
      return SURFACE_TYPES.COMPACTED_DIRT;
    }

    // 9. Free Fire Outpost & Hangar (X ~ 30 to 120, Z ~ -120 to -20)
    if (x >= 30 && x <= 120 && z >= -120 && z <= -20) {
      const dHangar = Math.sqrt((x - 60) ** 2 + (z + 90) ** 2);
      if (dHangar < 30) {
        return SURFACE_TYPES.COMPACTED_DIRT;
      }
      return SURFACE_TYPES.ROAD_DUST;
    }

    // 10. Global Road Network Check (authoritative region anchors from WorldCoordinateConfig)
    const valCenterRoad = WORLD_COORDINATES.VALENTINE.CENTER;
    const subCenterRoad = WORLD_COORDINATES.JAPANESE_SUBURBS.CENTER;
    const tsuCenterRoad = WORLD_COORDINATES.TSUSHIMA.CENTER;
    const minGlobalRoadDist = Math.min(
      distanceToSegment(x, z, valCenterRoad.x, valCenterRoad.z, subCenterRoad.x, subCenterRoad.z), // Valentine -> Suburb
      distanceToSegment(x, z, -60, -60, valCenterRoad.x, valCenterRoad.z),                         // City -> Valentine
      distanceToSegment(x, z, subCenterRoad.x, subCenterRoad.z, 270, tsuCenterRoad.z),             // Suburb -> Tsushima
      distanceToSegment(x, z, -110, -85, 50, 200),                                                 // Rhodes bridge approach -> SD
      distanceToSegment(x, z, 0, 0, 50, -40),                                                      // V1 -> Hangar
      distanceToSegment(x, z, 0, 0, 70, 40)                                                        // V1 -> Military
    );

    if (minGlobalRoadDist < 4.0) {
      return SURFACE_TYPES.ROAD_DUST;
    }

    // Default Fallback Countryside
    return SURFACE_TYPES.GRASS;
  }

  /**
   * Primary Query API to query all ground surface properties at a location.
   * 
   * Returns:
   * - surfaceType
   * - movementMultiplier
   * - footstepType
   * - footstepVFX
   * - footstepAudio
   * - deformationType
   * - navigationCost
   * - weatherResponse
   * 
   * @param {number} x - World X
   * @param {number} z - World Z
   * @param {number|null} y - Optional World Y
   * @param {Object|null} weatherState - Optional weather object (e.g. { isRaining: true, intensity: 0.8 })
   * @returns {Object} Full surface query payload
   */
  getSurfaceAt(x, z, y = null, weatherState = null) {
    let resolvedType = this.resolveSurfaceTypeAt(x, z, y);

    // Get active surface profile baseline (dynamically inherits any updates to baseline!)
    let profile = this.profiles[resolvedType] || this.profiles[SURFACE_TYPES.GRASS];

    // Apply weather response transformation if applicable
    if (weatherState && weatherState.isRaining) {
      const weatherResp = profile.weatherResponse;
      if (weatherResp && weatherResp.rainSurfaceTransform && weatherResp.rainSurfaceTransform !== resolvedType) {
        // Transform surface type due to rain (e.g. GRASS -> WET_GRASS, DIRT -> MUD)
        const transformedType = weatherResp.rainSurfaceTransform;
        if (this.profiles[transformedType]) {
          profile = this.profiles[transformedType];
          resolvedType = transformedType;
        }
      }
    }

    // Construct full response payload containing all 8 queried properties
    const result = {
      surfaceType: resolvedType,
      movementMultiplier: profile.movementMultiplier,
      footstepType: profile.footstepType,
      footstepVFX: { ...profile.footstepVFX },
      footstepAudio: { ...profile.footstepAudio },
      deformationType: profile.deformationType,
      navigationCost: profile.navigationCost,
      weatherResponse: { ...profile.weatherResponse },
    };

    // Apply dynamic weather movement penalty if active rain
    if (weatherState && weatherState.isRaining && profile.weatherResponse?.rainMovementPenalty) {
      result.movementMultiplier = Math.max(0.3, result.movementMultiplier - profile.weatherResponse.rainMovementPenalty);
    }

    return result;
  }

  /**
   * Helper to query registered profiles dictionary directly.
   * @param {string} surfaceType 
   * @returns {Object} Surface profile
   */
  getProfile(surfaceType) {
    return this.profiles[surfaceType] || this.profiles[SURFACE_TYPES.GRASS];
  }

  /**
   * Returns all available surface type identifiers.
   * @returns {Array<string>} List of 16 surface type strings
   */
  getAllSurfaceTypes() {
    return Object.values(SURFACE_TYPES);
  }
}

/**
 * Dedicated spatial resolver for Valentine frontier ground profile.
 * Evaluates main street center, road sides, edges, building entrance thresholds,
 * stable mud, and outskirts transitions.
 */
export const getValentineSurfaceType = (x, z, y = null) => {
  const valCenter = WORLD_COORDINATES.VALENTINE.CENTER;
  const valX = x - valCenter.x;
  const valZ = z - valCenter.z;
  const dVal = Math.sqrt(valX * valX + valZ * valZ);

  // 1. Valentine Church & Lawn (x = -405, z = 350)
  const isChurchLawn = Math.sqrt((x + 405) ** 2 + (z - 350) ** 2) < 22;
  if (isChurchLawn) return SURFACE_TYPES.SHORT_GRASS;

  // 2. Cumberland Forest Woodland Boundary (X >= -390, Z >= 285)
  if (x >= -390 && z >= 285) {
    return SURFACE_TYPES.FOREST_FLOOR;
  }

  // 3. Dakota Creek Crossing & Shallow Waterbed (Z ~ 245, X ~ -600 to -400)
  const dCreek = Math.abs(z - 245);
  if (x >= -600 && x <= -400 && dCreek < 10) {
    if (dCreek < 4) return SURFACE_TYPES.SHALLOW_WATER_EDGE;
    return SURFACE_TYPES.PEBBLE;
  }

  // 4. Chadwick Ranch & Heartlands Agricultural Soil (X ~ -620 to -540, Z ~ 360 to 430)
  const dChadwick = Math.sqrt((x + 580) ** 2 + (z - 390) ** 2);
  if (dChadwick < 40) {
    return SURFACE_TYPES.FARM_SOIL;
  }

  // 5. Heartlands Ridge Lookout (X ~ -610 to -570, Z ~ 280 to 320)
  const dRidge = Math.sqrt((x + 590) ** 2 + (z - 300) ** 2);
  if (dRidge < 25) {
    return SURFACE_TYPES.ROCK;
  }

  // 6. Building Entrance Thresholds (Saloon, Hotel, Store, Sheriff, Gunsmith, Bank, Doctor, Auction, Station)
  const BUILDING_ENTRANCES = [
    [-538, 359], [-515, 359], [-490, 359], [-470, 359], [-452, 359], // North side shops
    [-525, 341], [-498, 341], [-478, 341], [-455, 341],             // South side shops
    [-475, 300], [-508, 300], [-420, 282]                           // Stables, Auction, Station
  ];
  const isNearEntrance = BUILDING_ENTRANCES.some(([bx, bz]) => {
    return Math.sqrt((x - bx) ** 2 + (z - bz) ** 2) < 4.5;
  });
  if (isNearEntrance) return SURFACE_TYPES.COMPACTED_DIRT;

  // 6. Livestock & Cattle Auction Yard (disturbed dirt, horse hoof marks, mud-prone pens)
  if (valX >= -30 && valX <= 50 && valZ >= -65 && valZ <= -25) {
    const isPenCore = Math.sqrt((x + 486) ** 2 + (z - 305) ** 2) < 25;
    if (isPenCore) return SURFACE_TYPES.WET_MUD;
    return SURFACE_TYPES.MUD;
  }

  // 7. Commercial Town Main Street Multi-Zone Traffic Evaluation
  const absValX = Math.abs(valX);
  const absValZ = Math.abs(valZ);

  if (absValX < 65 && absValZ < 15.0) {
    if (absValZ < 3.5) {
      // Main Street Center: Heavily compacted dirt
      return SURFACE_TYPES.COMPACTED_DIRT;
    } else if (absValZ < 7.5) {
      // Main Street Road Sides: Loose dusty soil & wagon ruts
      return SURFACE_TYPES.ROAD_DUST;
    } else {
      // Main Street Edges: Loose dirt, stones, sparse grass
      return SURFACE_TYPES.PEBBLE;
    }
  }

  // 8. Commercial Town Core Soil
  if (dVal < 55) {
    return SURFACE_TYPES.DIRT;
  }

  // 9. Heartlands Prairie & Rolling Countryside
  if (dVal < 130) {
    return SURFACE_TYPES.SHORT_GRASS;
  }

  return SURFACE_TYPES.GRASS;
};

// Singleton global instance
export const GroundSurfaceSystem = new GroundSurfaceSystemClass();
export default GroundSurfaceSystem;
