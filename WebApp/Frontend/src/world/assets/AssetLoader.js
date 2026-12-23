import { AssetSourceTypes } from './AssetTypes.js';

export class AssetLoader {
  constructor() {
    this.cache = new Map();
  }

  /**
   * Orchestrates the actual loading of physical resources into memory.
   * Procedural legacy components resolve instantly. GLTF models resolve when loaded.
   */
  async load(assetDefinition) {
    if (this.cache.has(assetDefinition.assetId)) {
      return this.cache.get(assetDefinition.assetId);
    }

    let resource = null;

    if (assetDefinition.source.type === AssetSourceTypes.PROCEDURAL) {
      // It's a React component, loading is a no-op from a data perspective
      resource = { ready: true, type: AssetSourceTypes.PROCEDURAL };
    } else if (assetDefinition.source.type === AssetSourceTypes.GLTF) {
      // Future GLTF loading logic goes here (using GLTFLoader independently of React)
      resource = { ready: false, type: AssetSourceTypes.GLTF, promise: Promise.resolve() };
    }

    this.cache.set(assetDefinition.assetId, resource);
    return resource;
  }

  clearCache() {
    this.cache.clear();
  }
}

export default AssetLoader;
