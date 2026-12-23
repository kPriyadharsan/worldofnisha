/**
 * RadarManager.js
 * Centralized Open-World Radar Manager Architecture.
 * Integrated with:
 * - Intelligent Automatic Radar Zoom & Hysteresis System (AutoRadarZoomManager)
 * - Dynamic Physical HUD Diameter (140px - 340px)
 * - Professional Radar Orientation System (Mode 1 HEADING_UP vs Mode 2 NORTH_UP)
 * - Priority-Based Radar Blip System (17 Categories & Tiered Priorities)
 */

import RadarSettings, { ROTATION_MODES, DETAIL_TIERS } from './RadarSettings.js';
import WorldMapManager from '../../core/map/WorldMapManager.js';
import CentralizedWorldStreamingManager from '../streaming/CentralizedWorldStreamingManager.js';
import RegionAwarenessManager from './RegionAwarenessManager.js';
import RadarBlipSystem from './RadarBlipSystem.js';
import AutoRadarZoomManager from './AutoRadarZoomManager.js';
import { BLIP_CATEGORIES } from './RadarBlipSettings.js';
import { WORLD_COORDINATES } from '../map/WorldCoordinateConfig.js';

class RadarManagerSystem {
  constructor() {
    this.playerPosition = { ...WORLD_COORDINATES.VALENTINE.SPAWN };
    this.playerHeading = 0;      // Target angle in radians
    this.smoothHeadingRad = 0;  // Smooth lerped angle in radians

    // Smooth Interpolation Range State
    this.smoothRangeMeters = RadarSettings.DefaultWorldRange;

    this.waypoints = [];        // [{ id, x, z, type, label }]
    this.dynamicEntities = new Map(); // entityId -> { x, z, type, heading, color }

    this.listeners = new Set();
  }

  updatePlayerState(position, headingRad = 0) {
    if (position) {
      this.playerPosition.x = position.x ?? position[0] ?? 0;
      this.playerPosition.y = position.y ?? position[1] ?? 0;
      this.playerPosition.z = position.z ?? position[2] ?? 0;
    }
    this.playerHeading = headingRad;

    RegionAwarenessManager.updatePlayerPosition(this.playerPosition.x, this.playerPosition.z);
  }

  updateSmoothRotation(deltaTimeSeconds = 0.016) {
    const targetRad = this.playerHeading;
    const lerpSpeed = RadarSettings.rotationLerpSpeed || 8.0;

    const angleDelta = Math.atan2(Math.sin(targetRad - this.smoothHeadingRad), Math.cos(targetRad - this.smoothHeadingRad));

    if (Math.abs(angleDelta) > 0.001) {
      const step = angleDelta * Math.min(1.0, lerpSpeed * deltaTimeSeconds);
      this.smoothHeadingRad += step;

      while (this.smoothHeadingRad > Math.PI) this.smoothHeadingRad -= Math.PI * 2;
      while (this.smoothHeadingRad < -Math.PI) this.smoothHeadingRad += Math.PI * 2;
    } else {
      this.smoothHeadingRad = targetRad;
    }
  }

  /**
   * Requirements 1-8: Intelligent Auto Radar Zoom & Smooth Lerp Interpolation
   */
  updateSmoothZoom(deltaTimeSeconds = 0.016) {
    let targetRange;

    if (RadarSettings.enableAutoZoom && !AutoRadarZoomManager.isOverrideActive()) {
      targetRange = AutoRadarZoomManager.calculateTargetRange(this.playerPosition);
    } else {
      targetRange = RadarSettings.getTargetRangeMeters();
    }

    const lerpSpeed = RadarSettings.zoomLerpSpeed || 6.0;
    const diff = targetRange - this.smoothRangeMeters;

    if (Math.abs(diff) > 0.05) {
      const step = diff * Math.min(1.0, lerpSpeed * deltaTimeSeconds);
      this.smoothRangeMeters += step;

      this.smoothRangeMeters = Math.max(
        RadarSettings.minZoomLimit,
        Math.min(RadarSettings.maxZoomLimit, this.smoothRangeMeters)
      );
    } else {
      this.smoothRangeMeters = targetRange;
    }
  }

