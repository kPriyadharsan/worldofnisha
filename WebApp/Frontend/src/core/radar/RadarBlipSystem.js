/**
 * RadarBlipSystem.js
 * Requirements 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18:
 * Core Priority-Based Blip & Icon System Manager.
 * Features:
 * - Priority-based sorting (Highest -> Medium -> Low)
 * - Distance opacity fading (1.0 -> 0.0)
 * - Directional edge indicators for off-screen high-priority targets
 * - Overlap detection & spatial clustering (12px threshold)
 * - Search area circular projections
 * - Object pooling via BlipPoolManager
 */

import { BLIP_CATEGORIES, BLIP_CONFIGS, RadarBlipSettings } from './RadarBlipSettings.js';
import BlipPoolManager from './BlipPoolManager.js';
import RadarProjection from '../../radar/RadarProjection.js';

class RadarBlipSystemImpl {
  constructor() {
    this.searchAreas = []; // [{ id, x, z, radiusMeters, label, color }]
  }

  addSearchArea(id, x, z, radiusMeters = 50, label = 'Search Area', color = 'rgba(234, 179, 8, 0.35)') {
    this.searchAreas.push({ id, x, z, radiusMeters, label, color });
  }

  removeSearchArea(id) {
    this.searchAreas = this.searchAreas.filter((sa) => sa.id !== id);
  }

  clearSearchAreas() {
    this.searchAreas = [];
  }

  /**
   * Requirements 1-17: Process raw blip inputs and return prioritized, clustered, faded blips
   */
  processBlips(rawBlips, playerX, playerZ, headingRad, rotationMode, centerPx = 105, currentRangeMeters = 160) {
    BlipPoolManager.releaseAll();
    const processedBlips = [];
    const radius = centerPx - 4; // Radar viewport radius

    for (const raw of rawBlips) {
      const category = raw.category || BLIP_CATEGORIES.POI;
      const config = BLIP_CONFIGS[category] || BLIP_CONFIGS[BLIP_CATEGORIES.POI];

      // Convert world coords to radar coords using clean RadarProjection
      const pt = RadarProjection.worldToRadarCoords(
        raw.x,
        raw.z,
        playerX,
        playerZ,
        headingRad,
        rotationMode,
        centerPx,
        currentRangeMeters
      );

      const dx = pt.x - centerPx;
      const dy = pt.y - centerPx;
      const distFromCenterPx = Math.hypot(dx, dy);

      // Distance Fading Calculation (Requirement 7 & 8)
      let alpha = 1.0;
      if (RadarBlipSettings.enableDistanceFading) {
        if (pt.distanceMeters > config.maxDistance) {
          alpha = 0.0;
        } else if (pt.distanceMeters > config.fadeDistance) {
          const fadeSpan = config.maxDistance - config.fadeDistance;
          alpha = Math.max(0.0, 1.0 - (pt.distanceMeters - config.fadeDistance) / (fadeSpan || 1));
        }
      }

      const isOffScreen = distFromCenterPx > radius;

      // Filter out low priority blips when outside useful range or off screen
      if (alpha <= 0.01 && !config.allowEdgeClamping) {
        continue;
      }
      if (isOffScreen && !config.allowEdgeClamping) {
        continue;
      }

      const item = BlipPoolManager.acquire();
      item.id = raw.id || `blip_${Date.now()}_${Math.random()}`;
      item.category = category;
      item.x = raw.x;
      item.z = raw.z;
      item.label = raw.label || '';
      item.priority = config.priority || 10;
      item.alpha = alpha;
      item.color = raw.color || config.color;
      item.size = raw.size || config.size;
      item.distanceMeters = pt.distanceMeters;

      // Off-Screen Directional Edge Clamping (Requirement 3, 4, 5, 6)
      if (isOffScreen && config.allowEdgeClamping) {
        item.isClampedToEdge = true;
        const edgeAngleRad = Math.atan2(dy, dx);
        item.edgeAngleRad = edgeAngleRad;

        // Clamp position to outer rim
        const clampedRadius = radius - 8;
        item.radarX = centerPx + Math.cos(edgeAngleRad) * clampedRadius;
        item.radarY = centerPx + Math.sin(edgeAngleRad) * clampedRadius;
      } else {
        item.isClampedToEdge = false;
        item.radarX = pt.x;
        item.radarY = pt.y;
      }

      processedBlips.push(item);
    }

    // Sort by Category Priority Descending (Highest -> Medium -> Low)
    processedBlips.sort((a, b) => b.priority - a.priority);

    // Overlap Detection & Spatial Clustering Engine (Requirement 9 & 10)
    if (RadarBlipSettings.enableClustering) {
      this.clusterOverlappingBlips(processedBlips);
    }

    return processedBlips;
  }

  /**
   * Requirement 10: Cluster overlapping blips within 12px threshold
   */
  clusterOverlappingBlips(blips) {
    const thresholdPx = RadarBlipSettings.clusterThresholdPx || 12;

    for (let i = 0; i < blips.length; i++) {
      const primary = blips[i];
      if (primary.isClustered || primary.isClampedToEdge) continue;

      for (let j = i + 1; j < blips.length; j++) {
        const secondary = blips[j];
        if (secondary.isClustered || secondary.isClampedToEdge) continue;

        const dx = primary.radarX - secondary.radarX;
        const dy = primary.radarY - secondary.radarY;
        const distPx = Math.hypot(dx, dy);

        if (distPx <= thresholdPx) {
          secondary.isClustered = true;
          primary.clusterCount += 1;
        }
      }
    }
  }
}

export const RadarBlipSystem = new RadarBlipSystemImpl();
export default RadarBlipSystem;
