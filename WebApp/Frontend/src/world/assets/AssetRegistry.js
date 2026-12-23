import { AssetDefinition } from './AssetDefinition.js';
import { AssetManifest } from './AssetManifest.js';
import { AssetSourceTypes } from './AssetTypes.js';

export class AssetRegistry {
  constructor() {
    this.definitions = new Map();
  }

  async init() {
    this.loadManifest(AssetManifest);
    console.log(`[AssetRegistry] Initialized with ${this.definitions.size} strict asset definitions.`);
  }

  loadManifest(manifestArray) {
    for (const def of manifestArray) {
      this.register(new AssetDefinition(def));
    }
  }

  register(assetDefinition) {
    if (this.definitions.has(assetDefinition.assetId)) {
      throw new Error(`[AssetRegistry] Duplicate asset definition ID: ${assetDefinition.assetId}`);
    }
    this.definitions.set(assetDefinition.assetId, assetDefinition);
  }

  get(assetId) {
    // If the asset doesn't exist explicitly in our strict manifest, 
    // dynamically generate a fallback definition so legacy systems don't crash.
    if (!this.definitions.has(assetId)) {
      return this.generateLegacyFallback(assetId);
    }
    return this.definitions.get(assetId);
  }

  generateLegacyFallback(assetId) {
    // console.warn(`[AssetRegistry] Falling back to procedural proxy for missing explicit definition: ${assetId}`);
    return new AssetDefinition({
      assetId: assetId,
      source: { type: AssetSourceTypes.PROCEDURAL, componentId: assetId }
    });
  }

  getAll() {
    return Array.from(this.definitions.values());
  }
}

export default AssetRegistry;
