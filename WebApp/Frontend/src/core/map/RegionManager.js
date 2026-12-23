import { RegionRegistry } from '../../world/regions/RegionRegistry.js';

export class RegionManager {
  constructor() {
    this.defaultRegion = RegionRegistry.get('new_hanover_countryside');
  }

  /**
   * Returns the region at the given world coordinates.
   * @param {number} x - World X coordinate
   * @param {number} z - World Z coordinate
   * @returns {Object} Region data
   */
  getRegionAt(x, z) {
    const reg = RegionRegistry.getRegionAt(x, z);
    if (!reg) return this.defaultRegion;
    return {
      ...reg,
      type: reg.biome
    };
  }

  /**
   * Registers a new region dynamically if needed.
   */
  addRegion(regionData) {
    return RegionRegistry.register(regionData);
  }

  getAllRegions() {
    return RegionRegistry.getAll().map(reg => ({
      ...reg,
      type: reg.biome
    }));
  }
}
