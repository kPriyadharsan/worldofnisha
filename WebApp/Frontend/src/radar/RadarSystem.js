/**
 * RadarSystem.js
 * Adapter system that runs inside the GameRuntime loop to compute projection matrices
 * and populate the presentation-ready RadarRenderModel.
 */

import { RadarState } from './RadarState.js';
import { RadarBlipSystem, BLIP_CATEGORIES } from './RadarBlipSystem.js';
import { RadarZoomSystem } from './RadarZoomSystem.js';
import { RadarProjection } from './RadarProjection.js';
import { RadarRenderModel } from './RadarRenderModel.js';
import { WorldMapManager } from '../core/map/WorldMapManager.js';
import { RegionState } from '../world/regions/RegionState.js';
import { RegionRegistry } from '../world/regions/RegionRegistry.js';

export class RadarSystem {
  constructor(runtime) {
    this.name = 'RadarSystem';
    this.priority = 30; // Runs after simulation updates
    this.runtime = runtime;
    this.trackedEntities = new Map();
  }

  async init() {
    console.log('[RadarSystem 2.0] Decoupled presentation system initialized.');

    // 1. Ingest static landmarks from WorldMapManager
    this._ingestLandmarks();

    // 2. Subscribe to dynamic entities (multiplayer players, NPCs) via EventBus
    this.runtime.eventBus.on('entity:spawned', (entity) => {
      if (entity.type === 'player' || entity.type === 'npc' || entity.type === 'remote_player') {
        this.trackedEntities.set(entity.id, {
          id: entity.id,
          type: entity.type,
          position: entity.position || { x: 0, y: 0, z: 0 },
          name: entity.name,
          color: entity.components?.renderColor
        });
      }
    });

    this.runtime.eventBus.on('entity:despawned', (entityId) => {
      this.trackedEntities.delete(entityId);
    });
  }

  _ingestLandmarks() {
    const landmarks = WorldMapManager.landmarkRegistry.getAllLandmarks();
    for (const lm of landmarks) {
      this.trackedEntities.set(`landmark_${lm.id}`, {
        id: lm.id,
        type: 'landmark',
        category: lm.type === 'shop' ? BLIP_CATEGORIES.SHOP : BLIP_CATEGORIES.LANDMARK,
        position: { x: lm.x, y: lm.y, z: lm.z },
        name: lm.name,
        iconType: lm.iconType
      });
    }
  }

