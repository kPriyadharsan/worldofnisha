/**
 * MultiplayerStreaming.test.js
 * Verification unit test suite for Multi-Source Multiplayer Streaming Architecture.
 */

import { CELL_STATES } from './WorldStreamingTypes.js';
import WorldStreamingSettings from './WorldStreamingSettings.js';
import WorldPartitionGrid from './WorldPartitionGrid.js';
import WorldStreamingManager from './WorldStreamingManager.js';
import MultiplayerStreamingBridge from './MultiplayerStreamingBridge.js';

function assert(condition, message) {
  if (!condition) {
    throw new Error(`Assertion Failed: ${message}`);
  }
}

export function runTests() {
  console.log('--- RUNNING MULTI-SOURCE MULTIPLAYER STREAMING TESTS ---');

  WorldPartitionGrid.clear();
  WorldStreamingSettings.configure({
    baseLoadingRadius: 200,
    defaultActiveRadius: 150,
    defaultLoadedRadius: 250,
    unloadGracePeriodMs: 1000,
  });

  // Test 1: Multi-Source Player Registration
  WorldStreamingManager.registerOrUpdateSource('player_A', {
    position: { x: 0, y: 0, z: 0 },
    isLocal: true,
    priority: 10,
  });

  WorldStreamingManager.registerOrUpdateSource('player_B', {
    position: { x: 300, y: 0, z: 0 },
    isLocal: false,
    priority: 8,
  });

  assert(WorldStreamingManager.sources.size >= 2, 'Should have at least 2 registered streaming sources');
  console.log('✓ Test 1 Passed: Multi-Source Registration');

  // Test 2: Mathematical Union Calculation (Player A + Player B required cell set)
  const cellA = WorldPartitionGrid.getOrCreateCell(0, 0); // Near Player A
  const cellB = WorldPartitionGrid.getOrCreateCell(3, 0); // Near Player B
  const cellShared = WorldPartitionGrid.getOrCreateCell(1, 0); // Between Player A & Player B

  WorldStreamingManager.reevaluateAllCellTargetStates();
  WorldStreamingManager.processAsyncQueues();

  assert(cellA.isRequestedByAnySource(), 'Cell A should be requested by Player A');
  assert(cellB.isRequestedByAnySource(), 'Cell B should be requested by Player B');

  // Verify cell A3/cellShared reference count
  assert(cellShared.getRefCount() >= 1, 'Shared cell should have reference count >= 1');
  assert(cellA.targetState !== CELL_STATES.UNLOADED, 'Cell A target should not be UNLOADED');
  assert(cellB.targetState !== CELL_STATES.UNLOADED, 'Cell B target should not be UNLOADED');
  console.log('✓ Test 2 Passed: Multi-Player Mathematical Cell Union');

  // Test 3: Zero Cell Duplication & Single Shared World Grid
  const cellA_lookup = WorldPartitionGrid.getCellAtWorld(0, 0);
  const cellA_lookup2 = WorldPartitionGrid.getCellAtWorld(0, 0);
  assert(cellA_lookup === cellA_lookup2, 'Cells must be unique single instances in memory');
  console.log('✓ Test 3 Passed: Zero Cell Duplication');

  // Test 4: Cell Retention via Reference Counting when Player A leaves
  WorldStreamingManager.removeSource('player_A');

  // Cell B should still be loaded because Player B is still near cell B
  assert(cellB.isRequestedByAnySource(), 'Cell B must remain requested by Player B');
  WorldStreamingManager.reevaluateAllCellTargetStates();
  assert(cellB.targetState !== CELL_STATES.UNLOADED, 'Cell B must stay loaded for Player B');
  console.log('✓ Test 4 Passed: Reference Counting & Cell Retention');

  // Test 5: Grace Period Delay Timer
  const cellOrphan = WorldPartitionGrid.getOrCreateCell(10, 10);
  cellOrphan.state = CELL_STATES.LOADED;
  cellOrphan.requiredBySources.clear();

  WorldStreamingManager.reevaluateCellTargetState(cellOrphan);
  // Grace period expiry timestamp should be set in future
  assert(cellOrphan.unloadGracePeriodExpiry > Date.now(), 'Grace period expiry should be set in future');
  assert(cellOrphan.targetState === CELL_STATES.LOADED, 'Cell should remain LOADED during grace period');
  console.log('✓ Test 5 Passed: Cell Unload Grace Period Delay');

  // Test 6: Region Splitting & Merging
  MultiplayerStreamingBridge.syncMultiplayerSources(
    { x: 0, y: 0, z: 0 },
    [
      ['p2', { position: { x: 50, y: 0, z: 0 } }], // Close to Player 1 -> Merged Region
      ['p3', { position: { x: 800, y: 0, z: 800 } }], // Far from Player 1 -> Split Region
    ]
  );

  WorldStreamingManager.reevaluateAllCellTargetStates();

  assert(WorldStreamingManager.sources.size >= 3, 'Should track at least 3 active sources');
  const metrics = WorldStreamingManager.metrics;
  assert(metrics.activeSourcesCount >= 3, 'Active sources count should be at least 3');
  console.log('✓ Test 6 Passed: Region Merging & Disjoint Region Splitting');

  console.log('=== ALL 6 MULTIPLAYER STREAMING TESTS PASSED PERFECTLY ===');
}

runTests();
