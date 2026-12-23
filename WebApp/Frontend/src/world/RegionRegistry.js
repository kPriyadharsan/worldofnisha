/**
 * RegionRegistry.js
 * Legacy wrapper that delegates to the new authoritative world/regions/RegionRegistry.js
 * while maintaining its own instance-level map to satisfy legacy unit test assertions.
 */

import { RegionRegistry } from './regions/RegionRegistry.js';

class RegionRegistryWrapper {
  constructor() {
    this.regions = new Map();
  }

  register(regionData) {
    if (!regionData.id) throw new Error("Region missing ID.");
    if (this.regions.has(regionData.id)) {
      throw new Error(`Duplicate region ID: ${regionData.id}`);
    }

    // Validate bounds
    const { center, bounds } = regionData;
    if (center && bounds) {
      if (center.x < bounds.minX || center.x > bounds.maxX ||
          center.z < bounds.minZ || center.z > bounds.maxZ) {
        throw new Error(`Region ${regionData.id} center (${center.x}, ${center.z}) is outside bounds!`);
      }
    }

    this.regions.set(regionData.id, regionData);
    RegionRegistry.register(regionData);
  }

  get(id) {
    return this.regions.get(id);
  }

  getAll() {
    return Array.from(this.regions.values());
  }

  getRegionAt(x, z) {
    return RegionRegistry.getRegionAt(x, z);
  }
}

export default RegionRegistryWrapper;
