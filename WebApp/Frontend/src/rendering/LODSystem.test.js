import assert from 'assert';
import LODSystem from './LODSystem.js';
import { LOD_LEVELS } from './RenderEntity.js';

const runTests = () => {
  console.log('Running LODSystem tests...');
  const lodSys = new LODSystem();

  // Mock Asset Definition with default LODs
  const standardAsset = { lods: lodSys.distances };

  // Test 1: LOD0 (Distance 10m)
  let level = lodSys.evaluateLOD({ x: 0, z: 0 }, { x: 10, z: 0 }, standardAsset);
  assert.strictEqual(level, LOD_LEVELS.LOD0, "10m should be LOD0");

  // Test 2: LOD1 (Distance 40m)
  level = lodSys.evaluateLOD({ x: 0, z: 0 }, { x: 40, z: 0 }, standardAsset);
  assert.strictEqual(level, LOD_LEVELS.LOD1, "40m should be LOD1");

  // Test 3: LOD2 (Distance 100m)
  level = lodSys.evaluateLOD({ x: 0, z: 0 }, { x: 100, z: 0 }, standardAsset);
  assert.strictEqual(level, LOD_LEVELS.LOD2, "100m should be LOD2");

  // Test 4: HLOD (Distance 150m)
  level = lodSys.evaluateLOD({ x: 0, z: 0 }, { x: 150, z: 0 }, standardAsset);
  assert.strictEqual(level, LOD_LEVELS.HLOD, "150m should be HLOD");

  // Test 5: METADATA_ONLY (Distance 250m)
  level = lodSys.evaluateLOD({ x: 0, z: 0 }, { x: 250, z: 0 }, standardAsset);
  assert.strictEqual(level, LOD_LEVELS.METADATA_ONLY, "250m should drop to METADATA_ONLY");

  // Test 6: Custom Asset LOD Overrides
  const heroAsset = { lods: { LOD0: 100, LOD1: 200, LOD2: 300, HLOD: 500 } };
  level = lodSys.evaluateLOD({ x: 0, z: 0 }, { x: 80, z: 0 }, heroAsset);
  assert.strictEqual(level, LOD_LEVELS.LOD0, "Hero asset at 80m should retain LOD0");

  console.log('✅ LODSystem tests passed.');
};

runTests();
