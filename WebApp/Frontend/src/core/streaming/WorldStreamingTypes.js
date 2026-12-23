/**
 * WorldStreamingTypes.js
 * Master World Streaming Constants & Types.
 * Extended with 8-Stage Cell Streaming State Machine & Content Categories.
 */

export const CELL_STATES = Object.freeze({
  UNLOADED:     'UNLOADED',     // Completely purged / distant HLOD representation only
  PRELOADING:   'PRELOADING',   // Pre-buffering assets & metadata in background
  LOADING:      'LOADING',      // Asynchronously instantiating geometries & textures
  LOADED:       'LOADED',       // Fully loaded in GPU memory, dormant physics/AI
  ACTIVE:       'ACTIVE',       // Fully active: high detail, dynamic physics & AI simulation
  DEACTIVATING: 'DEACTIVATING', // Transitioning out of active gameplay region
  UNLOADING:    'UNLOADING',    // Asynchronously disposing GPU buffers & resources
});

export const STATE_COLORS = Object.freeze({
  [CELL_STATES.UNLOADED]:     '#334155', // Slate Gray
  [CELL_STATES.PRELOADING]:   '#f59e0b', // Amber / Orange
  [CELL_STATES.LOADING]:      '#eab308', // Yellow
  [CELL_STATES.LOADED]:       '#3b82f6', // Blue
  [CELL_STATES.ACTIVE]:       '#22c55e', // Green
  [CELL_STATES.DEACTIVATING]: '#a855f7', // Purple
  [CELL_STATES.UNLOADING]:    '#ef4444', // Red
});

export const CONTENT_TYPES = Object.freeze({
  TERRAIN:          'TERRAIN',
  BUILDINGS:        'BUILDINGS',
  ROADS:            'ROADS',
  VEGETATION:       'VEGETATION',
  PROPS:            'PROPS',
  VEHICLES:         'VEHICLES',
  NPCS:             'NPCS',
  ANIMALS:          'ANIMALS',
  SHOPS:            'SHOPS',
  INTERIORS:        'INTERIORS',
  EFFECTS:          'EFFECTS',
  GAMEPLAY_OBJECTS: 'GAMEPLAY_OBJECTS',
  DISTANT_ENV:      'DISTANT_ENV',
});
