/**
 * RadarBlipSystem.js
 * Processes and manages blips (distance fading, edge clamping, clustering, and search areas).
 */

import RadarProjection from './RadarProjection.js';
import RadarBlipPool from './RadarBlipPool.js';

export const BLIP_CATEGORIES = Object.freeze({
  PLAYER: 'PLAYER',
  MISSION_OBJECTIVE: 'MISSION_OBJECTIVE',
  WAYPOINT: 'WAYPOINT',
  MULTIPLAYER_PLAYER: 'MULTIPLAYER_PLAYER',
  CUSTOM_MARKER: 'CUSTOM_MARKER',
  CRITICAL_THREAT: 'CRITICAL_THREAT',
  IMPORTANT_NPC: 'IMPORTANT_NPC',
  HORSE_VEHICLE: 'HORSE_VEHICLE',
  ENEMY: 'ENEMY',
  FRIENDLY_NPC: 'FRIENDLY_NPC',
  SEARCH_AREA: 'SEARCH_AREA',
  RANDOM_ENCOUNTER: 'RANDOM_ENCOUNTER',
  SHOP: 'SHOP',
  BUILDING: 'BUILDING',
  LANDMARK: 'LANDMARK',
  ANIMAL: 'ANIMAL',
  REGION: 'REGION',
  POI: 'POI',
});

export const BLIP_CONFIGS = Object.freeze({
  [BLIP_CATEGORIES.PLAYER]: {
    priority: 100,
    maxDistance: 500,
    fadeDistance: 450,
    color: '#ef4444',
    size: 10,
    allowEdgeClamping: false,
  },
  [BLIP_CATEGORIES.MISSION_OBJECTIVE]: {
    priority: 95,
    maxDistance: 600,
    fadeDistance: 500,
    color: '#eab308',
    size: 9,
    allowEdgeClamping: true,
  },
  [BLIP_CATEGORIES.WAYPOINT]: {
    priority: 90,
    maxDistance: 800,
    fadeDistance: 700,
    color: '#f59e0b',
    size: 9,
    allowEdgeClamping: true,
  },
  [BLIP_CATEGORIES.MULTIPLAYER_PLAYER]: {
    priority: 88,
    maxDistance: 400,
    fadeDistance: 320,
    color: '#a855f7',
    size: 8,
    allowEdgeClamping: true,
  },
  [BLIP_CATEGORIES.CUSTOM_MARKER]: {
    priority: 85,
    maxDistance: 500,
    fadeDistance: 400,
    color: '#10b981',
    size: 8,
    allowEdgeClamping: true,
  },
  [BLIP_CATEGORIES.CRITICAL_THREAT]: {
    priority: 84,
    maxDistance: 300,
    fadeDistance: 240,
    color: '#dc2626',
    size: 9,
    allowEdgeClamping: true,
  },
  [BLIP_CATEGORIES.IMPORTANT_NPC]: {
    priority: 75,
    maxDistance: 250,
    fadeDistance: 200,
    color: '#e2e8f0',
    size: 8,
    allowEdgeClamping: false,
  },
  [BLIP_CATEGORIES.HORSE_VEHICLE]: {
    priority: 70,
    maxDistance: 200,
    fadeDistance: 150,
    color: '#78350f',
    size: 7,
    allowEdgeClamping: false,
  },
  [BLIP_CATEGORIES.ENEMY]: {
    priority: 65,
    maxDistance: 220,
    fadeDistance: 170,
    color: '#ef4444',
    size: 8,
    allowEdgeClamping: true,
  },
  [BLIP_CATEGORIES.FRIENDLY_NPC]: {
    priority: 55,
    maxDistance: 180,
    fadeDistance: 140,
    color: '#cbd5e1',
    size: 7,
    allowEdgeClamping: false,
  },
  [BLIP_CATEGORIES.SEARCH_AREA]: {
    priority: 50,
    maxDistance: 600,
    fadeDistance: 500,
    color: 'rgba(234, 179, 8, 0.25)',
    size: 12,
    allowEdgeClamping: false,
  },
  [BLIP_CATEGORIES.RANDOM_ENCOUNTER]: {
    priority: 45,
    maxDistance: 350,
    fadeDistance: 280,
    color: '#a855f7',
    size: 8,
    allowEdgeClamping: false,
  },
  [BLIP_CATEGORIES.SHOP]: {
    priority: 35,
    maxDistance: 300,
    fadeDistance: 250,
    color: '#10b981',
    size: 8,
    allowEdgeClamping: false,
  },
  [BLIP_CATEGORIES.BUILDING]: {
    priority: 30,
    maxDistance: 200,
    fadeDistance: 155,
    color: '#64748b',
    size: 6,
    allowEdgeClamping: false,
  },
  [BLIP_CATEGORIES.LANDMARK]: {
    priority: 25,
    maxDistance: 500,
    fadeDistance: 400,
    color: '#94a3b8',
    size: 7,
    allowEdgeClamping: false,
  },
  [BLIP_CATEGORIES.ANIMAL]: {
    priority: 20,
    maxDistance: 80,
    fadeDistance: 60,
    color: '#475569',
    size: 5,
    allowEdgeClamping: false,
  },
  [BLIP_CATEGORIES.REGION]: {
    priority: 15,
    maxDistance: 1200,
    fadeDistance: 1000,
    color: '#38bdf8',
    size: 6,
    allowEdgeClamping: true,
  },
  [BLIP_CATEGORIES.POI]: {
    priority: 10,
    maxDistance: 400,
    fadeDistance: 300,
    color: '#475569',
    size: 6,
    allowEdgeClamping: false,
  },
});

