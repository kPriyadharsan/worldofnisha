/**
 * WorldStreamingSettings.js
 * Central World Streaming Settings System.
 * Extended with Multi-Category Memory Budgets & Asset/Texture Streaming parameters.
 */

import { CONTENT_TYPES } from './WorldStreamingTypes.js';

export const SUB_ITEM_PRIORITIES = Object.freeze({
  GAMEPLAY_CRITICAL: 1,  // 1. gameplay-critical objects
  NEARBY_GEOMETRY: 2,    // 2. nearby geometry
  COLLISION_NAV: 3,      // 3. collision / navigation
  CHARACTERS_NPCS: 4,    // 4. characters / NPCs
  VISUAL_PROPS: 5,       // 5. visual props
  DISTANT_DECOR: 6,      // 6. distant decorative content
});

class WorldStreamingSettingsSystem {
  constructor() {
    // Configurable spatial 2D cell grid size
    this.cellSize = 100; // Units per cell side (meters)

    // Map Boundaries
    this.minWorldX = -1000;
    this.maxWorldX = 1000;
    this.minWorldZ = -1000;
    this.maxWorldZ = 1000;

    // Base Radii
    this.baseLoadingRadius = 200;  // Base loaded range (meters)
    this.defaultActiveRadius = 180; // Full active processing range (meters)
    this.defaultLoadedRadius = 280; // Asset memory loading range (meters)
    this.defaultPreloadRadius = 400; // Base pre-buffering range (meters)

    // Predictive & Speed Scaling Parameters
    this.predictiveLoadingDistance = 150; // Predictive lookahead distance (meters)
    this.highSpeedLoadingDistance = 320;  // High-speed lookahead distance (meters)
    this.hysteresisBuffer = 30;            // Extra buffer meters before state unloads
    this.directionalPriorityWeight = 2.5;  // Weight multiplier for cells in front vs behind

    // Requirement 10: Multi-Category Memory Budgets (MB)
    this.textureMemoryBudgetMb = 256;    // Textures budget
    this.meshMemoryBudgetMb = 128;       // Meshes budget
    this.animationMemoryBudgetMb = 32;   // Animations budget
    this.audioMemoryBudgetMb = 32;       // Audio budget
    this.worldCellMemoryBudgetMb = 256;   // World cells budget
    this.memoryBudgetMb = 512;           // Total system budget threshold

    // Cell & Asset Limits
    this.maxLoadedCells = 60;
    this.maxPreloadCells = 40;
    this.unloadGracePeriodMs = 3000;
    this.assetCacheTtlMs = 5000;         // Requirement 9: LRU Asset Cache TTL grace period (ms)
    this.maxActiveRegions = 4;
    this.remotePlayerRadiusMultiplier = 0.9;

    // Asynchronous workload budget per frame step
    this.maxAsyncLoadsPerFrame = 2;
    this.updateIntervalMs = 120;

    // Travel Mode Multipliers
    this.speedMultipliers = {
      FOOT_STATIONARY: 0.8,
      FOOT_WALK: 1.0,
      FOOT_RUN: 1.35,
      HORSE: 1.8,
      VEHICLE: 2.2,
      TRAIN: 2.6,
    };

    // Configurable loading ranges for different content types
    this.contentLodRanges = {
      [CONTENT_TYPES.EFFECTS]: 80,
      [CONTENT_TYPES.NPCS]: 100,
      [CONTENT_TYPES.ANIMALS]: 110,
      [CONTENT_TYPES.GAMEPLAY_OBJECTS]: 120,
      [CONTENT_TYPES.SHOPS]: 150,
      [CONTENT_TYPES.INTERIORS]: 150,
      [CONTENT_TYPES.VEGETATION]: 170,
      [CONTENT_TYPES.PROPS]: 180,
      [CONTENT_TYPES.VEHICLES]: 200,
      [CONTENT_TYPES.BUILDINGS]: 280,
      [CONTENT_TYPES.ROADS]: 350,
      [CONTENT_TYPES.DISTANT_ENV]: 450,
      [CONTENT_TYPES.TERRAIN]: 500,
    };

    this.contentSubItemPriorities = {
      [CONTENT_TYPES.GAMEPLAY_OBJECTS]: SUB_ITEM_PRIORITIES.GAMEPLAY_CRITICAL,
      [CONTENT_TYPES.SHOPS]: SUB_ITEM_PRIORITIES.GAMEPLAY_CRITICAL,
      [CONTENT_TYPES.INTERIORS]: SUB_ITEM_PRIORITIES.GAMEPLAY_CRITICAL,
      [CONTENT_TYPES.TERRAIN]: SUB_ITEM_PRIORITIES.NEARBY_GEOMETRY,
      [CONTENT_TYPES.ROADS]: SUB_ITEM_PRIORITIES.COLLISION_NAV,
      [CONTENT_TYPES.NPCS]: SUB_ITEM_PRIORITIES.CHARACTERS_NPCS,
      [CONTENT_TYPES.ANIMALS]: SUB_ITEM_PRIORITIES.CHARACTERS_NPCS,
      [CONTENT_TYPES.VEHICLES]: SUB_ITEM_PRIORITIES.CHARACTERS_NPCS,
      [CONTENT_TYPES.BUILDINGS]: SUB_ITEM_PRIORITIES.NEARBY_GEOMETRY,
      [CONTENT_TYPES.PROPS]: SUB_ITEM_PRIORITIES.VISUAL_PROPS,
      [CONTENT_TYPES.VEGETATION]: SUB_ITEM_PRIORITIES.VISUAL_PROPS,
      [CONTENT_TYPES.EFFECTS]: SUB_ITEM_PRIORITIES.VISUAL_PROPS,
      [CONTENT_TYPES.DISTANT_ENV]: SUB_ITEM_PRIORITIES.DISTANT_DECOR,
    };

    // Debug Visualization Settings
    this.debug = {
      enabled: false,
      showGridOverlay: false,
      showRadiiCircles: true,
      showCellStateColors: true,
      showPlayerMarker: true,
      showCellLocks: true,
      showPredictiveVector: true,
      showCellPriorityScores: true,
      matrixCellRenderLimit: 400,
    };

    this.listeners = new Set();
  }

