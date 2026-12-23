/**
 * AutoRadarZoomManager.js
 * Requirements 1-8:
 * Intelligent Automatic Radar Zoom & Hysteresis System.
 * Dynamically evaluates player speed, kinematics, travel mode (on-foot, horse, vehicle),
 * region density, and navigation state to compute ideal geographic viewing range (60m - 380m).
 * Features:
 * - Anti-oscillation hysteresis threshold band (+/- 15m)
 * - Smooth lerping (0 visual snapping)
 * - Manual player zoom override cooldown (8.0s)
 */

import PredictiveTracker from '../streaming/PredictiveTracker.js';
import RegionAwarenessManager from './RegionAwarenessManager.js';
import RadarSettings from './RadarSettings.js';
import WorldMapManager from '../map/WorldMapManager.js';
import RadarManager from './RadarManager.js';

class AutoRadarZoomManagerImpl {
  constructor() {
    this.manualOverrideUntil = 0; // Timestamp when manual override expires
    this.lastTargetRange = RadarSettings.DefaultWorldRange;
    this.hysteresisThresholdMeters = 15; // Anti-oscillation buffer threshold
  }

  triggerManualOverride(durationMs = 8000) {
    this.manualOverrideUntil = performance.now() + durationMs;
  }

  isOverrideActive() {
    return performance.now() < this.manualOverrideUntil;
  }

  /**
   * Requirements 1-8: Compute ideal context-aware geographic range (Meters)
   */
  calculateTargetRange(playerPosition = null) {
    // 1. Travel Mode Base Range
    const mode = PredictiveTracker.activeVehicleMode || 'FOOT_WALK';
    const speed = PredictiveTracker.speed || 0; // m/s

    let baseRange = 160;

    switch (mode) {
      case 'FOOT_STATIONARY':
        baseRange = 60;
        break;
      case 'FOOT_WALK':
        baseRange = 80;
        break;
      case 'FOOT_RUN':
        baseRange = 110;
        break;
      case 'HORSE':
        baseRange = 180;
        break;
      case 'VEHICLE':
        baseRange = 240;
        break;
      case 'TRAIN':
        baseRange = 340;
        break;
      default:
        baseRange = 160;
        break;
    }

    // 2. High-Speed Acceleration Bonus
    if (speed > 6.0) {
      const speedBonus = (speed - 6.0) * 12.0;
      baseRange = Math.min(RadarSettings.MaximumWorldRange, baseRange + speedBonus);
    }

    // 3. Multiplayer Teammate Proximity Range Adjustment
    if (RadarManager.dynamicEntities && playerPosition) {
      for (const entity of RadarManager.dynamicEntities.values()) {
        if (entity.category === 'MULTIPLAYER_PLAYER' || entity.type === 'remote_player') {
          const dx = entity.x - (playerPosition.x || 0);
          const dz = entity.z - (playerPosition.z || 0);
          const teammateDist = Math.hypot(dx, dz);

          // If teammate is nearby (within 320m), expand range so teammate fits on map
          if (teammateDist <= 320 && teammateDist > 50) {
            const requiredRange = Math.min(RadarSettings.MaximumWorldRange, teammateDist * 1.25);
            baseRange = Math.max(baseRange, requiredRange);
          }
        }
      }
    }

    // 4. Navigation Waypoint Distance Bonus
    const activeWaypoint = WorldMapManager.waypointManager ? WorldMapManager.waypointManager.getWaypoint() : null;
    if (activeWaypoint && playerPosition) {
      const dx = activeWaypoint.x - (playerPosition.x || 0);
      const dz = activeWaypoint.z - (playerPosition.z || 0);
      const wpDist = Math.hypot(dx, dz);

      if (wpDist > 300) {
        // Expand range slightly for long distance waypoints
        baseRange = Math.min(RadarSettings.MaximumWorldRange, baseRange + 40);
      }
    }

    // 4. Region Density Adjustment (Towns slightly closer, Wilderness expanded)
    const telemetry = RegionAwarenessManager.getTelemetry();
    if (telemetry.currentBiome === 'Settlement' || telemetry.currentBiome === 'Town') {
      baseRange = Math.max(RadarSettings.MinimumWorldRange, baseRange - 15);
    } else if (telemetry.currentBiome === 'Mountain' || telemetry.currentBiome === 'Wilderness') {
      baseRange = Math.min(RadarSettings.MaximumWorldRange, baseRange + 25);
    }

    const clampedTarget = Math.max(
      RadarSettings.MinimumWorldRange,
      Math.min(RadarSettings.MaximumWorldRange, Math.round(baseRange))
    );

    // 5. Anti-Oscillation Hysteresis Band (Requirement 4)
    if (Math.abs(clampedTarget - this.lastTargetRange) > this.hysteresisThresholdMeters) {
      this.lastTargetRange = clampedTarget;
    }

    return this.lastTargetRange;
  }
}

export const AutoRadarZoomManager = new AutoRadarZoomManagerImpl();
export default AutoRadarZoomManager;
