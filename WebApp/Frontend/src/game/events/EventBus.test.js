import assert from 'assert';
import EventBus from './EventBus.js';
import { GameEvents } from './GameEvents.js';

const runTests = () => {
  console.log('Running EventBus tests...');
  const bus = new EventBus();

  let callCount = 0;
  const callback = (data) => {
    callCount++;
    assert.strictEqual(data.foo, 'bar');
  };

  // 1. Test subscription
  bus.on(GameEvents.PLAYER_MOVED, callback);
  bus.emit(GameEvents.PLAYER_MOVED, { foo: 'bar' });
  assert.strictEqual(callCount, 1);

  // 2. Test multiple listeners
  bus.on(GameEvents.PLAYER_MOVED, () => callCount++);
  bus.emit(GameEvents.PLAYER_MOVED, { foo: 'bar' });
  assert.strictEqual(callCount, 3); // 1 + 2 = 3

  // 3. Test unsubscription
  bus.off(GameEvents.PLAYER_MOVED, callback);
  bus.emit(GameEvents.PLAYER_MOVED, { foo: 'bar' });
  assert.strictEqual(callCount, 4); // Only the second listener fires

  console.log('✅ EventBus tests passed.');
};

runTests();
