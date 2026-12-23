import { STATIC_ROADS, STATIC_LANDMARKS } from './StaticWorldData';
import { RegionManager } from './RegionManager';

/**
 * NavigationManager.js
 * Master Single Source of Truth Global A* Road Pathfinder and Navigation Engine.
 * Serves Radar HUD, Full World Map, Waypoint Routing, and Guiding Wind System.
 */

class NavigationManager {
  constructor() {
    this.nodes = new Map(); // nodeKey -> { x, z, neighbors: [{ nodeKey, cost, roadId }] }
    this.manualTarget = null; // { x, z, label, type }
    this.activeRoute = []; // [{ x, z }]
    this.routeDistance = 0;
    this.lastPlayerPos = { x: 0, z: 0 };
    this.lastTargetId = null;
    this.isOffRoute = false;

    this.buildGraph();
  }

  // ---------------------------------------------------------
  // 1. GRAPH BUILDER (All Road Endpoints & Intersections)
  // ---------------------------------------------------------
  buildGraph() {
    this.nodes.clear();

    const getKey = (x, z) => `${Math.round(x * 10) / 10}_${Math.round(z * 10) / 10}`;

    const addNode = (x, z) => {
      const key = getKey(x, z);
      if (!this.nodes.has(key)) {
        this.nodes.set(key, { key, x, z, neighbors: [] });
      }
      return key;
    };

    STATIC_ROADS.forEach((road) => {
      const pts = road.points;
      const roadMultiplier = road.type === 'main' ? 0.8 : road.type === 'residential' ? 1.0 : 1.2;

      for (let i = 0; i < pts.length - 1; i++) {
        const p1 = pts[i];
        const p2 = pts[i + 1];
        const k1 = addNode(p1.x, p1.z);
        const k2 = addNode(p2.x, p2.z);

        const dist = Math.sqrt((p1.x - p2.x) ** 2 + (p1.z - p2.z) ** 2);
        const cost = dist * roadMultiplier;

        const n1 = this.nodes.get(k1);
        const n2 = this.nodes.get(k2);

        n1.neighbors.push({ nodeKey: k2, cost, roadId: road.id, x: p2.x, z: p2.z });
        n2.neighbors.push({ nodeKey: k1, cost, roadId: road.id, x: p1.x, z: p1.z });
      }
    });
  }

  // ---------------------------------------------------------
  // 2. A* PATHFINDING ALGORITHM
  // ---------------------------------------------------------
  findPath(startPos, targetPos) {
    const startKey = this.findNearestNodeKey(startPos.x, startPos.z);
    const targetKey = this.findNearestNodeKey(targetPos.x, targetPos.z);

    if (!startKey || !targetKey) return [startPos, targetPos];
    if (startKey === targetKey) return [startPos, targetPos];

    const openSet = new Set([startKey]);
    const cameFrom = new Map();

    const gScore = new Map();
    gScore.set(startKey, 0);

    const fScore = new Map();
    const targetNode = this.nodes.get(targetKey);
    fScore.set(startKey, this.heuristic(this.nodes.get(startKey), targetNode));

    while (openSet.size > 0) {
      let currentKey = null;
      let lowestF = Infinity;

      for (const key of openSet) {
        const f = fScore.get(key) ?? Infinity;
        if (f < lowestF) {
          lowestF = f;
          currentKey = key;
        }
      }

      if (currentKey === targetKey) {
        // Reconstruct path
        const pathKeys = [currentKey];
        while (cameFrom.has(currentKey)) {
          currentKey = cameFrom.get(currentKey);
          pathKeys.unshift(currentKey);
        }

        const pathPoints = [startPos];
        let totalDist = 0;
        for (let i = 0; i < pathKeys.length; i++) {
          const node = this.nodes.get(pathKeys[i]);
          pathPoints.push({ x: node.x, z: node.z });
          if (i > 0) {
            const prev = this.nodes.get(pathKeys[i - 1]);
            totalDist += Math.sqrt((node.x - prev.x) ** 2 + (node.z - prev.z) ** 2);
          }
        }
        pathPoints.push(targetPos);

        this.activeRoute = pathPoints;
        this.routeDistance = totalDist;
        return pathPoints;
      }

      openSet.delete(currentKey);
      const currentNode = this.nodes.get(currentKey);

      for (const neighbor of currentNode.neighbors) {
        const neighborKey = neighbor.nodeKey;
        const neighborNode = this.nodes.get(neighborKey);
        const tentativeG = (gScore.get(currentKey) ?? Infinity) + neighbor.cost;

        if (tentativeG < (gScore.get(neighborKey) ?? Infinity)) {
          cameFrom.set(neighborKey, currentKey);
          gScore.set(neighborKey, tentativeG);
          fScore.set(neighborKey, tentativeG + this.heuristic(neighborNode, targetNode));
          openSet.add(neighborKey);
        }
      }
    }

    // Fallback if no route found
    this.activeRoute = [startPos, targetPos];
    this.routeDistance = Math.sqrt((startPos.x - targetPos.x) ** 2 + (startPos.z - targetPos.z) ** 2);
    return this.activeRoute;
  }

