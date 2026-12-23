/**
 * BlipPoolManager.js
 * Requirement 17:
 * Memory object pool for radar blip items.
 * Recycles blip objects to eliminate garbage collection hitching during frame ticks.
 */

class BlipItem {
  constructor() {
    this.reset();
  }

  reset() {
    this.id = '';
    this.category = 'POI';
    this.x = 0;
    this.z = 0;
    this.label = '';
    this.priority = 10;
    this.alpha = 1.0;
    this.radarX = 0;
    this.radarY = 0;
    this.distanceMeters = 0;
    this.isClampedToEdge = false;
    this.edgeAngleRad = 0;
    this.clusterCount = 1;
    this.isClustered = false;
    this.color = '#ffffff';
    this.size = 6;
  }
}

class BlipPoolManagerSystem {
  constructor(initialCapacity = 100) {
    this.pool = [];
    this.active = [];

    for (let i = 0; i < initialCapacity; i++) {
      this.pool.push(new BlipItem());
    }
  }

  acquire() {
    let item;
    if (this.pool.length > 0) {
      item = this.pool.pop();
    } else {
      item = new BlipItem();
    }
    item.reset();
    this.active.push(item);
    return item;
  }

  releaseAll() {
    for (const item of this.active) {
      item.reset();
      this.pool.push(item);
    }
    this.active = [];
  }

  getPoolCapacity() {
    return this.pool.length + this.active.length;
  }
}

export const BlipPoolManager = new BlipPoolManagerSystem();
export default BlipPoolManager;
