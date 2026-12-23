/**
 * NavigationSystem.js
 * Central coordinator managing pathfinding state, ETA tracking, off-route detection, and turn guidance cues.
 */

import NavigationGraph from './NavigationGraph.js';
import RouteSolver from './RouteSolver.js';

export class NavigationSystem {
  constructor(runtime) {
    this.name = 'NavigationSystem';
    this.priority = 25; // Run after simulation, before radar
    this.runtime = runtime;

    this.graph = new NavigationGraph();
    this.destination = null; // { x, z, type, name }
    this.activeRoute = null; // [{ x, z }]
    
    // Navigation State Parameters
    this.currentRegionId = null;
    this.nextRegionId = null;
    this.routeStatus = 'NONE'; // 'NONE' | 'CALCULATING' | 'ACTIVE' | 'OFF_ROUTE' | 'ARRIVED'
    this.remainingDistance = 0;
    this.distanceToNextTurn = 0;
    this.nextTurn = null; // 'STRAIGHT' | 'LEFT' | 'RIGHT' | 'SLIGHT_LEFT' | 'SLIGHT_RIGHT' | 'U_TURN' | 'DESTINATION'

    // Internal trackers
    this.currentSegmentIndex = 0;
    this.lastRecalcTime = 0;
    this.offRouteStartTime = 0;
    this.lastPlayerRoutePos = null;
  }

  async init(runtime) {
    console.log('[NavigationSystem] Initializing unified routing engine.');
    const staticData = await import('../../core/map/StaticWorldData.js');
    this.graph.initialize(staticData.STATIC_ROADS || []);
  }

  setWaypoint(x, z, type = 'CUSTOM', name = 'Waypoint') {
    this.destination = { x, z, type, name };
    this.routeStatus = 'CALCULATING';
    this.runtime.eventBus.emit('navigation:destination-selected', this.destination);

    this.recalculateRoute();
  }

  clearWaypoint() {
    this.destination = null;
    this.activeRoute = null;
    this.routeStatus = 'NONE';
    this.remainingDistance = 0;
    this.distanceToNextTurn = 0;
    this.nextTurn = null;
    this.currentSegmentIndex = 0;

    this.runtime.eventBus.emit('navigation:route-cancelled');
  }

  recalculateRoute() {
    if (!this.destination) return;

    const pos = this.runtime.gameState.get('player.position');
    if (!pos) return;

    const startX = pos.x;
    const startZ = pos.z;

    this.activeRoute = RouteSolver.solve(
      this.graph,
      startX,
      startZ,
      this.destination.x,
      this.destination.z
    );

    this.routeStatus = 'ACTIVE';
    this.currentSegmentIndex = 0;
    this.offRouteStartTime = 0;
    this.lastRecalcTime = performance.now();
    this.lastPlayerRoutePos = { x: startX, z: startZ };

    this.runtime.eventBus.emit('navigation:route-calculated', {
      route: this.activeRoute,
      destination: this.destination
    });
  }

  update(deltaTime) {
    if (this.routeStatus === 'NONE' || !this.destination || !this.activeRoute) return;

    const pos = this.runtime.gameState.get('player.position');
    if (!pos) return;

    const px = pos.x;
    const pz = pos.z;

    // 1. Verify arrival threshold (10.0m)
    const distToDest = Math.hypot(this.destination.x - px, this.destination.z - pz);
    if (distToDest < 10.0) {
      this.routeStatus = 'ARRIVED';
      this.runtime.eventBus.emit('navigation:destination-reached', this.destination);
      this.clearWaypoint();
      return;
    }

    // 2. Off-Route Detection (threshold: 30.0m)
    const isOff = this._checkOffRoute(px, pz, this.activeRoute);
    const now = performance.now();

    if (isOff) {
      if (this.routeStatus !== 'OFF_ROUTE') {
        this.routeStatus = 'OFF_ROUTE';
        this.offRouteStartTime = now;
        this.runtime.eventBus.emit('navigation:off-route');
      }

      // Re-route automatically after a 2-second debounce cooldown
      if (now - this.offRouteStartTime > 2000 && now - this.lastRecalcTime > 3000) {
        this.recalculateRoute();
      }
      return;
    } else {
      if (this.routeStatus === 'OFF_ROUTE') {
        this.routeStatus = 'ACTIVE';
        this.offRouteStartTime = 0;
      }
    }

    // 3. Track progress along segments and update ETA/Turn cues
    this._updateProgress(px, pz);
  }

