export class RadarSystem {
  constructor(runtime) {
    this.name = 'RadarSystem';
    this.priority = 30; // Runs after gameplay but before rendering
    this.runtime = runtime;
    
    this.RADAR_RADIUS = 200; // 200m circular radius
    
    this.trackedEntities = new Map(); // entityId -> { type, position }
  }

  async init() {
    console.log('[RadarSystem] Subsystem initialized.');

    // 1. Ingest static landmarks from WorldRegistry immediately
    const landmarks = this.runtime.worldRegistry.landmarks.getAll();
    for (const landmark of landmarks) {
      if (!landmark.position) continue;
      
      this.trackedEntities.set(`landmark_${landmark.id}`, {
        type: this._mapLandmarkTypeToBlip(landmark.type),
        position: landmark.position,
        name: landmark.name
      });
    }

    // 2. Subscribe to dynamic entities
    this.runtime.eventBus.on('entity:spawned', (entity) => {
      // Only track players, NPCs, or interactive items on the radar
      if (entity.type === 'player' || entity.type === 'npc') {
        this.trackedEntities.set(entity.id, {
          type: entity.type,
          position: entity.position || {x:0, y:0, z:0},
          name: entity.name
        });
      }
    });

    this.runtime.eventBus.on('entity:despawned', (entityId) => {
      this.trackedEntities.delete(entityId);
    });
  }

  update(deltaTime) {
    const position = this.runtime.gameState.get('player.position');
    const rotationY = this.runtime.gameState.get('player.rotationY');
    if (!position) return;

    const pX = position.x;
    const pZ = position.z;
    const rSq = this.RADAR_RADIUS * this.RADAR_RADIUS;

    const blips = [];

    // Filter all tracked entities by distance
    for (const [id, entity] of this.trackedEntities.entries()) {
      if (id === 'local_player') continue; // Don't draw ourselves as a blip

      const dx = entity.position.x - pX;
      const dz = entity.position.z - pZ;
      const distSq = (dx * dx) + (dz * dz);

      if (distSq <= rSq) {
        blips.push({
          id,
          type: entity.type,
          dx,
          dz,
          name: entity.name
        });
      }
    }

    // Update GameState cleanly
    const radarData = this.runtime.gameState.get('radarData') || {};
    
    // Attempt to determine active region (naive math fallback, 
    // real region math would query the RegionRegistry tree)
    const region = this.runtime.worldRegistry.regions.getRegionAt(pX, pZ);

    this.runtime.gameState.set('radarData', {
      ...radarData,
      blips,
      rotation: rotationY || 0,
      activeRegion: region ? region.name : 'Wilderness',
      playerCoords: position
    });
  }

  _mapLandmarkTypeToBlip(type) {
    if (type.includes('saloon')) return 'saloon';
    if (type.includes('store') || type.includes('gunsmith') || type.includes('shop')) return 'store';
    if (type.includes('sheriff')) return 'law';
    if (type.includes('station')) return 'train';
    if (type.includes('hotel')) return 'hotel';
    return 'generic';
  }
}

export default RadarSystem;
