/**
 * RegionMetadataRegistry.js
 * Legacy wrapper pointing to the new authoritative RegionRegistry.js to prevent coordinate duplication.
 */

import { RegionRegistry, BIOME_TYPES } from '../../world/regions/RegionRegistry.js';

export { BIOME_TYPES };

class RegionMetadataRegistrySystem {
  getRegion(id) {
    return RegionRegistry.get(id);
  }

  getAllRegions() {
    return RegionRegistry.getAll();
  }

  registerRegion(regionData) {
    const reg = RegionRegistry.register(regionData);
    return !!reg;
  }
}

export const RegionMetadataRegistry = new RegionMetadataRegistrySystem();
export default RegionMetadataRegistry;
