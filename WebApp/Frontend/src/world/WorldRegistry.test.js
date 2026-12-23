import assert from 'assert';
import WorldRegistry from './WorldRegistry.js';

const runTests = async () => {
  console.log('Running WorldRegistry tests...');
  
  // Mock runtime
  const runtime = {};
  const world = new WorldRegistry(runtime);
  
  await world.init();

  // Test Region Adaption
  const rhodes = world.regions.get('rhodes_region');
  assert.strictEqual(rhodes.name, 'Rhodes Town & Scarlett Meadows');
  assert.strictEqual(rhodes.center.x, -110);
  
  // Test Boundary validations
  let threw = false;
  try {
    world.regions.register({
      id: 'bad_region',
      bounds: { minX: 0, maxX: 10, minZ: 0, maxZ: 10 },
      center: { x: 50, y: 0, z: 50 } // out of bounds
    });
  } catch (err) {
    threw = true;
    assert.match(err.message, /outside bounds/);
  }
  assert.strictEqual(threw, true, 'Should have thrown on out-of-bounds center');

  // Test duplicate ID validations
  threw = false;
  try {
    world.regions.register({ id: 'rhodes_region' });
  } catch (err) {
    threw = true;
    assert.match(err.message, /Duplicate region ID/);
  }
  assert.strictEqual(threw, true, 'Should have thrown on duplicate region ID');

  console.log('✅ WorldRegistry tests passed.');
};

runTests();
