/**
 * SharedAssetPool.js
 * Requirements 7, 9, 10, 15:
 * Central Asset Resource Pool with LRU Cache Integration.
 * Ensures world assets (geometries, materials, textures, mesh prototypes) are shared
 * between cells, tracked in multi-category memory budgets, and never duplicated.
 */

import * as THREE from 'three';
import AssetCacheManager from './AssetCacheManager.js';

class SharedAssetPoolManager {
  constructor() {
    this.geometryCache = new Map();
    this.materialCache = new Map();
    this.textureCache = new Map();
    this.prototypeCache = new Map();
    this.refCounts = new Map();
  }

  getGeometry(key, factoryFn, memoryEstimateBytes = 4096) {
    const cacheKey = `geom_${key}`;
    const cached = AssetCacheManager.get(cacheKey);
    if (cached) return cached;

    if (!this.geometryCache.has(key)) {
      const geom = factoryFn();
      this.geometryCache.set(key, geom);
      AssetCacheManager.put(cacheKey, 'mesh', geom, memoryEstimateBytes, 8);
    }

    this.incrementRef(cacheKey);
    return this.geometryCache.get(key);
  }

  getMaterial(key, factoryFn, memoryEstimateBytes = 2048) {
    const cacheKey = `mat_${key}`;
    const cached = AssetCacheManager.get(cacheKey);
    if (cached) return cached;

    if (!this.materialCache.has(key)) {
      const mat = factoryFn();
      this.materialCache.set(key, mat);
      AssetCacheManager.put(cacheKey, 'texture', mat, memoryEstimateBytes, 7);
    }

    this.incrementRef(cacheKey);
    return this.materialCache.get(key);
  }

  registerPrototype(prototypeId, object3D) {
    if (!this.prototypeCache.has(prototypeId)) {
      this.prototypeCache.set(prototypeId, object3D);
    }
  }

  instantiatePrototype(prototypeId) {
    const proto = this.prototypeCache.get(prototypeId);
    if (!proto) return null;
    return proto.clone(true);
  }

  incrementRef(resourceKey) {
    const current = this.refCounts.get(resourceKey) || 0;
    this.refCounts.set(resourceKey, current + 1);
  }

  releaseRef(resourceKey) {
    const current = this.refCounts.get(resourceKey) || 0;
    if (current <= 1) {
      this.refCounts.delete(resourceKey);
      AssetCacheManager.release(resourceKey);
    } else {
      this.refCounts.set(resourceKey, current - 1);
    }
  }

  getPoolStats() {
    return {
      geometries: this.geometryCache.size,
      materials: this.materialCache.size,
      textures: this.textureCache.size,
      prototypes: this.prototypeCache.size,
      activeReferences: Array.from(this.refCounts.values()).reduce((a, b) => a + b, 0),
      ...AssetCacheManager.getCacheStats(),
    };
  }

  clearAll() {
    this.geometryCache.forEach((geom) => geom.dispose?.());
    this.materialCache.forEach((mat) => mat.dispose?.());
    this.textureCache.forEach((tex) => tex.dispose?.());
    this.geometryCache.clear();
    this.materialCache.clear();
    this.textureCache.clear();
    this.prototypeCache.clear();
    this.refCounts.clear();
    AssetCacheManager.clear();
  }
}

export const SharedAssetPool = new SharedAssetPoolManager();
export default SharedAssetPool;
