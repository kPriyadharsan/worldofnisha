/**
 * WaypointManager.js
 * Handles setting and clearing the player's primary navigational waypoint.
 */

export class WaypointManager {
  constructor() {
    this.activeWaypoint = null;
  }

  /**
   * Sets the waypoint on the map.
   * @param {number} x - World X
   * @param {number} z - World Z
   * @param {string} destinationId - Optional landmark or object ID
   */
  setWaypoint(x, z, destinationId = null) {
    this.activeWaypoint = {
      x,
      z,
      destinationId,
      timestamp: Date.now()
    };
  }

  clearWaypoint() {
    this.activeWaypoint = null;
  }

  getWaypoint() {
    return this.activeWaypoint;
  }
}
