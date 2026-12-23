/**
 * PlayerMapTracker.js
 * Tracks the player's world position and rotation, converting them into map coordinates.
 * Dispatches events when regions change.
 */

export class PlayerMapTracker {
  constructor(regionManager, discoveryManager) {
    this.regionManager = regionManager;
    this.discoveryManager = discoveryManager;

    this.position = { x: 0, z: 0 };
    this.rotation = 0; // Map rotation in radians
    
    this.currentRegion = null;
  }

  /**
   * Updates the player's position from the 3D world.
   * @param {number} x 
   * @param {number} z 
   * @param {number} rotY - The player's Y rotation in radians
   */
  updatePosition(x, z, rotY) {
    this.position.x = x;
    this.position.z = z;
    this.rotation = rotY;

    // Detect region changes
    if (this.regionManager) {
      const region = this.regionManager.getRegionAt(x, z);
      
      if (!this.currentRegion || this.currentRegion.id !== region.id) {
        this.currentRegion = region;
        
        // Discover the region
        if (this.discoveryManager) {
          const isNew = this.discoveryManager.discoverRegion(region.id);
          if (isNew) {
            console.log(`Discovered new region: ${region.name}`);
          }
        }
        
        this._onRegionChanged(region);
      }
    }
  }

  getPosition() {
    return this.position;
  }

  getRotation() {
    return this.rotation;
  }

  getCurrentRegion() {
    return this.currentRegion;
  }

  _onRegionChanged(region) {
    // Can be used to trigger UI notifications in the future
    // console.log(`Entered region: ${region.name}`);
  }
}