  update(deltaTime) {
    if (this.trackedEntities.size === 0) {
      this._ingestLandmarks();
    }

    // 1. Ingest PlayerState from GameState
    const position = this.runtime.gameState.get('player.position');
    const rotationY = this.runtime.gameState.get('player.rotationY');
    const speed = this.runtime.gameState.get('player.speed') || 0;
    const isMounted = this.runtime.gameState.get('player.isMounted');

    if (!position) return;

    // Update player state parameters in RadarState
    RadarState.playerPosition.x = position.x;
    RadarState.playerPosition.y = position.y;
    RadarState.playerPosition.z = position.z;
    RadarState.playerHeading = rotationY || 0;

    // Handle smooth orientation updates
    const targetRad = RadarState.playerHeading;
    const rotSpeed = 8.0;
    const angleDelta = Math.atan2(Math.sin(targetRad - RadarState.smoothHeadingRad), Math.cos(targetRad - RadarState.smoothHeadingRad));
    if (Math.abs(angleDelta) > 0.001) {
      RadarState.smoothHeadingRad += angleDelta * Math.min(1.0, rotSpeed * deltaTime);
    } else {
      RadarState.smoothHeadingRad = targetRad;
    }

    // 2. Drive dynamic range computations using RadarZoomSystem
    const mode = isMounted ? 'HORSE' : (speed > 4.5 ? 'FOOT_RUN' : (speed > 0.1 ? 'FOOT_WALK' : 'FOOT_STATIONARY'));
    
    // Collect teammate position inputs for zoom scaling
    const teammates = [];
    for (const entity of this.trackedEntities.values()) {
      if (entity.type === 'remote_player') {
        teammates.push({ x: entity.position.x, z: entity.position.z });
      }
    }

    // Waypoints and Navigation State synchronization
    const activeWaypoint = WorldMapManager.waypointManager ? WorldMapManager.waypointManager.getWaypoint() : null;
    RadarState.waypoint = activeWaypoint;

    const navSystem = WorldMapManager.navigationSystem;
    if (navSystem) {
      const navState = navSystem.getNavigationState();
      RadarState.nextTurn = navState.nextTurn;
      RadarState.distanceToNextTurn = navState.distanceToNextTurn;
      RadarState.remainingDistance = navState.remainingDistance;
      RadarState.routeStatus = navState.routeStatus;
    } else {
      RadarState.nextTurn = null;
      RadarState.distanceToNextTurn = 0;
      RadarState.remainingDistance = 0;
      RadarState.routeStatus = 'NONE';
    }

    // Region telemetry
    const region = RegionState.currentRegion;
    RadarState.activeRegionName = region ? region.name : 'Wilderness';
    const regionTelemetry = { currentBiome: region ? region.biome : 'countryside' };

    RadarZoomSystem.calculateTargetRange(
      RadarState.playerPosition,
      speed,
      mode,
      teammates,
      activeWaypoint,
      regionTelemetry
    );
    RadarZoomSystem.updateSmoothZoom(deltaTime);

    // 3. Collect Raw Blips
    const rawBlips = [];

    // Local Waypoint
    if (activeWaypoint) {
      rawBlips.push({
        id: 'active_waypoint',
        category: BLIP_CATEGORIES.WAYPOINT,
        x: activeWaypoint.x,
        z: activeWaypoint.z,
        label: 'Destination Waypoint'
      });
    }

    // Nearby region markers
    const regions = RegionRegistry.getAll();
    const currentRangeMeters = RadarState.smoothRangeMeters;
    for (const r of regions) {
      if (r.bounds) {
        const cx = (r.bounds.minX + r.bounds.maxX) / 2;
        const cz = (r.bounds.minZ + r.bounds.maxZ) / 2;
        const dist = Math.hypot(cx - position.x, cz - position.z);
        if (dist > currentRangeMeters * 0.4 && dist < 1200) {
          rawBlips.push({
            id: `region_${r.id}`,
            category: BLIP_CATEGORIES.REGION,
            x: cx,
            z: cz,
            label: r.name,
            color: '#38bdf8'
          });
        }
      }
    }

    // Tracked entity blips (NPCs, Remote players, Landmarks)
    for (const entity of this.trackedEntities.values()) {
      if (entity.type === 'landmark') {
        const dx = entity.position.x - position.x;
        const dz = entity.position.z - position.z;
        const distSq = dx * dx + dz * dz;

        // Skip distant landmarks
        if (distSq > currentRangeMeters * currentRangeMeters * 1.8) continue;

        rawBlips.push({
          id: entity.id,
          category: entity.category,
          x: entity.position.x,
          z: entity.position.z,
          label: entity.name,
          iconType: entity.iconType
        });
      } else {
        // NPCs and Remote Players
        const category = entity.type === 'remote_player' ? BLIP_CATEGORIES.MULTIPLAYER_PLAYER : BLIP_CATEGORIES.FRIENDLY_NPC;
        rawBlips.push({
          id: entity.id,
          category,
          x: entity.position.x,
          z: entity.position.z,
          label: entity.name,
          color: entity.color
        });
      }
    }

    // Process blips through RadarBlipSystem
    const centerPx = RadarState.hudSizePx / 2;
    const processedBlips = RadarBlipSystem.processBlips(
      rawBlips,
      position.x,
      position.z,
      RadarState.smoothHeadingRad,
      RadarState.rotationMode,
      centerPx,
      currentRangeMeters
    );

    // 4. Project roads and regions for rendering
    const projectedRoads = [];
    const roads = WorldMapManager.roadNetwork.getAllEdges();
    for (const road of roads) {
      const distSourceSq = (road.source.x - position.x) ** 2 + (road.source.z - position.z) ** 2;
      const distTargetSq = (road.target.x - position.x) ** 2 + (road.target.z - position.z) ** 2;
      const radarMaxSq = currentRangeMeters * currentRangeMeters * 2.5;

      if (distSourceSq <= radarMaxSq || distTargetSq <= radarMaxSq) {
        const p1 = RadarProjection.worldToRadarCoords(
          road.source.x,
          road.source.z,
          position.x,
          position.z,
          RadarState.smoothHeadingRad,
          RadarState.rotationMode,
          centerPx,
          currentRangeMeters
        );
        const p2 = RadarProjection.worldToRadarCoords(
          road.target.x,
          road.target.z,
          position.x,
          position.z,
          RadarState.smoothHeadingRad,
          RadarState.rotationMode,
          centerPx,
          currentRangeMeters
        );
        projectedRoads.push({
          x1: p1.x,
          y1: p1.y,
          x2: p2.x,
          y2: p2.y,
          type: road.type || 'dirt'
        });
      }
    }

    const projectedRegions = [];
    for (const r of regions) {
      if (r.bounds) {
        const p1 = RadarProjection.worldToRadarCoords(r.bounds.minX, r.bounds.minZ, position.x, position.z, RadarState.smoothHeadingRad, RadarState.rotationMode, centerPx, currentRangeMeters);
        const p2 = RadarProjection.worldToRadarCoords(r.bounds.maxX, r.bounds.maxZ, position.x, position.z, RadarState.smoothHeadingRad, RadarState.rotationMode, centerPx, currentRangeMeters);
        projectedRegions.push({
          name: r.name,
          bounds: {
            x1: p1.x,
            y1: p1.y,
            w: p2.x - p1.x,
            h: p2.y - p1.y
          }
        });
      }
    }

    // Project active search areas
    const projectedSearchAreas = [];
    for (const sa of RadarBlipSystem.searchAreas) {
      const pt = RadarProjection.worldToRadarCoords(sa.x, sa.z, position.x, position.z, RadarState.smoothHeadingRad, RadarState.rotationMode, centerPx, currentRangeMeters);
      const radiusPx = (sa.radiusMeters * centerPx) / currentRangeMeters;
      projectedSearchAreas.push({
        x: pt.x,
        y: pt.y,
        radiusPx,
        color: sa.color
      });
    }

    // Project active navigation route path segments
    const projectedRoute = [];
    const route = WorldMapManager.routeManager ? WorldMapManager.routeManager.getCurrentRoute() : null;
    if (route && route.length >= 2) {
      for (let i = 0; i < route.length - 1; i++) {
        // Only project segments if at least one end is relatively close to prevent calculating distant offscreen segments
        const distSourceSq = (route[i].x - position.x) ** 2 + (route[i].z - position.z) ** 2;
        const distTargetSq = (route[i + 1].x - position.x) ** 2 + (route[i + 1].z - position.z) ** 2;
        const maxRangeSq = currentRangeMeters * currentRangeMeters * 2.5;

        if (distSourceSq <= maxRangeSq || distTargetSq <= maxRangeSq) {
          const p1 = RadarProjection.worldToRadarCoords(
            route[i].x,
            route[i].z,
            position.x,
            position.z,
            RadarState.smoothHeadingRad,
            RadarState.rotationMode,
            centerPx,
            currentRangeMeters
          );
          const p2 = RadarProjection.worldToRadarCoords(
            route[i + 1].x,
            route[i + 1].z,
            position.x,
            position.z,
            RadarState.smoothHeadingRad,
            RadarState.rotationMode,
            centerPx,
            currentRangeMeters
          );
          projectedRoute.push({
            x1: p1.x,
            y1: p1.y,
            x2: p2.x,
            y2: p2.y
          });
        }
      }
    }

    // Update presentation RenderModel
    RadarRenderModel.update(
      projectedRoads,
      projectedRegions,
      processedBlips,
      projectedSearchAreas,
      projectedRoute
    );

    // Save active state to game state for fallback or diagnostic UI
    this.runtime.gameState.set('radarData', {
      blips: processedBlips.map(b => ({
        id: b.id,
        type: b.category.toLowerCase(),
        dx: b.radarX - centerPx,
        dz: b.radarY - centerPx,
        name: b.label
      })),
      rotation: RadarState.smoothHeadingRad,
      activeRegion: RadarState.activeRegionName,
      playerCoords: position
    });
  }

  async destroy() {
    this.trackedEntities.clear();
  }
}

export default RadarSystem;