  getDetailTier() {
    const range = this.smoothRangeMeters;
    if (range <= 100) return DETAIL_TIERS.CLOSE;
    if (range <= 220) return DETAIL_TIERS.MEDIUM;
    return DETAIL_TIERS.FAR;
  }

  worldToRadarCoords(worldX, worldZ, customCenterPx = null, customRange = null) {
    const centerPx = customCenterPx !== null ? customCenterPx : RadarSettings.hudSizePx / 2;
    const rangeMeters = customRange || this.smoothRangeMeters;
    const px = this.playerPosition.x;
    const pz = this.playerPosition.z;

    const dx = worldX - px;
    const dz = worldZ - pz;

    const scale = centerPx / rangeMeters;

    if (RadarSettings.rotationMode === ROTATION_MODES.HEADING_UP) {
      const cos = Math.cos(-this.smoothHeadingRad);
      const sin = Math.sin(-this.smoothHeadingRad);

      const rx = dx * cos - dz * sin;
      const rz = dx * sin + dz * cos;

      return {
        x: centerPx + rx * scale,
        y: centerPx + rz * scale,
        distanceMeters: Math.hypot(dx, dz),
      };
    } else {
      return {
        x: centerPx + dx * scale,
        y: centerPx + dz * scale,
        distanceMeters: Math.hypot(dx, dz),
      };
    }
  }

  addWaypoint(x, z, type = 'user', label = 'Waypoint') {
    const id = `wp_${Date.now()}`;
    const wp = { id, x, z, type, label };
    this.waypoints.push(wp);
    this.notifyListeners();
    return id;
  }

  removeWaypoint(id) {
    this.waypoints = this.waypoints.filter((w) => w.id !== id);
    this.notifyListeners();
  }

  clearWaypoints() {
    this.waypoints = [];
    this.notifyListeners();
  }

  setDynamicEntity(id, entityData) {
    this.dynamicEntities.set(id, {
      id,
      x: entityData.x || 0,
      z: entityData.z || 0,
      category: entityData.category || (entityData.type === 'remote_player' ? BLIP_CATEGORIES.MULTIPLAYER_PLAYER : BLIP_CATEGORIES.FRIENDLY_NPC),
      heading: entityData.heading || 0,
      color: entityData.color,
      label: entityData.label,
    });
  }

  removeDynamicEntity(id) {
    this.dynamicEntities.delete(id);
  }

