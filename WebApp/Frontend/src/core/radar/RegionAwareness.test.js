/**
 * RegionAwareness.test.js
 * Verification unit test suite for Dynamic Region-Awareness Architecture.
 */

import RegionMetadataRegistry, { BIOME_TYPES } from './RegionMetadataRegistry.js';
import RegionAwarenessManager from './RegionAwarenessManager.js';
import RadarManager from './RadarManager.js';
import { WORLD_COORDINATES } from '../map/WorldCoordinateConfig.js';

function assert(condition, message) {
  if (!condition) {
    throw new Error(`Assertion Failed: ${message}`);
  }
}

export function runTests() {
  console.log('--- RUNNING DYNAMIC REGION-AWARENESS RADAR TESTS ---');

  // Test 1: Dynamic Region Boundary Detection (Requirements 1, 2, 3, 4)
  RegionAwarenessManager.updatePlayerPosition(-480, 340); // Inside Valentine Hero Region
  let telemetry = RegionAwarenessManager.getTelemetry();

  assert(telemetry.currentRegionId === 'valentine_region', 'Player at (-480, 340) should be in valentine_region');
  assert(telemetry.currentBiome === BIOME_TYPES.TOWN, 'Valentine region biome should be town');
  console.log('✓ Test 1 Passed: Dynamic Region Boundary Detection');

  // Test 2: Smooth Priority Transition Buffer (Requirements 5, 6, 7, 8, 17)
  // Move player to boundary edge (-210, 340) near Valentine boundary (-200)
  RegionAwarenessManager.updatePlayerPosition(-210, 340);
  telemetry = RegionAwarenessManager.getTelemetry();

  assert(telemetry.currentRegionPriority > 0.0 && telemetry.currentRegionPriority <= 1.0, 'Boundary transition priority should be smooth lerp between 0.0 and 1.0');
  console.log('✓ Test 2 Passed: Smooth Priority Transition Buffer (Zero Snapping)');

  // Test 3: Contextual Biome Feature Weighting (Requirement 10)
  RegionAwarenessManager.updatePlayerPosition(-480, 340); // Inside Town (Valentine)
  const shopWeight = RegionAwarenessManager.getFeaturePriorityMultiplier({ type: 'shop' });
  assert(shopWeight > 1.0, 'Shop features in Town biome should receive boosted priority weight (> 1.0)');

  RegionAwarenessManager.updatePlayerPosition(
    WORLD_COORDINATES.CUMBERLAND_FALLS.CENTER.x,
    WORLD_COORDINATES.CUMBERLAND_FALLS.CENTER.z
  ); // Cumberland Falls (Mountain/Wilderness)
  const highwayWeight = RegionAwarenessManager.getFeaturePriorityMultiplier({ type: 'highway' });
  assert(highwayWeight > 1.0, 'Highway/River features in Mountain/Wilderness biome should receive boosted priority weight');
  console.log('✓ Test 3 Passed: Contextual Biome Feature Weighting');

  // Test 4: Dynamic Region Registration API (Requirements 12 & 13)
  const registered = RegionMetadataRegistry.registerRegion({
    id: 'blackwater_region',
    name: 'Blackwater Port City',
    biome: BIOME_TYPES.TOWN,
    center: { x: -900, z: 800 },
    bounds: { minX: -1100, maxX: -700, minZ: 600, maxZ: 1000 },
    radius: 300,
  });
  assert(registered === true, 'Should successfully register new region dynamically');

  RegionAwarenessManager.updatePlayerPosition(-900, 800);
  telemetry = RegionAwarenessManager.getTelemetry();
  assert(telemetry.currentRegionId === 'blackwater_region', 'Player at (-900, 800) should detect new blackwater_region');
  console.log('✓ Test 4 Passed: Dynamic Region Registration API');

  // Test 5: Region-Aware Geographic Feature Gathering (Requirements 9, 14, 15, 16)
  RadarManager.updatePlayerState({ x: -480, y: 0, z: 340 }, 0);
  const { landmarks, roads, regionTelemetry } = RadarManager.getGeographicFeatures(160);

  assert(Array.isArray(landmarks), 'Geographic features should return landmarks');
  assert(regionTelemetry.currentRegionId === 'valentine_region', 'RadarManager features should include region telemetry');
  console.log('✓ Test 5 Passed: Region-Aware Geographic Feature Gathering');

  console.log('=== ALL 5 DYNAMIC REGION-AWARENESS TESTS PASSED PERFECTLY ===');
}

runTests();
