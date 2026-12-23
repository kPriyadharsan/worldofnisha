/**
 * PredictiveTracker.js
 * Requirement 1, 2, 3, 4, 5, 6, 10:
 * Intelligent Predictive Trajectory & Kinematics Tracker.
 * Computes velocity, acceleration, heading direction, movement mode,
 * turn deltas, and predictive center focal points.
 */

import WorldStreamingSettings from './WorldStreamingSettings.js';

export class PredictiveTrackerManager {
  constructor() {
    this.currentPos = { x: 0, y: 0, z: 0 };
    this.lastPos = { x: 0, y: 0, z: 0 };

    this.velocity = { x: 0, y: 0, z: 0 };
    this.speed = 0; // meters per second

    this.lastVelocity = { x: 0, y: 0, z: 0 };
    this.acceleration = { x: 0, y: 0, z: 0 };
    this.accelMagnitude = 0;

    this.headingDir = { x: 0, z: 1 }; // Default forward (positive Z)
    this.lastHeadingDir = { x: 0, z: 1 };

    this.turnAngleDeltaRad = 0; // Turn rate in radians
    this.lastTurnTime = 0;
    this.hasSuddenTurn = false;

    this.lastFrameTime = performance.now();
    this.activeVehicleMode = 'FOOT_WALK'; // 'FOOT_STATIONARY' | 'FOOT_WALK' | 'FOOT_RUN' | 'HORSE' | 'VEHICLE' | 'TRAIN'
    this.isMounted = false;
  }

  /**
   * Update kinematics tracking with new player position
   */
  update(newPos, isMounted = false, vehicleType = null) {
    const now = performance.now();
    const dtSeconds = Math.max(0.005, (now - this.lastFrameTime) / 1000);
    this.lastFrameTime = now;

    this.isMounted = isMounted;

    const px = newPos.x ?? newPos[0] ?? 0;
    const py = newPos.y ?? newPos[1] ?? 0;
    const pz = newPos.z ?? newPos[2] ?? 0;

    // 1. Calculate Velocity
    const vx = (px - this.currentPos.x) / dtSeconds;
    const vy = (py - this.currentPos.y) / dtSeconds;
    const vz = (pz - this.currentPos.z) / dtSeconds;

    this.velocity = { x: vx, y: vy, z: vz };
    const rawSpeed = Math.hypot(vx, vz);
    // Exponential smoothing for stable velocity
    this.speed = this.speed * 0.7 + rawSpeed * 0.3;

    // 2. Calculate Acceleration
    const ax = (vx - this.lastVelocity.x) / dtSeconds;
    const ay = (vy - this.lastVelocity.y) / dtSeconds;
    const az = (vz - this.lastVelocity.z) / dtSeconds;
    this.acceleration = { x: ax, y: ay, z: az };
    this.accelMagnitude = Math.hypot(ax, az);

    this.lastVelocity = { x: vx, y: vy, z: vz };
    this.lastPos = { ...this.currentPos };
    this.currentPos = { x: px, y: py, z: pz };

    // 3. Compute Movement Heading Direction Unit Vector
    if (this.speed > 0.5) {
      const dirX = vx / (this.speed || 1);
      const dirZ = vz / (this.speed || 1);

      // Check turn angle delta between current heading and previous heading
      const dotHeading = this.headingDir.x * dirX + this.headingDir.z * dirZ;
      const clampedDot = Math.max(-1, Math.min(1, dotHeading));
      this.turnAngleDeltaRad = Math.acos(clampedDot);

      // Requirement 10: Sudden direction change detection (> 45 degrees / 0.785 rad)
      if (this.turnAngleDeltaRad > 0.785) {
        this.hasSuddenTurn = true;
        this.lastTurnTime = now;
      } else if (now - this.lastTurnTime > 600) {
        this.hasSuddenTurn = false;
      }

      this.lastHeadingDir = { ...this.headingDir };
      this.headingDir = { x: dirX, z: dirZ };
    }

    // 4. Derive Travel Mode (Requirement 1 & 3)
    if (vehicleType === 'train') {
      this.activeVehicleMode = 'TRAIN';
    } else if (vehicleType === 'car' || vehicleType === 'wagon') {
      this.activeVehicleMode = 'VEHICLE';
    } else if (isMounted || vehicleType === 'horse') {
      this.activeVehicleMode = 'HORSE';
    } else if (this.speed < 0.3) {
      this.activeVehicleMode = 'FOOT_STATIONARY';
    } else if (this.speed < 4.5) {
      this.activeVehicleMode = 'FOOT_WALK';
    } else {
      this.activeVehicleMode = 'FOOT_RUN';
    }
  }

  /**
   * Requirement 2 & 3: Calculate predictive center position ahead of player
   */
  getPredictedCenterPosition() {
    const modeMultiplier = WorldStreamingSettings.speedMultipliers[this.activeVehicleMode] || 1.0;
    const baseLookahead = WorldStreamingSettings.predictiveLoadingDistance;
    const highSpeedBonus =
      this.speed > 8 ? WorldStreamingSettings.highSpeedLoadingDistance - baseLookahead : 0;

    // Lookahead distance scales with speed, travel mode, and high-speed bonus
    const lookaheadMeters = Math.min(
      WorldStreamingSettings.highSpeedLoadingDistance,
      (baseLookahead * modeMultiplier + (this.speed * 12) + highSpeedBonus) * (this.speed > 0.3 ? 1 : 0)
    );

    return {
      x: this.currentPos.x + this.headingDir.x * lookaheadMeters,
      y: this.currentPos.y,
      z: this.currentPos.z + this.headingDir.z * lookaheadMeters,
      lookaheadMeters,
    };
  }

  /**
   * Requirement 5 & 6: Compute directional priority score for cell at (cellCenterX, cellCenterZ)
   * Higher score = Cell is directly in front along movement vector.
   * Lower score = Cell is behind player.
   */
  calculateCellDirectionalScore(cellCenterX, cellCenterZ) {
    const dx = cellCenterX - this.currentPos.x;
    const dz = cellCenterZ - this.currentPos.z;
    const dist = Math.hypot(dx, dz) || 1;

    // Unit vector to cell
    const cellDirX = dx / dist;
    const cellDirZ = dz / dist;

    // Dot product with player movement heading vector
    const forwardDot = this.headingDir.x * cellDirX + this.headingDir.z * cellDirZ;

    const weight = WorldStreamingSettings.directionalPriorityWeight;

    // Base score inversely proportional to distance, boosted by forwardDot
    // forwardDot ranges from +1.0 (dead ahead) to -1.0 (dead behind)
    const directionalFactor = Math.max(0.1, 1.0 + forwardDot * weight);
    const score = (directionalFactor * 1000) / (dist + 10);

    return {
      score,
      forwardDot,
      dist,
    };
  }

  getHeadingAngle() {
    return Math.atan2(this.headingDir.x, this.headingDir.z);
  }

  reset() {
    this.speed = 0;
    this.velocity = { x: 0, y: 0, z: 0 };
    this.headingDir = { x: 0, z: 1 };
    this.hasSuddenTurn = false;
  }
}

export const PredictiveTracker = new PredictiveTrackerManager();
export default PredictiveTracker;
