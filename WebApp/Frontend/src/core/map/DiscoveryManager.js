/**
 * DiscoveryManager.js
 * Tracks which regions and landmarks the player has discovered.
 * Facilitates the fog-of-war map mechanics.
 */

export class DiscoveryManager {
  constructor() {
    this.discoveredRegions = new Set();
    this.discoveredLandmarks = new Set();
  }

  /**
   * Called when a player enters a region
   */
  discoverRegion(regionId) {
    if (!this.discoveredRegions.has(regionId)) {
      this.discoveredRegions.add(regionId);
      return true; // Newly discovered
    }
    return false;
  }

  /**
   * Called when a player approaches a landmark
   */
  discoverLandmark(landmarkId) {
    if (!this.discoveredLandmarks.has(landmarkId)) {
      this.discoveredLandmarks.add(landmarkId);
      return true; // Newly discovered
    }
    return false;
  }

  isRegionDiscovered(regionId) {
    return this.discoveredRegions.has(regionId);
  }

  isLandmarkDiscovered(landmarkId) {
    return this.discoveredLandmarks.has(landmarkId);
  }

  // Support for saving/loading discovery state
  exportState() {
    return {
      regions: Array.from(this.discoveredRegions),
      landmarks: Array.from(this.discoveredLandmarks)
    };
  }

  importState(state) {
    if (!state) return;
    this.discoveredRegions = new Set(state.regions || []);
    this.discoveredLandmarks = new Set(state.landmarks || []);
  }
}