  getGeographicFeatures(rangeMeters = null, customCenterPx = null) {
    const centerPx = customCenterPx !== null ? customCenterPx : RadarSettings.hudSizePx / 2;
    const range = rangeMeters || this.smoothRangeMeters;
    const tier = this.getDetailTier();
    const px = this.playerPosition.x;
    const pz = this.playerPosition.z;

    const regionTelemetry = RegionAwarenessManager.getTelemetry();

    // 1. Gather raw blips from landmarks, waypoints, dynamic entities
    const rawBlips = [];

    // Active Waypoint
    const activeWaypoint = this.waypoints[0] || (WorldMapManager.waypointManager ? WorldMapManager.waypointManager.getWaypoint() : null);
    if (activeWaypoint) {
      rawBlips.push({
        id: 'active_waypoint',
        category: BLIP_CATEGORIES.WAYPOINT,
        x: activeWaypoint.x,
        z: activeWaypoint.z,
        label: 'Destination Waypoint',
      });
    }

    // Nearby Region Direction Indicators
    const regions = WorldMapManager.regionManager ? WorldMapManager.regionManager.getAllRegions() : [];
    for (const reg of regions) {
      if (reg.bounds) {
        const cx = (reg.bounds.minX + reg.bounds.maxX) / 2;
        const cz = (reg.bounds.minZ + reg.bounds.maxZ) / 2;
        const dist = Math.hypot(cx - px, cz - pz);

        if (dist > range * 0.4 && dist < 1200) {
          rawBlips.push({
            id: `region_${reg.id}`,
            category: BLIP_CATEGORIES.REGION,
            x: cx,
            z: cz,
            label: reg.name,
            color: '#38bdf8',
          });
        }
      }
    }

    // Dynamic Entities (Multiplayer players, horses, NPCs)
    for (const entity of this.dynamicEntities.values()) {
      rawBlips.push({
        id: entity.id,
        category: entity.category || BLIP_CATEGORIES.FRIENDLY_NPC,
        x: entity.x,
        z: entity.z,
        color: entity.color,
        label: entity.label,
      });
    }

    // World Landmarks & Buildings
    const landmarks = (WorldMapManager.landmarks || []).filter((lm) => {
      const dx = lm.x - px;
      const dz = lm.z - pz;
      const distSq = dx * dx + dz * dz;
      if (distSq > range * range * 1.8) return false;

      const priorityMult = RegionAwarenessManager.getFeaturePriorityMultiplier(lm);
      if (priorityMult < 0.6 && tier === DETAIL_TIERS.FAR) return false;

      if (tier === DETAIL_TIERS.FAR) {
        return lm.type === 'settlement' || lm.type === 'town' || lm.isMajor === true;
      }
      return true;
    });

    for (const lm of landmarks) {
      const cat = lm.type === 'shop' ? BLIP_CATEGORIES.SHOP : BLIP_CATEGORIES.LANDMARK;
      rawBlips.push({
        id: lm.id || `lm_${lm.x}_${lm.z}`,
        category: cat,
        x: lm.x,
        z: lm.z,
        label: lm.name || lm.label,
        iconType: lm.iconType,
      });
    }

    // Filter Road Network
    const roads = (WorldMapManager.roadSegments || []).filter((rd) => {
      const dx = rd.x - px;
      const dz = rd.z - pz;
      const distSq = dx * dx + dz * dz;
      if (distSq > range * range * 2.0) return false;

      const priorityMult = RegionAwarenessManager.getFeaturePriorityMultiplier(rd);
      if (priorityMult < 0.6 && tier === DETAIL_TIERS.FAR) return false;

      if (tier === DETAIL_TIERS.FAR) {
        return rd.type === 'highway' || rd.type === 'main_street' || rd.isMajor === true;
      }
      return true;
    });

    // Process blips with RadarBlipSystem using dynamic centerPx
    const processedBlips = RadarBlipSystem.processBlips(
      rawBlips,
      px,
      pz,
      this.smoothHeadingRad || 0,
      RadarSettings.rotationMode,
      centerPx,
      range
    );
    const searchAreas = RadarBlipSystem.searchAreas;

    return { landmarks, roads, tier, regionTelemetry, processedBlips, searchAreas };
  }

  handleTeleportOrFastTravel(targetX, targetY, targetZ) {
    this.playerPosition = { x: targetX, y: targetY, z: targetZ };
    CentralizedWorldStreamingManager.teleportPlayer(targetX, targetY, targetZ);
    this.notifyListeners();
  }

  getStreamingTelemetry() {
    const regionTelemetry = RegionAwarenessManager.getTelemetry();
    const px = this.playerPosition.x;
    const pz = this.playerPosition.z;
    const radarRange = this.smoothRangeMeters;

    const regions = WorldMapManager.regionManager ? WorldMapManager.regionManager.getAllRegions() : [];
    const visibleRegions = regions
      .filter((reg) => {
        if (!reg.bounds) return false;
        const cx = (reg.bounds.minX + reg.bounds.maxX) / 2;
        const cz = (reg.bounds.minZ + reg.bounds.maxZ) / 2;
        return Math.hypot(cx - px, cz - pz) <= radarRange * 1.5;
      })
      .map((r) => r.name);

    return {
      radarRange: Math.round(this.smoothRangeMeters),
      streamingRange: CentralizedWorldStreamingManager.getStreamingRange(),
      preloadRange: CentralizedWorldStreamingManager.getPreloadRange(),
      currentRegion: regionTelemetry.currentRegionName,
      biome: regionTelemetry.currentBiome,
      visibleRadarRegions: visibleRegions,
      loadedCellCount: CentralizedWorldStreamingManager.getLoadedCellCount(),
    };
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
        console.error('Error in RadarManager listener:', err);
      }
    }
  }
}

export const RadarManager = new RadarManagerSystem();
export default RadarManager;