  heuristic(nodeA, nodeB) {
    return Math.sqrt((nodeA.x - nodeB.x) ** 2 + (nodeA.z - nodeB.z) ** 2);
  }

  findNearestNodeKey(x, z) {
    let nearest = null;
    let minDist = Infinity;

    for (const [key, node] of this.nodes.entries()) {
      const d = Math.sqrt((node.x - x) ** 2 + (node.z - z) ** 2);
      if (d < minDist) {
        minDist = d;
        nearest = key;
      }
    }
    return nearest;
  }

  // ---------------------------------------------------------
  // 3. AUTOMATIC NEAREST REGION SELECTION & STABILITY
  // ---------------------------------------------------------
  getNavigationTarget(playerPos) {
    // Only return target if manual waypoint is set
    return this.manualTarget || null;
  }

  // ---------------------------------------------------------
  // 4. LIVE NAVIGATION UPDATE (Called by Game Loop / Radar)
  // ---------------------------------------------------------
  update(playerPos) {
    this.lastPlayerPos = playerPos;
    const target = this.getNavigationTarget(playerPos);

    // Calculate/recalculate route if player moved or target changed
    const targetId = `${target.x}_${target.z}`;
    const playerMoved = Math.sqrt((playerPos.x - this.lastPlayerPos.x) ** 2 + (playerPos.z - this.lastPlayerPos.y) ** 2) > 10;

    if (targetId !== this.lastTargetId || this.activeRoute.length === 0 || playerMoved) {
      this.lastTargetId = targetId;
      this.findPath(playerPos, target);
    }

    // Check off-route status (>25m from route)
    this.isOffRoute = this.checkOffRoute(playerPos);

    return {
      target,
      route: this.activeRoute,
      distance: this.routeDistance,
      nextWaypoint: this.getNextWaypoint(playerPos),
      turnInfo: this.getTurnInfo(playerPos),
      isOffRoute: this.isOffRoute,
    };
  }

  checkOffRoute(playerPos) {
    if (this.activeRoute.length < 2) return false;
    let minDist = Infinity;
    for (const pt of this.activeRoute) {
      const d = Math.sqrt((pt.x - playerPos.x) ** 2 + (pt.z - playerPos.z) ** 2);
      if (d < minDist) minDist = d;
    }
    return minDist > 25.0;
  }

  getNextWaypoint(playerPos) {
    if (this.activeRoute.length < 2) return this.activeRoute[1] || playerPos;

    for (let i = 1; i < this.activeRoute.length; i++) {
      const pt = this.activeRoute[i];
      const d = Math.sqrt((pt.x - playerPos.x) ** 2 + (pt.z - playerPos.z) ** 2);
      if (d > 5) return pt;
    }
    return this.activeRoute[this.activeRoute.length - 1];
  }

  getTurnInfo(playerPos) {
    const nextWp = this.getNextWaypoint(playerPos);
    const distToWp = Math.sqrt((nextWp.x - playerPos.x) ** 2 + (nextWp.z - playerPos.z) ** 2);

    if (distToWp > 50) return null;

    // Calculate angle relative to current movement vector
    const dx = nextWp.x - playerPos.x;
    const dz = nextWp.z - playerPos.z;
    const angle = Math.atan2(dx, dz);

    if (angle > 0.4) return { type: 'TURN_RIGHT', distance: Math.round(distToWp) };
    if (angle < -0.4) return { type: 'TURN_LEFT', distance: Math.round(distToWp) };
    return { type: 'STRAIGHT', distance: Math.round(distToWp) };
  }

  setManualTarget(target) {
    this.manualTarget = target;
  }

  clearManualTarget() {
    this.manualTarget = null;
  }
}

export const navigationManager = new NavigationManager();
