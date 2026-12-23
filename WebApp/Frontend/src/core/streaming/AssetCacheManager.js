/**
 * AssetCacheManager.js
 * Requirements 9, 10, 11, 12, 13:
 * LRU Asset Cache & Multi-Category Memory Budget Eviction Manager.
 * Retains recently used assets in GPU/system memory with a TTL grace period (5000ms)
 * to prevent load/unload thrashing.
 */

import WorldStreamingSettings from './WorldStreamingSettings.js';

class CacheItem {
  constructor(id, category, asset, memoryBytes = 1024, importanceScore = 5) {
    this.id = id;
    this.category = category; // 'texture' | 'mesh' | 'animation' | 'audio' | 'cell'
    this.asset = asset;
    this.memoryBytes = memoryBytes;
    this.importanceScore = importanceScore;
    this.refCount = 1;
    this.lastAccessTime = Date.now();
    this.unreferencedTime = 0;
  }
}

class AssetCacheManagerSystem {
  constructor() {
    this.cache = new Map(); // assetKey -> CacheItem

    this.stats = {
      textureMemoryBytes: 0,
      meshMemoryBytes: 0,
      animationMemoryBytes: 0,
      audioMemoryBytes: 0,
      worldCellMemoryBytes: 0,
      totalMemoryBytes: 0,
      loadedAssetsCount: 0,
      activeStreamingRequests: 0,
      cacheHits: 0,
      cacheMisses: 0,
    };
  }

  /**
   * Get an asset from the LRU cache (Requirement 9)
   */
  get(assetKey) {
    const item = this.cache.get(assetKey);
    if (item) {
      item.lastAccessTime = Date.now();
      item.unreferencedTime = 0;
      this.stats.cacheHits++;
      return item.asset;
    }
    this.stats.cacheMisses++;
    return null;
  }

  /**
   * Put an asset into the LRU cache with memory tracking (Requirement 9 & 10)
   */
  put(assetKey, category, asset, memoryBytes = 1024, importanceScore = 5) {
    let item = this.cache.get(assetKey);
    if (item) {
      item.refCount++;
      item.lastAccessTime = Date.now();
      item.unreferencedTime = 0;
      item.importanceScore = importanceScore;
      return item.asset;
    }

    item = new CacheItem(assetKey, category, asset, memoryBytes, importanceScore);
    this.cache.set(assetKey, item);

    this.addCategoryMemory(category, memoryBytes);
    this.checkMemoryPressure();
    return asset;
  }

  /**
   * Release a reference on an asset (Requirement 9 & 12)
   * Asset is NOT immediately destroyed; it enters the LRU cache grace period.
   */
  release(assetKey) {
    const item = this.cache.get(assetKey);
    if (!item) return;

    item.refCount = Math.max(0, item.refCount - 1);
    if (item.refCount === 0) {
      item.unreferencedTime = Date.now(); // Start TTL grace period timer
    }
  }

  /**
   * Requirement 11: Check memory pressure across categories and evict low-priority LRU items
   */
  checkMemoryPressure() {
    const now = Date.now();
    const ttlMs = WorldStreamingSettings.assetCacheTtlMs;

    const textureMaxBytes = WorldStreamingSettings.textureMemoryBudgetMb * 1024 * 1024;
    const meshMaxBytes = WorldStreamingSettings.meshMemoryBudgetMb * 1024 * 1024;

    const isTextureOver = this.stats.textureMemoryBytes > textureMaxBytes;
    const isMeshOver = this.stats.meshMemoryBytes > meshMaxBytes;

    if (isTextureOver || isMeshOver) {
      // Find unreferenced items expired past TTL grace period
      const candidates = Array.from(this.cache.values()).filter((item) => {
        if (item.refCount > 0) return false;
        return now - item.unreferencedTime >= ttlMs || isTextureOver;
      });

      // Sort by importanceScore ascending, then lastAccessTime ascending (LRU)
      candidates.sort((a, b) => {
        if (a.importanceScore !== b.importanceScore) {
          return a.importanceScore - b.importanceScore;
        }
        return a.lastAccessTime - b.lastAccessTime;
      });

      for (const victim of candidates) {
        this.evictItem(victim);
        if (
          this.stats.textureMemoryBytes <= textureMaxBytes &&
          this.stats.meshMemoryBytes <= meshMaxBytes
        ) {
          break;
        }
      }
    }
  }

  evictItem(item) {
    if (!item) return;

    if (item.asset?.dispose) {
      try {
        item.asset.dispose();
      } catch (err) {
        // Ignore disposal errors
      }
    }

    this.cache.delete(item.id);
    this.subtractCategoryMemory(item.category, item.memoryBytes);
  }

  addCategoryMemory(category, bytes) {
    if (category === 'texture') this.stats.textureMemoryBytes += bytes;
    else if (category === 'mesh') this.stats.meshMemoryBytes += bytes;
    else if (category === 'animation') this.stats.animationMemoryBytes += bytes;
    else if (category === 'audio') this.stats.audioMemoryBytes += bytes;
    else if (category === 'cell') this.stats.worldCellMemoryBytes += bytes;

    this.recalculateTotalMemory();
  }

  subtractCategoryMemory(category, bytes) {
    if (category === 'texture') this.stats.textureMemoryBytes = Math.max(0, this.stats.textureMemoryBytes - bytes);
    else if (category === 'mesh') this.stats.meshMemoryBytes = Math.max(0, this.stats.meshMemoryBytes - bytes);
    else if (category === 'animation') this.stats.animationMemoryBytes = Math.max(0, this.stats.animationMemoryBytes - bytes);
    else if (category === 'audio') this.stats.audioMemoryBytes = Math.max(0, this.stats.audioMemoryBytes - bytes);
    else if (category === 'cell') this.stats.worldCellMemoryBytes = Math.max(0, this.stats.worldCellMemoryBytes - bytes);

    this.recalculateTotalMemory();
  }

  recalculateTotalMemory() {
    this.stats.totalMemoryBytes =
      this.stats.textureMemoryBytes +
      this.stats.meshMemoryBytes +
      this.stats.animationMemoryBytes +
      this.stats.audioMemoryBytes +
      this.stats.worldCellMemoryBytes;
    this.stats.loadedAssetsCount = this.cache.size;
  }

  getCacheStats() {
    return {
      ...this.stats,
      textureMb: Math.round(this.stats.textureMemoryBytes / (1024 * 1024)),
      meshMb: Math.round(this.stats.meshMemoryBytes / (1024 * 1024)),
      totalMb: Math.round(this.stats.totalMemoryBytes / (1024 * 1024)),
      cacheHitRate: this.stats.cacheHits + this.stats.cacheMisses > 0
        ? Math.round((this.stats.cacheHits / (this.stats.cacheHits + this.stats.cacheMisses)) * 100)
        : 100,
    };
  }

  clear() {
    for (const item of this.cache.values()) {
      item.asset?.dispose?.();
    }
    this.cache.clear();
    this.stats = {
      textureMemoryBytes: 0,
      meshMemoryBytes: 0,
      animationMemoryBytes: 0,
      audioMemoryBytes: 0,
      worldCellMemoryBytes: 0,
      totalMemoryBytes: 0,
      loadedAssetsCount: 0,
      activeStreamingRequests: 0,
      cacheHits: 0,
      cacheMisses: 0,
    };
  }
}

export const AssetCacheManager = new AssetCacheManagerSystem();
export default AssetCacheManager;
