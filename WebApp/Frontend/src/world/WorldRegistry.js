import RegionRegistry from './RegionRegistry.js';
import CellRegistry from './CellRegistry.js';
import LandmarkRegistry from './LandmarkRegistry.js';
import RoadRegistry from './RoadRegistry.js';
import { STATIC_LANDMARKS, STATIC_ROADS } from '../core/map/StaticWorldData.js';
import RegionMetadataRegistry from '../core/radar/RegionMetadataRegistry.js';

export class WorldRegistry {
  constructor(runtime) {
    this.runtime = runtime;
    this.regions = new RegionRegistry();
    this.cells = new CellRegistry();
    this.landmarks = new LandmarkRegistry();
    this.roads = new RoadRegistry();
  }

  async init() {
    this.adaptLegacyRegions();
    this.adaptLegacyLandmarks();
    this.adaptLegacyRoads();
    console.log('[WorldRegistry] Successfully initialized and adapted legacy world data.');
  }

  adaptLegacyRegions() {
    const oldRegions = RegionMetadataRegistry.getAllRegions();
    for (const reg of oldRegions) {
      try {
        // We preserve the legacy data shape but push it through the strict validator
        this.regions.register({
          id: reg.id,
          name: reg.name,
          biome: reg.biome,
          bounds: reg.bounds,
          center: { x: reg.center.x, y: 0, z: reg.center.z },
          neighbors: reg.neighboringRegions || [],
          landmarks: reg.landmarks || [],
          gameplayProfile: {} // New field
        });
      } catch (err) {
        console.error(`[WorldRegistry] Failed to adapt region ${reg.id}:`, err);
      }
    }
  }

  adaptLegacyLandmarks() {
    if (!Array.isArray(STATIC_LANDMARKS)) return;
    
    for (const lm of STATIC_LANDMARKS) {
      const posX = lm.position ? lm.position[0] : (lm.x || 0);
      const posZ = lm.position ? lm.position[2] : (lm.z || 0);
      const posY = lm.position ? lm.position[1] : (lm.y || 0);
      
      try {
        this.landmarks.register({
          id: lm.id,
          type: lm.type,
          position: [posX, posY, posZ],
          rotation: lm.rotation || [0, 0, 0],
          regionId: this.findRegionForPosition(posX, posZ)
        });

        // SPAWN INTO ENTITY REGISTRY FOR PHYSICS & RENDERING
        const rotY = lm.rotation ? lm.rotation[1] : 0;
        this.runtime.entityRegistry.create({
          id: lm.id || `static_${lm.type}_${Math.floor(Math.random()*100000)}`,
          type: 'static_mesh',
          assetId: lm.type,
          transform: {
            position: { x: posX, y: posY, z: posZ },
            rotation: rotY
          },
          components: { isStatic: true }
        });
      } catch (err) {
        // Silently catch duplicate IDs during legacy import
      }
    }
  }

  adaptLegacyRoads() {
    if (!Array.isArray(STATIC_ROADS)) return;

    for (const road of STATIC_ROADS) {
      try {
        this.roads.register({
          id: road.id, // usually undefined in legacy, RoadRegistry will auto-gen
          type: road.type || 'dirt',
          width: road.width || 4.5,
          points: road.points
        });
      } catch (err) {
        // Silently catch duplicate IDs during legacy import
      }
    }
  }

  findRegionForPosition(x, z) {
    for (const reg of this.regions.getAll()) {
      if (x >= reg.bounds.minX && x <= reg.bounds.maxX &&
          z >= reg.bounds.minZ && z <= reg.bounds.maxZ) {
        return reg.id;
      }
    }
    return 'new_hanover_countryside'; // Default fallback
  }
}

export default WorldRegistry;
