/**
 * RoutePredictor.js
 * Requirement 7: Intelligent Road, Railway & Waypoint Navigation Route Predictor.
 * Predicts upcoming spatial cells along roads, paths, and navigation routes ahead of player trajectory.
 */

import { STATIC_ROADS } from '../map/StaticWorldData.js';
import WorldPartitionGrid from './WorldPartitionGrid.js';
import PredictiveTracker from './PredictiveTracker.js';

class RoutePredictorManager {
  constructor() {
    this.activePredictedCells = new Set();
    this.lastMatchTime = 0;
  }

  /**
   * Predict upcoming cells along active road networks or routes (Requirement 7)
   */
  predictUpcomingRouteCells(lookaheadMeters = 250) {
    const playerPos = PredictiveTracker.currentPos;
    const heading = PredictiveTracker.headingDir;

    const predictedCellKeys = new Set();

    if (!Array.isArray(STATIC_ROADS)) return Array.from(predictedCellKeys);

    // 1. Search for nearby road segments matching player direction
    for (const road of STATIC_ROADS) {
      const rx = road.x || road.start?.[0] || 0;
      const rz = road.z || road.start?.[1] || 0;
      const dist = Math.hypot(rx - playerPos.x, rz - playerPos.z);

      // Only check roads within lookahead range
      if (dist <= lookaheadMeters + 100) {
        const dx = rx - playerPos.x;
        const dz = rz - playerPos.z;
        const roadDist = Math.hypot(dx, dz) || 1;

        // Dot product between player heading and vector to road node
        const dot = heading.x * (dx / roadDist) + heading.z * (dz / roadDist);

        // If road node lies in front of player (dot > 0.2)
        if (dot > 0.2) {
          const { cellX, cellZ } = WorldPartitionGrid.worldToCellCoords(rx, rz);
          const cellKey = WorldPartitionGrid.getCellKey(cellX, cellZ);
          predictedCellKeys.add(cellKey);

          // Also include neighboring spatial cells along road segment
          const neighbors = [
            { cx: cellX + 1, cz: cellZ },
            { cx: cellX - 1, cz: cellZ },
            { cx: cellX, cz: cellZ + 1 },
            { cx: cellX, cz: cellZ - 1 },
          ];
          for (const n of neighbors) {
            predictedCellKeys.add(WorldPartitionGrid.getCellKey(n.cx, n.cz));
          }
        }
      }
    }

    this.activePredictedCells = predictedCellKeys;
    return Array.from(predictedCellKeys);
  }

  getPredictedCellKeys() {
    return Array.from(this.activePredictedCells);
  }
}

export const RoutePredictor = new RoutePredictorManager();
export default RoutePredictor;