  configure(newSettings = {}) {
    if (newSettings.cellSize && newSettings.cellSize > 0) {
      this.cellSize = newSettings.cellSize;
    }
    if (typeof newSettings.baseLoadingRadius === 'number') {
      this.baseLoadingRadius = newSettings.baseLoadingRadius;
      this.defaultLoadedRadius = newSettings.baseLoadingRadius;
    }
    if (typeof newSettings.textureMemoryBudgetMb === 'number') {
      this.textureMemoryBudgetMb = newSettings.textureMemoryBudgetMb;
    }
    if (typeof newSettings.meshMemoryBudgetMb === 'number') {
      this.meshMemoryBudgetMb = newSettings.meshMemoryBudgetMb;
    }
    if (typeof newSettings.animationMemoryBudgetMb === 'number') {
      this.animationMemoryBudgetMb = newSettings.animationMemoryBudgetMb;
    }
    if (typeof newSettings.audioMemoryBudgetMb === 'number') {
      this.audioMemoryBudgetMb = newSettings.audioMemoryBudgetMb;
    }
    if (typeof newSettings.worldCellMemoryBudgetMb === 'number') {
      this.worldCellMemoryBudgetMb = newSettings.worldCellMemoryBudgetMb;
    }
    if (typeof newSettings.memoryBudgetMb === 'number') {
      this.memoryBudgetMb = newSettings.memoryBudgetMb;
    }
    if (typeof newSettings.maxLoadedCells === 'number') {
      this.maxLoadedCells = newSettings.maxLoadedCells;
    }
    if (typeof newSettings.maxPreloadCells === 'number') {
      this.maxPreloadCells = newSettings.maxPreloadCells;
    }
    if (typeof newSettings.unloadGracePeriodMs === 'number') {
      this.unloadGracePeriodMs = newSettings.unloadGracePeriodMs;
    }
    if (typeof newSettings.assetCacheTtlMs === 'number') {
      this.assetCacheTtlMs = newSettings.assetCacheTtlMs;
    }
    if (newSettings.debug) {
      this.debug = { ...this.debug, ...newSettings.debug };
    }

    this.notifyListeners();
  }

  getContentRange(contentType) {
    return this.contentLodRanges[contentType] ?? this.defaultActiveRadius;
  }

  setContentRange(contentType, distanceMeters) {
    this.contentLodRanges[contentType] = Math.max(10, distanceMeters);
    this.notifyListeners();
  }

  subscribe(callback) {
    this.listeners.add(callback);
    return () => this.listeners.delete(callback);
  }

  notifyListeners() {
    for (const listener of this.listeners) {
      try {
        listener(this);
      } catch (err) {
        console.error('Error in WorldStreamingSettings listener:', err);
      }
    }
  }
}

export const WorldStreamingSettings = new WorldStreamingSettingsSystem();
export default WorldStreamingSettings;
