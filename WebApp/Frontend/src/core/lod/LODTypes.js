/**
 * LODTypes.js
 * Requirements 1, 2, 9:
 * Hierarchical Level of Detail (HLOD) Types & Configurable Distance Thresholds.
 */

export const LOD_LEVELS = Object.freeze({
  LOD_0: 'LOD_0', // Full quality (Very Near)
  LOD_1: 'LOD_1', // High detail (Near)
  LOD_2: 'LOD_2', // Medium detail (Medium)
  LOD_3: 'LOD_3', // Low detail (Far)
  HLOD:  'HLOD',  // Combined distant representation (Very Far / Unloaded Cell Proxy)
});

// Hex colors for debug visualization (Requirement 14)
export const LOD_COLORS = Object.freeze({
  [LOD_LEVELS.LOD_0]: '#22c55e', // Green
  [LOD_LEVELS.LOD_1]: '#3b82f6', // Blue
  [LOD_LEVELS.LOD_2]: '#a855f7', // Purple
  [LOD_LEVELS.LOD_3]: '#f59e0b', // Amber
  [LOD_LEVELS.HLOD]:  '#64748b', // Slate Gray
});

/**
 * Requirement 9: Configurable separate LOD distance thresholds per content type
 */
export const DEFAULT_LOD_DISTANCES = Object.freeze({
  BUILDINGS: {
    [LOD_LEVELS.LOD_0]: 80,
    [LOD_LEVELS.LOD_1]: 180,
    [LOD_LEVELS.LOD_2]: 300,
    [LOD_LEVELS.LOD_3]: 450,
    [LOD_LEVELS.HLOD]:  1000,
  },
  VEGETATION: {
    [LOD_LEVELS.LOD_0]: 60,
    [LOD_LEVELS.LOD_1]: 120,
    [LOD_LEVELS.LOD_2]: 200,
    [LOD_LEVELS.LOD_3]: 300,
    [LOD_LEVELS.HLOD]:  600,
  },
  PROPS: {
    [LOD_LEVELS.LOD_0]: 40,
    [LOD_LEVELS.LOD_1]: 90,
    [LOD_LEVELS.LOD_2]: 160,
    [LOD_LEVELS.LOD_3]: 240,
    [LOD_LEVELS.HLOD]:  400,
  },
  VEHICLES: {
    [LOD_LEVELS.LOD_0]: 50,
    [LOD_LEVELS.LOD_1]: 110,
    [LOD_LEVELS.LOD_2]: 180,
    [LOD_LEVELS.LOD_3]: 260,
    [LOD_LEVELS.HLOD]:  450,
  },
  NPCS: {
    [LOD_LEVELS.LOD_0]: 35,
    [LOD_LEVELS.LOD_1]: 70,
    [LOD_LEVELS.LOD_2]: 120,
    [LOD_LEVELS.LOD_3]: 180,
    [LOD_LEVELS.HLOD]:  250,
  },
  TERRAIN: {
    [LOD_LEVELS.LOD_0]: 150,
    [LOD_LEVELS.LOD_1]: 300,
    [LOD_LEVELS.LOD_2]: 500,
    [LOD_LEVELS.LOD_3]: 800,
    [LOD_LEVELS.HLOD]:  1500,
  },
  LANDMARKS: {
    [LOD_LEVELS.LOD_0]: 200,
    [LOD_LEVELS.LOD_1]: 450,
    [LOD_LEVELS.LOD_2]: 800,
    [LOD_LEVELS.LOD_3]: 1200,
    [LOD_LEVELS.HLOD]:  2500,
  },
});
