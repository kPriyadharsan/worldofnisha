/**
 * RegionAwarenessManager.js
 * Requirements 3, 4, 5, 6, 7, 8, 9, 10, 14, 15, 16, 17, 18:
 * Centralized Region Awareness Manager.
 * Evaluates player position against region boundaries with smooth boundary transition lerp,
 * contextual biome priority weighting, and streaming integration.
 */

import RegionMetadataRegistry, { BIOME_TYPES } from './RegionMetadataRegistry.js';
import CentralizedWorldStreamingManager from '../streaming/CentralizedWorldStreamingManager.js';

class RegionAwarenessManagerSystem {
  constructor() {
    this.currentRegion = RegionMetadataRegistry.getRegion('valentine_region');
    this.nearestRegion = RegionMetadataRegistry.getRegion('new_hanover_countryside');

    // Priority Map: regionId -> weight (0.0 to 1.0)
    this.regionPriorities = new Map();
    this.regionDistances = new Map();

    this.transitionBufferMeters = 40; // 40m smooth boundary buffer (Requirement 6)
    this.listeners = new Set();
  }

  /**
   * Requirements 3, 4, 5, 6, 7, 8: Update region state & smooth boundary priorities
   */
  updatePlayerPosition(px, pz) {
    const allRegions = RegionMetadataRegistry.getAllRegions();

    let primary = null;
    let primaryInsideDist = Infinity;
    let minCenterDist = Infinity;
    let secondNearest = null;
    let secondDist = Infinity;

    // 1. Calculate distances & find containing region
    for (const reg of allRegions) {
      const dx = px - reg.center.x;
      const dz = pz - reg.center.z;
      const centerDist = Math.hypot(dx, dz);
      this.regionDistances.set(reg.id, Math.round(centerDist));

      // Check if inside AABB bounds (when regions border/overlap, prefer closest anchor)
      const isInside =
        px >= reg.bounds.minX &&
        px <= reg.bounds.maxX &&
        pz >= reg.bounds.minZ &&
        pz <= reg.bounds.maxZ;

      if (isInside && reg.id !== 'new_hanover_countryside' && centerDist < primaryInsideDist) {
        primary = reg;
        primaryInsideDist = centerDist;
      }

      if (centerDist < minCenterDist && reg.id !== 'new_hanover_countryside') {
        secondDist = minCenterDist;
        secondNearest = primary || reg;
        minCenterDist = centerDist;
        if (!primary) primary = reg;
      } else if (centerDist < secondDist) {
        secondDist = centerDist;
        secondNearest = reg;
      }
    }

    if (!primary) {
      primary = RegionMetadataRegistry.getRegion('new_hanover_countryside');
    }
    if (!secondNearest) {
      secondNearest = RegionMetadataRegistry.getRegion('new_hanover_countryside');
    }

    this.currentRegion = primary;
    this.nearestRegion = secondNearest;

    // 2. Smooth Boundary Transition Buffer (Requirement 6 & 7)
    for (const reg of allRegions) {
      const dx = px - reg.center.x;
      const dz = pz - reg.center.z;
      const dist = Math.hypot(dx, dz);

      let targetWeight = 0.0;
      if (reg.id === this.currentRegion.id) {
        targetWeight = 1.0;
      } else {
        const edgeDist = dist - reg.radius;
        if (edgeDist <= 0) {
          targetWeight = 1.0;
        } else if (edgeDist <= this.transitionBufferMeters) {
          // Smooth Linear Ramping: 1.0 at boundary -> 0.0 at (boundary + 40m)
          targetWeight = 1.0 - edgeDist / this.transitionBufferMeters;
        }
      }

      // Exponential Lerp to eliminate radar visual snapping
      const curWeight = this.regionPriorities.get(reg.id) || 0.0;
      const lerpedWeight = curWeight + (targetWeight - curWeight) * 0.15;
      this.regionPriorities.set(reg.id, Math.round(lerpedWeight * 100) / 100);
    }

    this.notifyListeners();
  }

  /**
   * Requirement 10: Calculate contextual priority multiplier for a map feature
   */
  getFeaturePriorityMultiplier(feature) {
    if (!feature) return 1.0;

    const currentBiome = (this.currentRegion?.biome || BIOME_TYPES.COUNTRYSIDE).toLowerCase();
    const type = (feature.type || '').toLowerCase();
    // console.log(`[DEBUG] currentRegion: ${this.currentRegion?.id}, biome: ${currentBiome}, type: ${type}`);

    if (currentBiome === BIOME_TYPES.TOWN) {
      if (type === 'shop' || type === 'building' || type === 'street' || type === 'main_street') {
        return 1.8;
      }
      if (type === 'wilderness_trail') return 0.5;
    } else if (currentBiome === BIOME_TYPES.COUNTRYSIDE || currentBiome === BIOME_TYPES.MOUNTAIN) {
      if (type === 'highway' || type === 'river' || type === 'landmark' || type === 'main_street') {
        return 1.6;
      }
      if (type === 'building') return 0.7;
    }

    return 1.0;
  }

  getTelemetry() {
    return {
      currentRegionId: this.currentRegion?.id || 'unknown',
      currentRegionName: this.currentRegion?.name || 'Unknown',
      currentBiome: this.currentRegion?.biome || 'countryside',
      nearestRegionName: this.nearestRegion?.name || 'None',
      nearestDistanceMeters: this.regionDistances.get(this.nearestRegion?.id) || 0,
      currentRegionPriority: this.regionPriorities.get(this.currentRegion?.id) || 1.0,
    };
  }

  subscribe(callback) {
    this.listeners.add(callback);
    return () => this.listeners.delete(callback);
  }

  notifyListeners() {
    for (const listener of this.listeners) {
      try {
        listener(this.getTelemetry());
      } catch (err) {
        console.error('Error in RegionAwarenessManager listener:', err);
      }
    }
  }
}

export const RegionAwarenessManager = new RegionAwarenessManagerSystem();
export default RegionAwarenessManager;
