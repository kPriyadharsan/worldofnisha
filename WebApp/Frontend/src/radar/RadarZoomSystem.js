/**
 * RadarZoomSystem.js
 * Computes context-aware geographic radar zoom range (speed influence, teammate proximity, region density).
 * Includes manual zoom override timers and anti-oscillation hysteresis band.
 */

import RadarState from './RadarState.js';

export class RadarZoomSystemImpl {
  constructor() {
    this.manualOverrideUntil = 0;
    this.lastTargetRange = 160;
    this.hysteresisThresholdMeters = 15;
  }

  triggerManualOverride(durationMs = 8000) {
    this.manualOverrideUntil = performance.now() + durationMs;
  }

  isOverrideActive() {
    return performance.now() < this.manualOverrideUntil;
  }

  /**
   * Computes the target viewing range in meters
   * @param {object} playerPosition - { x, z }
   * @param {number} speed - current player velocity in m/s
   * @param {string} mode - 'FOOT_STATIONARY' | 'FOOT_WALK' | 'FOOT_RUN' | 'HORSE' | 'VEHICLE' | 'TRAIN'
   * @param {Array} teammates - [{ x, z }]
   * @param {object} activeWaypoint - { x, z }
   * @param {object} regionTelemetry - { currentBiome }
   */
  calculateTargetRange(playerPosition, speed = 0, mode = 'FOOT_WALK', teammates = [], activeWaypoint = null, regionTelemetry = null) {
    let baseRange = 160;

    switch (mode) {
      case 'FOOT_STATIONARY': baseRange = 60; break;
      case 'FOOT_WALK': baseRange = 80; break;
      case 'FOOT_RUN': baseRange = 110; break;
      case 'HORSE': baseRange = 180; break;
      case 'VEHICLE': baseRange = 240; break;
      case 'TRAIN': baseRange = 340; break;
      default: baseRange = 160; break;
    }

    // High-Speed Acceleration Bonus
    if (speed > 6.0) {
      const speedBonus = (speed - 6.0) * 12.0;
      baseRange = Math.min(RadarState.MaximumWorldRange, baseRange + speedBonus);
    }

    // Teammate Proximity Adjustment
    if (playerPosition && teammates.length > 0) {
      for (const teammate of teammates) {
        const dx = teammate.x - playerPosition.x;
        const dz = teammate.z - playerPosition.z;
        const teammateDist = Math.hypot(dx, dz);

        if (teammateDist <= 320 && teammateDist > 50) {
          const requiredRange = Math.min(RadarState.MaximumWorldRange, teammateDist * 1.25);
          baseRange = Math.max(baseRange, requiredRange);
        }
      }
    }

    // Navigation Waypoint Distance Bonus
    if (activeWaypoint && playerPosition) {
      const dx = activeWaypoint.x - playerPosition.x;
      const dz = activeWaypoint.z - playerPosition.z;
      const wpDist = Math.hypot(dx, dz);

      if (wpDist > 300) {
        baseRange = Math.min(RadarState.MaximumWorldRange, baseRange + 40);
      }
    }

    // Region Density Adjustment
    if (regionTelemetry) {
      if (regionTelemetry.currentBiome === 'Settlement' || regionTelemetry.currentBiome === 'Town') {
        baseRange = Math.max(RadarState.MinimumWorldRange, baseRange - 15);
      } else if (regionTelemetry.currentBiome === 'Mountain' || regionTelemetry.currentBiome === 'Wilderness') {
        baseRange = Math.min(RadarState.MaximumWorldRange, baseRange + 25);
      }
    }

    const clampedTarget = Math.max(
      RadarState.MinimumWorldRange,
      Math.min(RadarState.MaximumWorldRange, Math.round(baseRange))
    );

    // Anti-Oscillation Hysteresis Band
    if (Math.abs(clampedTarget - this.lastTargetRange) > this.hysteresisThresholdMeters) {
      this.lastTargetRange = clampedTarget;
    }

    return this.lastTargetRange;
  }

  updateSmoothZoom(deltaTimeSeconds) {
    let targetRange;

    if (RadarState.enableAutoZoom && !this.isOverrideActive()) {
      // In normal operation, target range is calculated contextually
      // The update tick drives this by feeding current values
      targetRange = this.lastTargetRange;
    } else {
      targetRange = RadarState.getTargetRangeMeters();
    }

    const lerpSpeed = 6.0;
    const diff = targetRange - RadarState.smoothRangeMeters;

    if (Math.abs(diff) > 0.05) {
      const step = diff * Math.min(1.0, lerpSpeed * deltaTimeSeconds);
      RadarState.smoothRangeMeters += step;
      RadarState.smoothRangeMeters = Math.max(
        RadarState.minZoomLimit,
        Math.min(RadarState.maxZoomLimit, RadarState.smoothRangeMeters)
      );
    } else {
      RadarState.smoothRangeMeters = targetRange;
    }
  }
}

if (typeof window !== 'undefined') {
  if (!window.__RadarZoomSystem) {
    window.__RadarZoomSystem = new RadarZoomSystemImpl();
  }
}
export const RadarZoomSystem = typeof window !== 'undefined' ? window.__RadarZoomSystem : new RadarZoomSystemImpl();
export default RadarZoomSystem;
