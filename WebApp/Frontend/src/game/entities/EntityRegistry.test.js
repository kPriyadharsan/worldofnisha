import assert from 'assert';
import EntityRegistry from './EntityRegistry.js';
import EventBus from '../events/EventBus.js';

// Mock GameRuntime for the unit test
const mockRuntime = {
  eventBus: new EventBus()
};

const runTests = () => {
  const registry = new EntityRegistry(mockRuntime);

  console.log('Running EntityRegistry tests...');

  // Test 1: Create entity
  const ent1 = registry.create({ id: 'ent_1', type: 'player' });
  assert.strictEqual(ent1.id, 'ent_1');
  assert.strictEqual(ent1.type, 'player');
  assert.strictEqual(registry.has('ent_1'), true);

  // Test 2: Reject duplicate IDs
  try {
    registry.create({ id: 'ent_1', type: 'building' });
    assert.fail('Should have thrown on duplicate ID');
  } catch (err) {
    assert.match(err.message, /Duplicate entity ID/);
  }

  // Test 3: Register acts as upsert
  const updatedEnt1 = registry.register({ id: 'ent_1', type: 'player_updated' });
  assert.strictEqual(updatedEnt1.type, 'player_updated');

  // Test 4: Query by type
  registry.create({ id: 'ent_2', type: 'building', cellId: 'cell_0_0' });
  registry.create({ id: 'ent_3', type: 'building', cellId: 'cell_1_0' });
  
  const buildings = registry.queryByType('building');
  assert.strictEqual(buildings.length, 2);

  // Test 5: Query by cell
  const cellZeroEntities = registry.queryByCell('cell_0_0');
  assert.strictEqual(cellZeroEntities.length, 1);
  assert.strictEqual(cellZeroEntities[0].id, 'ent_2');

  console.log('✅ All EntityRegistry tests passed.');
};

runTests();
