/**
 * RadarBlipSystem.test.js
 * Verification unit test suite for RDR2 Priority-Based Radar Blip System.
 */

import { BLIP_CATEGORIES, BLIP_CONFIGS } from './RadarBlipSettings.js';
import BlipPoolManager from './BlipPoolManager.js';
import RadarBlipSystem from './RadarBlipSystem.js';
import RadarManager from './RadarManager.js';

function assert(condition, message) {
  if (!condition) {
    throw new Error(`Assertion Failed: ${message}`);
  }
}

export function runTests() {
  console.log('--- RUNNING RDR2 PRIORITY-BASED RADAR BLIP TESTS ---');

  RadarManager.updatePlayerState({ x: 0, y: 0, z: 0 }, 0); // Player at origin

  // Test 1: Category Priority Sorting (Highest -> Medium -> Low) (Requirements 1 & 2)
  const rawBlips = [
    { id: 'shop_1', category: BLIP_CATEGORIES.SHOP, x: 20, z: 20 },
    { id: 'player_1', category: BLIP_CATEGORIES.PLAYER, x: 0, z: 0 },
    { id: 'waypoint_1', category: BLIP_CATEGORIES.WAYPOINT, x: 100, z: 100 },
    { id: 'enemy_1', category: BLIP_CATEGORIES.ENEMY, x: 30, z: 30 },
  ];

  const processed = RadarBlipSystem.processBlips(rawBlips, 0, 0, 0, 'HEADING_UP', 105, 160);

  assert(processed.length >= 3, 'Should process valid blips');
  assert(processed[0].category === BLIP_CATEGORIES.PLAYER, 'Player blip (priority 100) must be first');
  assert(processed[1].category === BLIP_CATEGORIES.WAYPOINT, 'Waypoint blip (priority 90) must be second');
  console.log('✓ Test 1 Passed: Category Priority Sorting (Highest -> Medium -> Low)');

  // Test 2: Distance-Based Opacity Fading (Requirements 7 & 8)
  const fadingBlips = [
    { id: 'near_shop', category: BLIP_CATEGORIES.SHOP, x: 20, z: 20 },   // 28m -> alpha 1.0
    { id: 'far_shop', category: BLIP_CATEGORIES.SHOP, x: 120, z: 120 },  // 170m > maxDistance 150 -> alpha 0.0 (filtered out)
  ];

  const faded = RadarBlipSystem.processBlips(fadingBlips, 0, 0, 0, 'HEADING_UP', 105, 160);
  const nearItem = faded.find((b) => b.id === 'near_shop');
  const farItem = faded.find((b) => b.id === 'far_shop');

  assert(nearItem && nearItem.alpha > 0.8, 'Near shop blip should have high alpha');
  assert(!farItem, 'Low-priority shop blip beyond max distance (150m) should be filtered out');
  console.log('✓ Test 2 Passed: Distance-Based Opacity Fading & Range Filtering');

  // Test 3: Off-Screen Directional Edge Clamping (Requirements 3, 4, 5, 6)
  const distantObjective = [
    { id: 'distant_waypoint', category: BLIP_CATEGORIES.WAYPOINT, x: 500, z: 500 }, // Off-screen waypoint
  ];

  const clamped = RadarBlipSystem.processBlips(distantObjective, 0, 0, 0, 'HEADING_UP', 105, 160);
  assert(clamped.length === 1, 'High-priority waypoint should remain on radar');
  assert(clamped[0].isClampedToEdge === true, 'Off-screen high-priority waypoint must be clamped to radar rim');
  assert(typeof clamped[0].edgeAngleRad === 'number', 'Clamped blip must compute directional edge angle');
  console.log('✓ Test 3 Passed: Off-Screen Directional Edge Clamping');

  // Test 4: Spatial Overcrowding Prevention & Clustering (Requirements 9 & 10)
  const overlappingBlips = [
    { id: 'b1', category: BLIP_CATEGORIES.IMPORTANT_NPC, x: 10, z: 10 },
    { id: 'b2', category: BLIP_CATEGORIES.FRIENDLY_NPC, x: 10.5, z: 10.5 }, // Within 12px threshold
  ];

  const clustered = RadarBlipSystem.processBlips(overlappingBlips, 0, 0, 0, 'HEADING_UP', 105, 160);
  const primaryBlip = clustered.find((b) => b.id === 'b1');
  const secondaryBlip = clustered.find((b) => b.id === 'b2');

  assert(primaryBlip && primaryBlip.clusterCount > 1, 'Primary blip should accumulate cluster count > 1');
  assert(secondaryBlip && secondaryBlip.isClustered === true, 'Secondary overlapping blip should be marked isClustered');
  console.log('✓ Test 4 Passed: Spatial Overcrowding Prevention & Clustering (12px threshold)');

  // Test 5: Memory Object Pooling via BlipPoolManager (Requirement 17)
  const initialPoolCap = BlipPoolManager.getPoolCapacity();
  assert(initialPoolCap >= 50, 'BlipPoolManager should pre-allocate memory pool capacity');

  BlipPoolManager.releaseAll();
  assert(BlipPoolManager.active.length === 0, 'Releasing pool should return all items to free list');
  console.log('✓ Test 5 Passed: Memory Object Pooling via BlipPoolManager (0 GC Hitching)');

  console.log('=== ALL 5 PRIORITY-BASED RADAR BLIP TESTS PASSED PERFECTLY ===');
}

runTests();
