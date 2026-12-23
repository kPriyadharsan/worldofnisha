import assert from 'assert';
import { CommandBus } from './CommandBus.js';
import { GameCommands } from './GameCommands.js';

const runTests = () => {
  console.log('Running CommandBus tests...');
  const bus = new CommandBus();

  let executed = false;
  
  // 1. Test Registration
  bus.register(GameCommands.MOVE_PLAYER, (payload) => {
    executed = true;
    assert.strictEqual(payload.x, 10);
  });

  // 2. Test execution
  const success = bus.execute(GameCommands.MOVE_PLAYER, { x: 10 });
  assert.strictEqual(success, true);
  assert.strictEqual(executed, true);

  // 3. Test 1:1 Restriction
  try {
    bus.register(GameCommands.MOVE_PLAYER, () => {});
    assert.fail('Should have thrown an error on duplicate handler registration');
  } catch (err) {
    assert.match(err.message, /already registered/);
  }

  // 4. Test Unregistered Command
  const result = bus.execute(GameCommands.TOGGLE_MOUNT);
  assert.strictEqual(result, false);

  console.log('✅ CommandBus tests passed.');
};

runTests();
