/**
 * PredictiveStreaming.test.js
 * Verification unit test suite for Intelligent Predictive Streaming Architecture.
 */

import { CELL_STATES, CONTENT_TYPES } from './WorldStreamingTypes.js';
import WorldStreamingSettings, { SUB_ITEM_PRIORITIES } from './WorldStreamingSettings.js';
import WorldPartitionGrid from './WorldPartitionGrid.js';
import PredictiveTracker from './PredictiveTracker.js';
import RoutePredictor from './RoutePredictor.js';
import WorldStreamingManager from './WorldStreamingManager.js';

function assert(condition, message) {
  if (!condition) {
    throw new Error(`Assertion Failed: ${message}`);
  }
}

export function runTests() {
  console.log('--- RUNNING INTELLIGENT PREDICTIVE STREAMING TESTS ---');

  WorldPartitionGrid.clear();

  // Test 1: Kinematics Tracking & Velocity
  PredictiveTracker.reset();
  PredictiveTracker.update({ x: 0, y: 0, z: 0 });
  PredictiveTracker.update({ x: 10, y: 0, z: 0 });

  assert(PredictiveTracker.speed > 0, 'Speed should be greater than 0');
  assert(PredictiveTracker.headingDir.x > 0.9, 'Heading direction should be positive X');
  console.log('✓ Test 1 Passed: Kinematics & Velocity Vector Tracking');

  // Test 2: Predictive Focal Center Calculation
  const predicted = PredictiveTracker.getPredictedCenterPosition();
  assert(predicted.x > 0, 'Predicted focal center should project forward ahead of player');
  assert(predicted.lookaheadMeters > 0, 'Lookahead distance should be positive');
  console.log('✓ Test 2 Passed: Predictive Center Position Projection');

  // Test 3: Directional Priority Scoring (Forward vs Rear Cells)
  const forwardScore = PredictiveTracker.calculateCellDirectionalScore(200, 0); // Ahead
  const rearScore = PredictiveTracker.calculateCellDirectionalScore(-200, 0);   // Behind

  assert(forwardScore.forwardDot > 0.8, `Forward dot should be ~1.0, got ${forwardScore.forwardDot}`);
  assert(rearScore.forwardDot < -0.8, `Rear dot should be ~-1.0, got ${rearScore.forwardDot}`);
  assert(forwardScore.score > rearScore.score, 'Forward cell must have higher priority score than rear cell');
  console.log('✓ Test 3 Passed: Directional Cell Priority Scoring');

  // Test 4: Route & Road Path Prediction Lookahead
  const predictedRouteCells = RoutePredictor.predictUpcomingRouteCells(300);
  assert(Array.isArray(predictedRouteCells), 'Should return array of cell keys');
  console.log('✓ Test 4 Passed: Road & Route Path Prediction');

  // Test 5: Sudden Direction Turn Detection
  PredictiveTracker.update({ x: 10, y: 0, z: 0 });
  PredictiveTracker.update({ x: 10, y: 0, z: 15 }); // 90 degree turn
  assert(PredictiveTracker.turnAngleDeltaRad > 0.5, 'Turn delta should detect sharp curve');
  console.log('✓ Test 5 Passed: Sudden Turn Angle Detection');

  // Test 6: Memory Budget & Max Loaded Cell Limit Eviction
  WorldPartitionGrid.clear();
  WorldStreamingSettings.configure({
    maxLoadedCells: 5,
    memoryBudgetMb: 64,
    unloadGracePeriodMs: 0,
  });

  // Populate grid with cells
  for (let x = -300; x <= 300; x += 100) {
    for (let z = -300; z <= 300; z += 100) {
      const cell = WorldPartitionGrid.getOrCreateCell(Math.floor(x / 100), Math.floor(z / 100));
      cell.state = CELL_STATES.LOADED;
      cell.targetState = CELL_STATES.LOADED;
    }
  }

  WorldStreamingManager.setPlayerPosition(0, 0, 0);
  WorldStreamingManager.reevaluateAllCellTargetStates();
  WorldStreamingManager.enforceMemoryAndCellLimits();

  const activeOrLoaded = WorldPartitionGrid.getAllCells().filter(
    (c) => c.state === CELL_STATES.LOADED || c.state === CELL_STATES.ACTIVE
  );
  assert(activeOrLoaded.length <= 5, `Expected <= 5 loaded cells, got ${activeOrLoaded.length}`);
  console.log('✓ Test 6 Passed: Memory Budget & Max Cell Limit Eviction');

  // Test 7: Sub-Item Prioritized Pipeline Mapping
  assert(
    WorldStreamingSettings.contentSubItemPriorities[CONTENT_TYPES.GAMEPLAY_OBJECTS] ===
      SUB_ITEM_PRIORITIES.GAMEPLAY_CRITICAL,
    'Gameplay objects must be priority 1'
  );
  assert(
    WorldStreamingSettings.contentSubItemPriorities[CONTENT_TYPES.DISTANT_ENV] ===
      SUB_ITEM_PRIORITIES.DISTANT_DECOR,
    'Distant env must be lowest priority 6'
  );
  console.log('✓ Test 7 Passed: Sub-Item Prioritized Pipeline Mapping');

  console.log('=== ALL 7 PREDICTIVE STREAMING TESTS PASSED PERFECTLY ===');
}

runTests();
