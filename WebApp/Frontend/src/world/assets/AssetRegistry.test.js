import assert from 'assert';
import AssetRegistry from './AssetRegistry.js';
import { AssetDefinition } from './AssetDefinition.js';
import { AssetTypes, AssetSourceTypes } from './AssetTypes.js';

const runTests = async () => {
  console.log('Running AssetRegistry tests...');
  const registry = new AssetRegistry();
  await registry.init();

  // Test 1: Validate pre-seeded manifest assets
  const saloon = registry.get('ws_saloon');
  assert.strictEqual(saloon.type, AssetTypes.BUILDING);
  assert.strictEqual(saloon.source.type, AssetSourceTypes.PROCEDURAL);
  assert.strictEqual(saloon.collision.width, 5.4);

  // Test 2: Reject duplicate IDs
  let threw = false;
  try {
    registry.register(new AssetDefinition({ assetId: 'ws_saloon' }));
  } catch (err) {
    threw = true;
    assert.match(err.message, /Duplicate asset/);
  }
  assert.strictEqual(threw, true, 'Should have rejected duplicate assetId');

  // Test 3: Generate legacy fallback correctly
  const legacyProp = registry.get('random_unmigrated_prop');
  assert.strictEqual(legacyProp.assetId, 'random_unmigrated_prop');
  assert.strictEqual(legacyProp.source.type, AssetSourceTypes.PROCEDURAL);
  
  console.log('✅ AssetRegistry tests passed.');
};

runTests();
