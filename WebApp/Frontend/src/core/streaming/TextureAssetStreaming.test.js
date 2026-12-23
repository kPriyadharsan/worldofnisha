/**
 * TextureAssetStreaming.test.js
 * Verification unit test suite for Asset-Level & Texture-Level Streaming Architecture.
 */

import TextureStreamingManager, { TEXTURE_MIP_LEVELS } from './TextureStreamingManager.js';
import AssetCacheManager from './AssetCacheManager.js';
import WorldStreamingSettings from './WorldStreamingSettings.js';
import SharedAssetPool from './SharedAssetPool.js';

function assert(condition, message) {
  if (!condition) {
    throw new Error(`Assertion Failed: ${message}`);
  }
}

export function runTests() {
  console.log('--- RUNNING ASSET & TEXTURE LEVEL STREAMING TESTS ---');

  AssetCacheManager.clear();
  SharedAssetPool.clearAll();

  // Test 1: Texture MIP Level Resolution Calculation (Requirement 1, 2, 3, 4)
  const mipNear = TextureStreamingManager.computeTargetTextureMipResolution('PROPS', 20, true, 1.0);  // <= 40m -> FULL_1024
  const mipMed = TextureStreamingManager.computeTargetTextureMipResolution('PROPS', 100, true, 1.0);  // <= 120m -> HIGH_512
  const mipFar = TextureStreamingManager.computeTargetTextureMipResolution('PROPS', 300, true, 1.0);  // <= 400m -> LOW_128
  const mipOffScreen = TextureStreamingManager.computeTargetTextureMipResolution('PROPS', 20, false, 1.0); // Off-screen -> TINY_64

  assert(mipNear === TEXTURE_MIP_LEVELS.FULL_1024, `Expected 1024, got ${mipNear}`);
  assert(mipMed === TEXTURE_MIP_LEVELS.HIGH_512, `Expected 512, got ${mipMed}`);
  assert(mipFar === TEXTURE_MIP_LEVELS.LOW_128, `Expected 128, got ${mipFar}`);
  assert(mipOffScreen === TEXTURE_MIP_LEVELS.TINY_64, `Expected 64 for off-screen, got ${mipOffScreen}`);
  console.log('✓ Test 1 Passed: Frustum & Distance-Based Texture Mip Resolution');

  // Test 2: Object Importance Weighting Boost (Requirement 6)
  const mipCharacter = TextureStreamingManager.computeTargetTextureMipResolution('NPCS', 60, true, 1.0); // NPC gets +35m boost -> 60-35=25m -> FULL_1024
  const mipProp = TextureStreamingManager.computeTargetTextureMipResolution('PROPS', 60, true, 1.0);     // Prop at 60m -> HIGH_512
  assert(mipCharacter === TEXTURE_MIP_LEVELS.FULL_1024, 'Character at 60m should receive full mip 1024');
  assert(mipProp === TEXTURE_MIP_LEVELS.HIGH_512, 'Generic prop at 60m should receive high mip 512');
  console.log('✓ Test 2 Passed: Importance-Based Texture Priority');

  // Test 3: LRU Asset Cache Put & Get (Requirement 9 & 10)
  const dummyAsset = { type: 'Texture', dispose: () => {} };
  AssetCacheManager.put('tex_hero_building', 'texture', dummyAsset, 1024 * 1024, 8); // 1 MB

  const retrieved = AssetCacheManager.get('tex_hero_building');
  assert(retrieved === dummyAsset, 'Retrieved asset should match dummy asset');
  assert(AssetCacheManager.stats.textureMemoryBytes === 1024 * 1024, 'Texture memory should be 1 MB');
  console.log('✓ Test 3 Passed: LRU Asset Cache Put & Get');

  // Test 4: Multi-Category Memory Budgets (Requirement 10)
  AssetCacheManager.put('mesh_house', 'mesh', { type: 'Geometry' }, 512 * 1024, 7);
  AssetCacheManager.put('anim_walk', 'animation', { type: 'AnimationClip' }, 128 * 1024, 5);
  AssetCacheManager.put('audio_wind', 'audio', { type: 'AudioBuffer' }, 256 * 1024, 4);

  const stats = AssetCacheManager.getCacheStats();
  assert(stats.textureMb === 1, `Expected textureMb = 1, got ${stats.textureMb}`);
  assert(stats.meshMb === 1, `Expected meshMb = 1, got ${stats.meshMb}`);
  assert(stats.totalMb === 2, `Expected totalMb = 2, got ${stats.totalMb}`);
  console.log('✓ Test 4 Passed: Multi-Category Memory Budgets');

  // Test 5: Thrashing Prevention via TTL Grace Period (Requirement 9 & 12)
  AssetCacheManager.release('tex_hero_building');
  // Asset should stay in cache during TTL grace period
  const postRelease = AssetCacheManager.get('tex_hero_building');
  assert(postRelease === dummyAsset, 'Asset must remain in cache during TTL grace period');
  console.log('✓ Test 5 Passed: Thrashing Prevention via TTL Grace Period');

  // Test 6: Memory Pressure Eviction (Requirement 11)
  WorldStreamingSettings.configure({ textureMemoryBudgetMb: 1, assetCacheTtlMs: 0 });
  // Add heavy asset over budget
  AssetCacheManager.put('heavy_tex', 'texture', { type: 'Texture', dispose: () => {} }, 2 * 1024 * 1024, 2);
  AssetCacheManager.release('heavy_tex');

  AssetCacheManager.checkMemoryPressure();
  assert(AssetCacheManager.cache.has('heavy_tex') === false, 'Over-budget asset should be evicted under memory pressure');
  console.log('✓ Test 6 Passed: Memory Pressure Eviction');

  console.log('=== ALL 6 TEXTURE & ASSET STREAMING TESTS PASSED PERFECTLY ===');
}

runTests();
