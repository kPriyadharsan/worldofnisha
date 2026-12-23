/**
 * RegionRegistry.js
 * Authoritative database of all world regions. Encapsulates region boundary geometry.
 */

import { RegionBounds, RegionPolygon } from './RegionGeometry.js';
import { WORLD_COORDINATES } from '../../core/map/WorldCoordinateConfig.js';

export const BIOME_TYPES = Object.freeze({
  TOWN: 'town',
  COUNTRYSIDE: 'countryside',
  SWAMP: 'swamp',
  MOUNTAIN: 'mountain',
  SUBURBS: 'suburbs',
  OUTPOST: 'outpost',
});

const DEFAULT_REGIONS = [
  {
    id: 'valentine_region',
    name: 'Valentine Hero Region',
    biome: BIOME_TYPES.TOWN,
    center: WORLD_COORDINATES.VALENTINE.CENTER,
    bounds: WORLD_COORDINATES.VALENTINE.BOUNDS,
    radius: WORLD_COORDINATES.VALENTINE.RADIUS,
    neighboringRegions: ['new_hanover_countryside', 'cumberland_falls'],
  },
  {
    id: 'rhodes_region',
    name: 'Rhodes Town & Scarlett Meadows',
    biome: BIOME_TYPES.TOWN,
    center: WORLD_COORDINATES.RHODES.CENTER,
    bounds: WORLD_COORDINATES.RHODES.BOUNDS,
    radius: WORLD_COORDINATES.RHODES.RADIUS,
    neighboringRegions: ['new_hanover_countryside', 'saint_denis_region'],
  },
  {
    id: 'saint_denis_region',
    name: 'Saint Denis City & Docks',
    biome: BIOME_TYPES.TOWN,
    center: WORLD_COORDINATES.SAINT_DENIS.CENTER,
    bounds: WORLD_COORDINATES.SAINT_DENIS.BOUNDS,
    radius: WORLD_COORDINATES.SAINT_DENIS.RADIUS,
    neighboringRegions: ['rhodes_region', 'new_hanover_countryside'],
  },
  {
    id: 'cumberland_falls',
    name: 'Cumberland Falls & Wilderness',
    biome: BIOME_TYPES.MOUNTAIN,
    center: WORLD_COORDINATES.CUMBERLAND_FALLS.CENTER,
    bounds: WORLD_COORDINATES.CUMBERLAND_FALLS.BOUNDS,
    radius: WORLD_COORDINATES.CUMBERLAND_FALLS.RADIUS,
    neighboringRegions: ['valentine_region', 'new_hanover_countryside'],
  },
  {
    id: 'tsushima_region',
    name: 'Ghost of Tsushima Sanctuary',
    biome: BIOME_TYPES.MOUNTAIN,
    center: WORLD_COORDINATES.TSUSHIMA.CENTER,
    bounds: WORLD_COORDINATES.TSUSHIMA.BOUNDS,
    radius: WORLD_COORDINATES.TSUSHIMA.RADIUS,
    neighboringRegions: ['japanese_suburbs', 'new_hanover_countryside'],
  },
  {
    id: 'japanese_suburbs',
    name: 'Japanese Suburban Town',
    biome: BIOME_TYPES.SUBURBS,
    center: WORLD_COORDINATES.JAPANESE_SUBURBS.CENTER,
    bounds: WORLD_COORDINATES.JAPANESE_SUBURBS.BOUNDS,
    radius: WORLD_COORDINATES.JAPANESE_SUBURBS.RADIUS,
    neighboringRegions: ['saint_denis_region', 'tsushima_region'],
  },
  {
    id: 'freefire_outpost',
    name: 'Free Fire Outpost',
    biome: BIOME_TYPES.OUTPOST,
    center: WORLD_COORDINATES.FREEFIRE_OUTPOST.CENTER,
    bounds: WORLD_COORDINATES.FREEFIRE_OUTPOST.BOUNDS,
    radius: WORLD_COORDINATES.FREEFIRE_OUTPOST.RADIUS,
    neighboringRegions: ['new_hanover_countryside'],
  },
  {
    id: 'new_hanover_countryside',
    name: 'New Hanover Wilderness Countryside',
    biome: BIOME_TYPES.COUNTRYSIDE,
    center: WORLD_COORDINATES.NEW_HANOVER.CENTER,
    bounds: WORLD_COORDINATES.NEW_HANOVER.BOUNDS,
    radius: WORLD_COORDINATES.NEW_HANOVER.RADIUS,
    neighboringRegions: ['valentine_region', 'rhodes_region', 'saint_denis_region', 'cumberland_falls'],
  },
];

class RegionRegistryClass {
  constructor() {
    this.regions = new Map();
    for (const r of DEFAULT_REGIONS) {
      this.register(r);
    }
  }

  register(regionData) {
    if (!regionData.id) throw new Error('RegionRegistry: Cannot register region without ID.');

    // Validate bounds containment if center and bounds are provided
    const { center, bounds } = regionData;
    if (center && bounds) {
      if (center.x < bounds.minX || center.x > bounds.maxX ||
          center.z < bounds.minZ || center.z > bounds.maxZ) {
        throw new Error(`Region ${regionData.id} center (${center.x}, ${center.z}) is outside bounds!`);
      }
    }

    // Authoritative geometry object creation
    let geometry;
    if (regionData.polygonPoints) {
      geometry = new RegionPolygon(regionData.polygonPoints);
    } else if (regionData.bounds) {
      geometry = new RegionBounds(regionData.bounds);
    } else {
      throw new Error(`RegionRegistry: Region ${regionData.id} has no valid boundary coordinates.`);
    }
    const region = {
      id: regionData.id,
      name: regionData.name || 'Unknown',
      biome: regionData.biome || BIOME_TYPES.COUNTRYSIDE,
      center: regionData.center || { x: 0, z: 0 },
      radius: regionData.radius || 200,
      neighboringRegions: regionData.neighboringRegions || [],
      geometry,
      // Keep bounds clean representation for drawing/UI compatibility
      bounds: regionData.bounds || null
    };

    this.regions.set(region.id, region);
    return region;
  }

  get(id) {
    return this.regions.get(id);
  }

  getAll() {
    return Array.from(this.regions.values());
  }

  getRegionAt(x, z) {
    // Priority search: Search specific towns/settlements first before countryside
    const all = this.getAll();
    const specificRegion = all.find(r => r.id !== 'new_hanover_countryside' && r.geometry.contains(x, z));
    if (specificRegion) return specificRegion;

    // Fallback search
    return all.find(r => r.geometry.contains(x, z)) || null;
  }
}

export const RegionRegistry = new RegionRegistryClass();
export default RegionRegistry;
