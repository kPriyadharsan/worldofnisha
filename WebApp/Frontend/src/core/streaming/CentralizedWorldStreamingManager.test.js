/**
 * CentralizedWorldStreamingManager.test.js
 * Verification unit test suite for Centralized Open World Master Streaming Manager Architecture.
 */

import CentralizedWorldStreamingManager from './CentralizedWorldStreamingManager.js';
import WorldPartitionGrid from './WorldPartitionGrid.js';
import WorldStreamingSettings from './WorldStreamingSettings.js';
import NPCSimulationManager, { NPC_SIMULATION_TIERS } from './NPCSimulationManager.js';
import { CELL_STATES } from './WorldStreamingTypes.js';

function assert(condition, message) {
  if (!condition) {
    throw new Error(`Assertion Failed: ${message}`);
  }
}

export function runTests() {
  console.log('--- RUNNING CENTRALIZED MASTER OPEN WORLD STREAMING MANAGER TESTS ---');

  WorldPartitionGrid.clear();
  NPCSimulationManager.clear();

  // Test 1: Cell Requirement Matrix Evaluation (Requirement 2 & 12)
  const cellA = WorldPartitionGrid.getOrCreateCell(0, 0); // Near Local Player (0,0)
  cellA.addPlayerRequirement('local_player', CELL_STATES.ACTIVE);
  cellA.addMissionRequirement('mission_bounty_01');

  assert(cellA.requiredByPlayers.has('local_player'), 'Cell A should be required by local_player');
  assert(cellA.requiredByMissions.has('mission_bounty_01'), 'Cell A should be required by mission_bounty_01');
  assert(cellA.getRefCount() >= 2, 'Cell A reference count should be >= 2');
  console.log('✓ Test 1 Passed: Cell Requirement Matrix & Reference Counting');

  // Test 2: 8-Stage Cell Streaming State Machine Transitions (Requirement 4)
  cellA.state = CELL_STATES.UNLOADED;
  cellA.targetState = CELL_STATES.ACTIVE;

  // Step 1: UNLOADED -> PRELOADING
  CentralizedWorldStreamingManager.stepCellStateMachine(cellA);
  assert(cellA.state === CELL_STATES.PRELOADING, `Expected PRELOADING, got ${cellA.state}`);

  // Step 2: PRELOADING -> LOADING
  CentralizedWorldStreamingManager.stepCellStateMachine(cellA);
  assert(cellA.state === CELL_STATES.LOADING, `Expected LOADING, got ${cellA.state}`);

  // Step 3: LOADING -> LOADED
  CentralizedWorldStreamingManager.stepCellStateMachine(cellA);
  assert(cellA.state === CELL_STATES.LOADED, `Expected LOADED, got ${cellA.state}`);

  // Step 4: LOADED -> ACTIVE
  CentralizedWorldStreamingManager.stepCellStateMachine(cellA);
  assert(cellA.state === CELL_STATES.ACTIVE, `Expected ACTIVE, got ${cellA.state}`);
  console.log('✓ Test 2 Passed: 8-Stage Streaming State Machine Transitions');

  // Test 3: Deactivation & Safe Unload via Reference Counting
  cellA.targetState = CELL_STATES.UNLOADED;
  cellA.removePlayerRequirement('local_player');
  cellA.removeMissionRequirement('mission_bounty_01');

  assert(cellA.getRefCount() === 0, 'Cell A refCount should drop to 0');
  assert(cellA.canSafelyUnload(), 'Cell A should be safe to unload');

  // Step 5: ACTIVE -> DEACTIVATING
  CentralizedWorldStreamingManager.stepCellStateMachine(cellA);
  assert(cellA.state === CELL_STATES.DEACTIVATING, `Expected DEACTIVATING, got ${cellA.state}`);

  // Step 6: DEACTIVATING -> LOADED
  CentralizedWorldStreamingManager.stepCellStateMachine(cellA);
  assert(cellA.state === CELL_STATES.LOADED, `Expected LOADED, got ${cellA.state}`);

  // Step 7: LOADED -> UNLOADING
  CentralizedWorldStreamingManager.stepCellStateMachine(cellA);
  assert(cellA.state === CELL_STATES.UNLOADING, `Expected UNLOADING, got ${cellA.state}`);

  // Step 8: UNLOADING -> UNLOADED
  CentralizedWorldStreamingManager.stepCellStateMachine(cellA);
  assert(cellA.state === CELL_STATES.UNLOADED, `Expected UNLOADED, got ${cellA.state}`);
  console.log('✓ Test 3 Passed: Deactivation & Safe Unload via Reference Counting');

  // Test 4: Tiered NPC Simulation Level Control (Requirement 9)
  const tierActive = NPCSimulationManager.computeNPCSimulationTier(CELL_STATES.ACTIVE, 30, false);
  const tierLoaded = NPCSimulationManager.computeNPCSimulationTier(CELL_STATES.LOADED, 150, false);
  const tierUnloaded = NPCSimulationManager.computeNPCSimulationTier(CELL_STATES.UNLOADED, 500, false);

  assert(tierActive === NPC_SIMULATION_TIERS.TIER_0_FULL, `Expected TIER_0_FULL, got ${tierActive}`);
  assert(tierLoaded === NPC_SIMULATION_TIERS.TIER_1_SIMPLIFIED, `Expected TIER_1_SIMPLIFIED, got ${tierLoaded}`);
  assert(tierUnloaded === NPC_SIMULATION_TIERS.DESPAWNED, `Expected DESPAWNED, got ${tierUnloaded}`);
  console.log('✓ Test 4 Passed: Tiered NPC Simulation Levels');

  // Test 5: Prioritized Memory Pressure Eviction (Never Sacrifice Gameplay Content)
  WorldStreamingSettings.configure({ maxLoadedCells: 0, memoryBudgetMb: 32, unloadGracePeriodMs: 0 });

  const cellGameplay = WorldPartitionGrid.getOrCreateCell(0, 0);
  cellGameplay.state = CELL_STATES.ACTIVE;
  cellGameplay.requiredByGameplay = true; // Gameplay critical

  const cellDistant = WorldPartitionGrid.getOrCreateCell(8, 8);
  cellDistant.state = CELL_STATES.LOADED;
  cellDistant.priorityScore = 10;

  CentralizedWorldStreamingManager.enforcePrioritizedMemoryPressureEviction();
  assert(cellGameplay.state === CELL_STATES.ACTIVE, 'Gameplay critical cell must NOT be evicted');
  assert(cellDistant.state === CELL_STATES.UNLOADED, 'Distant unrequested cell should be evicted under memory pressure');
  console.log('✓ Test 5 Passed: Prioritized Memory Pressure Eviction (Gameplay Content Protected)');

  console.log('=== ALL 5 MASTER STREAMING MANAGER TESTS PASSED PERFECTLY ===');
}

runTests();