  _updateProgress(px, pz) {
    const route = this.activeRoute;
    if (!route || route.length < 2) return;

    let closestIndex = this.currentSegmentIndex;
    let minDist = Infinity;

    const searchStart = Math.max(0, this.currentSegmentIndex - 1);
    const searchEnd = Math.min(route.length - 2, this.currentSegmentIndex + 2);

    for (let i = searchStart; i <= searchEnd; i++) {
      const dist = this._getPointToSegmentDistance({ x: px, z: pz }, route[i], route[i + 1]);
      if (dist < minDist) {
        minDist = dist;
        closestIndex = i;
      }
    }

    this.currentSegmentIndex = closestIndex;

    // Remaining Distance Calculation
    let remDist = Math.hypot(route[closestIndex + 1].x - px, route[closestIndex + 1].z - pz);
    for (let i = closestIndex + 1; i < route.length - 1; i++) {
      remDist += Math.hypot(route[i + 1].x - route[i].x, route[i + 1].z - route[i].z);
    }
    this.remainingDistance = remDist;

    // Calculate Turn Guidance deflect indicators
    const turnInfo = this._calculateNextTurn(route, closestIndex, px, pz);
    this.nextTurn = turnInfo.type;
    this.distanceToNextTurn = turnInfo.distance;
  }

  _calculateNextTurn(route, currentIndex, px, pz) {
    if (!route || currentIndex >= route.length - 2) {
      return { type: 'DESTINATION', distance: 0 };
    }

    const p1 = route[currentIndex];
    const p2 = route[currentIndex + 1];
    const p3 = route[currentIndex + 2];

    const dx1 = p2.x - p1.x;
    const dz1 = p2.z - p1.z;
    const dx2 = p3.x - p2.x;
    const dz2 = p3.z - p2.z;

    const angle1 = Math.atan2(dz1, dx1);
    const angle2 = Math.atan2(dz2, dx2);

    let angleDiff = angle2 - angle1;
    while (angleDiff > Math.PI) angleDiff -= Math.PI * 2;
    while (angleDiff < -Math.PI) angleDiff += Math.PI * 2;

    const deg = (angleDiff * 180) / Math.PI;

    let type = 'STRAIGHT';
    if (deg > 60) type = 'RIGHT';
    else if (deg > 20) type = 'SLIGHT_RIGHT';
    else if (deg < -60) type = 'LEFT';
    else if (deg < -20) type = 'SLIGHT_LEFT';

    const distToTurn = Math.hypot(p2.x - px, p2.z - pz);

    return { type, distance: distToTurn };
  }

  _checkOffRoute(px, pz, route) {
    if (!route || route.length < 2) return false;

    let minDistance = Infinity;
    for (let i = 0; i < route.length - 1; i++) {
      const dist = this._getPointToSegmentDistance({ x: px, z: pz }, route[i], route[i + 1]);
      if (dist < minDistance) {
        minDistance = dist;
      }
    }
    return minDistance > 30.0;
  }

  _getPointToSegmentDistance(p, p1, p2) {
    const dx = p2.x - p1.x;
    const dz = p2.z - p1.z;
    if (dx === 0 && dz === 0) {
      return Math.hypot(p.x - p1.x, p.z - p1.z);
    }

    const t = ((p.x - p1.x) * dx + (p.z - p1.z) * dz) / (dx * dx + dz * dz);
    const clampedT = Math.max(0, Math.min(1, t));
    const projX = p1.x + clampedT * dx;
    const projZ = p1.z + clampedT * dz;
    return Math.hypot(p.x - projX, p.z - projZ);
  }

  getCurrentRoute() {
    return this.activeRoute;
  }

  getWaypoint() {
    return this.destination;
  }

  getNavigationState() {
    return {
      destination: this.destination,
      activeRoute: this.activeRoute,
      routeStatus: this.routeStatus,
      remainingDistance: this.remainingDistance,
      distanceToNextTurn: this.distanceToNextTurn,
      nextTurn: this.nextTurn
    };
  }
}

export default NavigationSystem;
