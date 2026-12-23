/**
 * WorldMapManager.js
 * The core facade for all map-related data tracking.
 * It integrates the RegionManager, RoadNetwork, LandmarkRegistry, etc.
 * Provides a clean data-layer for the Radar and Main Map UI to consume.
 */

import { RegionManager } from './RegionManager.js';
import { RoadNetwork } from './RoadNetwork.js';
import { LandmarkRegistry } from './LandmarkRegistry.js';
import { DiscoveryManager } from './DiscoveryManager.js';
import { WaypointManager } from './WaypointManager.js';
import { RouteManager } from './RouteManager.js';
import { PlayerMapTracker } from './PlayerMapTracker.js';
import { STATIC_LANDMARKS, STATIC_ROADS } from './StaticWorldData.js';

class WorldMapManagerImpl {
  constructor() {
    this.isInitialized = false;
    this.navigationSystem = null;

    // Instantiate sub-managers
    this.regionManager = new RegionManager();
    this.roadNetwork = new RoadNetwork();
    this.landmarkRegistry = new LandmarkRegistry();
    this.discoveryManager = new DiscoveryManager();
    this.waypointManager = new WaypointManager();
    this.routeManager = new RouteManager(this.roadNetwork);
    
    this.playerTracker = new PlayerMapTracker(this.regionManager, this.discoveryManager);

    // Immediately initialize with default static world data
    this.initialize(STATIC_LANDMARKS, STATIC_ROADS);
  }

  /**
   * Called to parse the world layout. Can be called again if map data changes.
   */
  initialize(placedObjects, placedRoads) {
    this.roadNetwork.initialize(placedRoads);
    this.landmarkRegistry.initialize(placedObjects);
    this.isInitialized = true;

    console.log(`[WorldMapManager] Initialized with ${this.landmarkRegistry.getAllLandmarks().length} landmarks and ${this.roadNetwork.getAllEdges().length} road segments.`);
  }

  /**
   * Updates the player tracker from the game loop.
   */
  updatePlayer(x, z, rotY) {
    this.playerTracker.updatePosition(x, z, rotY);

    // Auto-discover nearby landmarks
    const landmarks = this.landmarkRegistry.getAllLandmarks();
    const discoveryRadiusSq = 50 * 50; // 50 units radius

    for (const lm of landmarks) {
      if (!this.discoveryManager.isLandmarkDiscovered(lm.id)) {
        const dx = lm.x - x;
        const dz = lm.z - z;
        if (dx * dx + dz * dz <= discoveryRadiusSq) {
          const isNew = this.discoveryManager.discoverLandmark(lm.id);
          if (isNew) {
            console.log(`Discovered location: ${lm.name}`);
          }
        }
      }
    }
  }

  /**
   * Main query for the radar UI. Returns only data near the player.
   */
  getRadarData(radius = 100) {
    if (!this.isInitialized) return null;

    this._updateRouteIfNeeded();

    const playerPos = this.playerTracker.getPosition();
    const radiusSq = radius * radius;

    // Filter landmarks within radius
    const nearbyLandmarks = this.landmarkRegistry.getAllLandmarks().filter(lm => {
      const dx = lm.x - playerPos.x;
      const dz = lm.z - playerPos.z;
      return (dx * dx + dz * dz) <= radiusSq;
    });

    // Filter roads within radius (if any segment node is near)
    const nearbyRoads = this.roadNetwork.getAllEdges().filter(edge => {
      // Simplified: check if source or target node is near
      const dx1 = edge.source.x - playerPos.x;
      const dz1 = edge.source.z - playerPos.z;
      const dx2 = edge.target.x - playerPos.x;
      const dz2 = edge.target.z - playerPos.z;
      
      // If either end is in radius, include it
      return (dx1 * dx1 + dz1 * dz1) <= radiusSq || (dx2 * dx2 + dz2 * dz2) <= radiusSq;
    });

    return {
      player: {
        x: playerPos.x,
        z: playerPos.z,
        rotation: this.playerTracker.getRotation(),
        region: this.playerTracker.getCurrentRegion()
      },
      landmarks: nearbyLandmarks,
      roads: nearbyRoads,
      regions: this.regionManager.getAllRegions(),
      waypoint: this.navigationSystem ? this.navigationSystem.getWaypoint() : this.waypointManager.getWaypoint(),
      route: this.navigationSystem ? this.navigationSystem.getCurrentRoute() : this.routeManager.getCurrentRoute()
    };
  }

  /**
   * Main query for the full-screen map. Returns everything.
   */
  getFullMapData() {
    if (!this.isInitialized) return null;

    this._updateRouteIfNeeded();

    return {
      player: {
        x: this.playerTracker.getPosition().x,
        z: this.playerTracker.getPosition().z,
        rotation: this.playerTracker.getRotation(),
        region: this.playerTracker.getCurrentRegion()
      },
      landmarks: this.landmarkRegistry.getAllLandmarks(),
      roads: this.roadNetwork.getAllEdges(),
      regions: this.regionManager.getAllRegions(),
      waypoint: this.navigationSystem ? this.navigationSystem.getWaypoint() : this.waypointManager.getWaypoint(),
      route: this.navigationSystem ? this.navigationSystem.getCurrentRoute() : this.routeManager.getCurrentRoute(),
      discoveredLandmarks: Array.from(this.discoveryManager.discoveredLandmarks)
    };
  }

  registerNavigationSystem(navSystem) {
    this.navigationSystem = navSystem;
  }

  setWaypoint(x, z, destinationId = null) {
    if (this.navigationSystem) {
      this.navigationSystem.setWaypoint(x, z, 'CUSTOM', destinationId || 'Waypoint');
    } else {
      this.waypointManager.setWaypoint(x, z, destinationId);

      const px = this.playerTracker.getPosition().x;
      const pz = this.playerTracker.getPosition().z;
      this.routeManager.calculateRoute(px, pz, x, z);
      this.lastRouteCalcTime = performance.now();
      this.lastPlayerRoutePos = { x: px, z: pz };
    }
  }

  clearWaypoint() {
    if (this.navigationSystem) {
      this.navigationSystem.clearWaypoint();
    } else {
      this.waypointManager.clearWaypoint();
      this.routeManager.clearRoute();
    }
  }

  _updateRouteIfNeeded() {
    if (this.navigationSystem) return; // Managed by NavigationSystem update loop

    const waypoint = this.waypointManager.getWaypoint();
    if (!waypoint) {
      this.routeManager.clearRoute();
      return;
    }

    const px = this.playerTracker.getPosition().x;
    const pz = this.playerTracker.getPosition().z;
    const now = performance.now();
    const timeSinceLastCalc = now - (this.lastRouteCalcTime || 0);

    let shouldRecalc = false;
    if (!this.lastPlayerRoutePos) {
      shouldRecalc = true;
    } else {
      const distMovedSq = (px - this.lastPlayerRoutePos.x) ** 2 + (pz - this.lastPlayerRoutePos.z) ** 2;
      if (distMovedSq > 25 && timeSinceLastCalc > 500) {
        shouldRecalc = true;
      }
    }

    if (shouldRecalc) {
      this.routeManager.calculateRoute(px, pz, waypoint.x, waypoint.z);
      this.lastRouteCalcTime = now;
      this.lastPlayerRoutePos = { x: px, z: pz };
    }
  }
}

// Export a singleton instance
export const WorldMapManager = new WorldMapManagerImpl();
export default WorldMapManager;
