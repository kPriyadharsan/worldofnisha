import { AssetTypes, AssetSourceTypes } from './AssetTypes.js';

export class AssetDefinition {
  constructor(config) {
    if (!config.assetId) throw new Error("Asset missing assetId");
    
    this.assetId = config.assetId;
    this.type = config.type || AssetTypes.PROP;
    
    // Source details (how to render it)
    this.source = config.source || { type: AssetSourceTypes.PROCEDURAL, componentId: config.assetId };
    
    // Level of Detail ranges (distance in meters)
    this.lods = config.lods || { lod0: 0, lod1: 50, hlod: 200 };
    
    // Physics and boundaries
    this.collision = config.collision || null; // e.g. { type: 'box', width: 5, depth: 5 }
    this.bounds = config.bounds || { radius: 1.0 };
    
    // Metadata
    this.tags = config.tags || [];
    this.biome = config.biome || null;
    this.interactionSockets = config.interactionSockets || [];
    this.preloadPriority = config.preloadPriority || 0; // 0 = low, 100 = high
  }

  hasTag(tag) {
    return this.tags.includes(tag);
  }
}