export class RadarBlipSystemImpl {
  constructor() {
    this.searchAreas = [];
    this.enableClustering = true;
    this.clusterThresholdPx = 12;
    this.enableDistanceFading = true;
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

  processBlips(rawBlips, playerX, playerZ, headingRad, rotationMode, centerPx, currentRangeMeters) {
    RadarBlipPool.releaseAll();
    const processedBlips = [];
    const radius = centerPx - 4;

    for (const raw of rawBlips) {
      const category = raw.category || BLIP_CATEGORIES.POI;
      const config = BLIP_CONFIGS[category] || BLIP_CONFIGS[BLIP_CATEGORIES.POI];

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

      let alpha = 1.0;
      if (this.enableDistanceFading) {
        if (pt.distanceMeters > config.maxDistance) {
          alpha = 0.0;
        } else if (pt.distanceMeters > config.fadeDistance) {
          const fadeSpan = config.maxDistance - config.fadeDistance;
          alpha = Math.max(0.0, 1.0 - (pt.distanceMeters - config.fadeDistance) / (fadeSpan || 1));
        }
      }

      const isOffScreen = distFromCenterPx > radius;

      if (alpha <= 0.01 && !config.allowEdgeClamping) {
        continue;
      }
      if (isOffScreen && !config.allowEdgeClamping) {
        continue;
      }

      const item = RadarBlipPool.acquire();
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
      item.iconType = raw.iconType || '';

      if (isOffScreen && config.allowEdgeClamping) {
        item.isClampedToEdge = true;
        const edgeAngleRad = Math.atan2(dy, dx);
        item.edgeAngleRad = edgeAngleRad;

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

    processedBlips.sort((a, b) => b.priority - a.priority);

    if (this.enableClustering) {
      this.clusterOverlappingBlips(processedBlips);
    }

    return processedBlips;
  }

  clusterOverlappingBlips(blips) {
    const thresholdPx = this.clusterThresholdPx;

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

if (typeof window !== 'undefined') {
  if (!window.__RadarBlipSystem) {
    window.__RadarBlipSystem = new RadarBlipSystemImpl();
  }
}
export const RadarBlipSystem = typeof window !== 'undefined' ? window.__RadarBlipSystem : new RadarBlipSystemImpl();
export default RadarBlipSystem;
