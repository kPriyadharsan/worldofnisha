/**
 * WorldStreamingManager.test.js
 * Verification unit tests for the World Partition Large-World Streaming Architecture.
 */

import { CELL_STATES, CONTENT_TYPES } from './WorldStreamingTypes.js';
import WorldStreamingSettings from './WorldStreamingSettings.js';
import SharedAssetPool from './SharedAssetPool.js';
import WorldPartitionGrid from './WorldPartitionGrid.js';
import WorldStreamingManager from './WorldStreamingManager.js';
import { mapCategoryToContentType } from './WorldAssetRegistrar.js';

function assert(condition, message) {
  if (!condition) {
    throw new Error(`Assertion Failed: ${message}`);
  }
}

export function runTests() {
  console.log('--- RUNNING WORLD STREAMING ARCHITECTURE TESTS ---');

  // Test 1: 2D Spatial Grid
  WorldPartitionGrid.clear();
  SharedAssetPool.clearAll();

  const coords = WorldPartitionGrid.worldToCellCoords(250, -150, 100);
  assert(coords.cellX === 2, `Expected cellX=2, got ${coords.cellX}`);
  assert(coords.cellZ === -2, `Expected cellZ=-2, got ${coords.cellZ}`);
  console.log('✓ Test 1 Passed: 2D Spatial Grid Coordinates');

  // Test 2: Category Mapping
  assert(mapCategoryToContentType('BUILDINGS', 'house') === CONTENT_TYPES.BUILDINGS, 'Building mapping failed');
  assert(mapCategoryToContentType('SHOP', 'saloon') === CONTENT_TYPES.SHOPS, 'Shop mapping failed');
  assert(mapCategoryToContentType('NATURE', 'tree') === CONTENT_TYPES.VEGETATION, 'Vegetation mapping failed');
  assert(mapCategoryToContentType('ROAD', 'dirt_path') === CONTENT_TYPES.ROADS, 'Road mapping failed');
  console.log('✓ Test 2 Passed: Content Type Mapping');

  // Test 3: Cell Loading State Machine
  const cell = WorldPartitionGrid.getOrCreateCell(0, 0);
  assert(cell.state === CELL_STATES.UNLOADED, 'Cell initial state should be UNLOADED');

  cell.targetState = CELL_STATES.ACTIVE;
  // Step 1: UNLOADED -> PRELOADING
  WorldStreamingManager.stepCellStateForward(cell);
  assert(cell.state === CELL_STATES.PRELOADING, 'Step 1 should be PRELOADING');

  // Step 2: PRELOADING -> LOADING
  WorldStreamingManager.stepCellStateForward(cell);
  assert(cell.state === CELL_STATES.LOADING, 'Step 2 should be LOADING');

  // Step 3: LOADING -> LOADED
  WorldStreamingManager.stepCellStateForward(cell);
  assert(cell.state === CELL_STATES.LOADED, 'Step 3 should be LOADED');

  // Step 4: LOADED -> ACTIVE
  WorldStreamingManager.stepCellStateForward(cell);
  assert(cell.state === CELL_STATES.ACTIVE, 'Step 4 should be ACTIVE');
  console.log('✓ Test 3 Passed: Cell Loading State Machine');

  // Test 4: Distance-Based Target State Evaluation
  WorldStreamingSettings.configure({
    baseLoadingRadius: 250,
    defaultActiveRadius: 100,
    defaultLoadedRadius: 250,
    defaultPreloadRadius: 400,
    hysteresisBuffer: 20,
  });

  WorldStreamingManager.setPlayerPosition(0, 0, 0);
  const cellClose = WorldPartitionGrid.getOrCreateCell(0, 0);
  const cellMid = WorldPartitionGrid.getOrCreateCell(2, 0);
  const cellFar = WorldPartitionGrid.getOrCreateCell(10, 10);

  WorldStreamingManager.reevaluateCellTargetState(cellClose);
  WorldStreamingManager.reevaluateCellTargetState(cellMid);
  WorldStreamingManager.reevaluateCellTargetState(cellFar);

  assert(cellClose.targetState === CELL_STATES.ACTIVE, 'cellClose target should be ACTIVE');
  assert(cellMid.targetState === CELL_STATES.LOADED, 'cellMid target should be LOADED');
  assert(cellFar.targetState === CELL_STATES.UNLOADED, 'cellFar target should be UNLOADED');
  console.log('✓ Test 4 Passed: Streaming Proximity Target States');

  // Test 5: Cell Pinning / Locking Mechanics
  const lockCell = WorldPartitionGrid.getOrCreateCell(5, 5);
  lockCell.state = CELL_STATES.ACTIVE;
  lockCell.targetState = CELL_STATES.UNLOADED;

  lockCell.addLock('quest_lock_1', 'ACTIVE_QUEST');
  assert(lockCell.isLocked() === true, 'Cell should be locked');

  WorldStreamingManager.reevaluateCellTargetState(lockCell);
  assert(lockCell.targetState === CELL_STATES.ACTIVE, 'Locked cell target should be ACTIVE');

  WorldStreamingManager.stepCellStateBackward(lockCell);
  assert(lockCell.state === CELL_STATES.ACTIVE, 'Locked cell should NOT unload');

  lockCell.removeLock('quest_lock_1');
  assert(lockCell.isLocked() === false, 'Cell should be unlocked');
  console.log('✓ Test 5 Passed: Cell Pinning/Locking Mechanics');

  // Test 6: Hysteresis Buffer
  WorldStreamingSettings.configure({
    defaultActiveRadius: 100,
    hysteresisBuffer: 30,
  });

  WorldStreamingManager.setPlayerPosition(0, 0, 0);
  const hystCell = WorldPartitionGrid.getOrCreateCell(1, 0);
  hystCell.state = CELL_STATES.ACTIVE;

  WorldStreamingManager.setPlayerPosition(-10, 0, 0);
  WorldStreamingManager.reevaluateCellTargetState(hystCell);
  assert(hystCell.targetState === CELL_STATES.ACTIVE, 'Hysteresis buffer should retain ACTIVE state');
  console.log('✓ Test 6 Passed: Hysteresis Buffer');

  // Test 7: Shared Asset Pool Reference Counting
  const geom1 = SharedAssetPool.getGeometry('box_proto', () => ({ type: 'BoxGeometry' }));
  const geom2 = SharedAssetPool.getGeometry('box_proto', () => ({ type: 'BoxGeometry' }));
  assert(geom1 === geom2, 'Geometries should be identical instance');
  assert(SharedAssetPool.getPoolStats().geometries === 1, 'Pool size should be 1');
  console.log('✓ Test 7 Passed: Shared Asset Pool');

  console.log('=== ALL 7 WORLD STREAMING TESTS PASSED PERFECTLY ===');
}

// Auto-run if executed directly
runTests();
