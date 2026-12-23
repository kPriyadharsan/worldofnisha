/**
 * RegionState.js
 * Encapsulates the runtime state of regions (active region, nearest, neighbors).
 */

class RegionStateClass {
  constructor() {
    this.currentRegion = null;
    this.previousRegion = null;
    this.nearestRegion = null;
    this.neighboringRegions = [];

    this.listeners = new Set();
  }

  update(current, nearest, neighbors) {
    let changed = false;

    if (this.currentRegion?.id !== current?.id) {
      this.previousRegion = this.currentRegion;
      this.currentRegion = current;
      changed = true;
    }

    if (this.nearestRegion?.id !== nearest?.id) {
      this.nearestRegion = nearest;
      changed = true;
    }

    // Direct comparison of neighboring array IDs
    const neighborsChanged = this.neighboringRegions.length !== neighbors.length ||
      this.neighboringRegions.some((r, i) => r.id !== neighbors[i].id);

    if (neighborsChanged) {
      this.neighboringRegions = neighbors;
      changed = true;
    }

    if (changed) {
      this.notify();
    }
  }

  subscribe(cb) {
    this.listeners.add(cb);
    return () => this.listeners.delete(cb);
  }

  notify() {
    for (const cb of this.listeners) {
      cb();
    }
  }
}

export const RegionState = new RegionStateClass();
export default RegionState;
