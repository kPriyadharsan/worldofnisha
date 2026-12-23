/**
 * LODManager.js
 * Requirements 1, 7, 8, 9, 11:
 * Hierarchical Level of Detail (LOD) Distance Evaluator & Transition Engine.
 * Evaluates target LOD levels (LOD_0, LOD_1, LOD_2, LOD_3, HLOD) and manages smooth cross-fade opacity.
 */

import { LOD_LEVELS, DEFAULT_LOD_DISTANCES } from './LODTypes.js';
import WorldStreamingSettings from '../streaming/WorldStreamingSettings.js';

class LODManagerSystem {
  constructor() {
    this.customLodDistances = { ...DEFAULT_LOD_DISTANCES };
    this.listeners = new Set();
  }

  /**
   * Requirement 1 & 7: Compute active LOD level for object/cell based on distance & content type
   */
  computeLODLevel(contentType = 'PROPS', distToPlayer = 0) {
    const categoryKey = this.mapContentTypeToLODCategory(contentType);
    const thresholds = this.customLodDistances[categoryKey] || DEFAULT_LOD_DISTANCES.PROPS;

    if (distToPlayer <= thresholds[LOD_LEVELS.LOD_0]) {
      return LOD_LEVELS.LOD_0;
    } else if (distToPlayer <= thresholds[LOD_LEVELS.LOD_1]) {
      return LOD_LEVELS.LOD_1;
    } else if (distToPlayer <= thresholds[LOD_LEVELS.LOD_2]) {
      return LOD_LEVELS.LOD_2;
    } else if (distToPlayer <= thresholds[LOD_LEVELS.LOD_3]) {
      return LOD_LEVELS.LOD_3;
    } else {
      return LOD_LEVELS.HLOD;
    }
  }

  mapContentTypeToLODCategory(contentType) {
    const type = (contentType || '').toUpperCase();
    if (type.includes('BUILDING') || type.includes('SHOP') || type.includes('INTERIOR')) return 'BUILDINGS';
    if (type.includes('VEGETATION')) return 'VEGETATION';
    if (type.includes('VEHICLE')) return 'VEHICLES';
    if (type.includes('NPC') || type.includes('ANIMAL')) return 'NPCS';
    if (type.includes('LANDMARK') || type.includes('DISTANT')) return 'LANDMARKS';
    if (type.includes('TERRAIN')) return 'TERRAIN';
    return 'PROPS';
  }

  /**
   * Requirement 8: Calculate cross-fade blend alpha between LOD transitions to eliminate popping
   */
  calculateTransitionOpacity(contentType, distToPlayer, currentLOD) {
    const categoryKey = this.mapContentTypeToLODCategory(contentType);
    const thresholds = this.customLodDistances[categoryKey] || DEFAULT_LOD_DISTANCES.PROPS;
    const boundary = thresholds[currentLOD] || 100;
    const fadeZone = 15; // 15 meters blend zone

    if (distToPlayer > boundary - fadeZone && distToPlayer <= boundary) {
      return Math.max(0.1, (boundary - distToPlayer) / fadeZone);
    }
    return 1.0;
  }

  setLODDistance(categoryKey, lodLevel, distanceMeters) {
    if (this.customLodDistances[categoryKey]) {
      this.customLodDistances[categoryKey][lodLevel] = distanceMeters;
      this.notifyListeners();
    }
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
        console.error('Error in LODManager listener:', err);
      }
    }
  }
}

export const LODManager = new LODManagerSystem();
export default LODManager;
