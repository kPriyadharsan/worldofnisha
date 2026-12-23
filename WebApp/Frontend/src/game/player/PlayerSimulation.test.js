import assert from 'assert';
import { PlayerSimulation } from './PlayerSimulation.js';
import EventBus from '../events/EventBus.js';
import GameState from '../GameState.js';
import { GameCommands } from '../events/GameCommands.js';

// Mock runtime
const mockRuntime = {
  eventBus: new EventBus(),
  commandBus: {
    handlers: {},
    register(name, handler) {
      this.handlers[name] = handler;
    },
    execute(name, args) {
      if (this.handlers[name]) this.handlers[name](args);
    }
  },
  gameState: new GameState()
};

const runTests = async () => {
  console.log('Running PlayerSimulation tests...');
  const sim = new PlayerSimulation();
  
  await sim.init(mockRuntime);

  // Initial state should be at spawn
  assert.strictEqual(sim.state.position.x, -500);
  assert.strictEqual(sim.state.isMounted, false);

  // Send an intent to move forward
  sim.runtime.commandBus.execute(GameCommands.MOVE_PLAYER, {
    forward: true,
    cameraForward: { x: 0, z: 1 },
    cameraRight: { x: 1, z: 0 },
    sprint: false
  });

  // Step simulation by 1 second (delta = 1)
  sim.update(1, mockRuntime);

  // Speed is 6.0 for walking on foot. Moving forward (z=1).
  // Initial Z = 350. Next Z should be roughly 350 + 6 = 356.
  assert.ok(sim.state.position.z > 350);
  
  // Test Mount toggle
  sim.runtime.commandBus.execute(GameCommands.TOGGLE_MOUNT);
  sim.update(0.1, mockRuntime);
  assert.strictEqual(sim.state.isMounted, true);

  console.log('✅ All PlayerSimulation tests passed.');
};

runTests();
