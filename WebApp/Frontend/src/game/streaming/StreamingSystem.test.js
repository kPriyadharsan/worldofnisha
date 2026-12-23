import assert from 'assert';
import { StreamingSystem } from './StreamingSystem.js';

const runTests = async () => {
  console.log('Running StreamingSystem 2.0 tests...');

  // Mock runtime and game state
  const runtime = {
    worldRegistry: {},
    gameState: {
      get: (key) => {
        if (key === 'player.position') return { x: 0, y: 0, z: 0 };
        return null;
      }
    }
  };

  const streaming = new StreamingSystem(runtime);
  await streaming.init();

  // Test 1: First update builds initial PRELOADING cells
  streaming.update(0.016);
  assert.strictEqual(streaming.cells.size, 25, "Should evaluate 25 cells in a 150m radius bounding box (100m grid)");
  
  const metrics = streaming.getMetrics();
  assert.strictEqual(metrics.requested, 25, "25 cells should be requested for preload");

  // Test 2: Moving outside radius triggers Unloading
  runtime.gameState.get = (key) => {
    if (key === 'player.position') return { x: 5000, y: 0, z: 5000 };
    return null;
  };

  // Second update queues unload of old cells and load of new ones
  streaming.update(0.016); 
  
  // They were PRELOADING. Unloading a PRELOADING cell immediately cancels it to UNLOADED.
  streaming.update(0.016); 

  const m2 = streaming.getMetrics();
  assert.ok(m2.cancelled > 0, "Obsolete cells should be gracefully cancelled.");

  // Test 3: Budget constraints
  // If we set the budget to 0ms, the queue processing should halt immediately.
  streaming.budget.maxMsPerFrame = 0;
  
  runtime.gameState.get = (key) => {
    if (key === 'player.position') return { x: -5000, y: 0, z: -5000 }; // Move again
    return null;
  };
  
  const mBefore = streaming.getMetrics().requested;
  streaming.update(0.016);
  const mAfter = streaming.getMetrics().requested;
  
  assert.strictEqual(mBefore, mAfter, "No new cells should be processed if time budget is 0ms");

  console.log('✅ StreamingSystem tests passed.');
};

runTests();
