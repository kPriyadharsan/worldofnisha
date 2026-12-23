/**
 * MultiplayerRegionRadar.test.js
 * Verification unit test suite for Master Top-Left RDR2 Circular Radar Architecture.
 */

import RadarSettings from './RadarSettings.js';
import RadarManager from './RadarManager.js';
import AutoRadarZoomManager from './AutoRadarZoomManager.js';
import { BLIP_CATEGORIES } from './RadarBlipSettings.js';

function assert(condition, message) {
  if (!condition) {
    throw new Error(`Assertion Failed: ${message}`);
  }
}

export function runTests() {
  console.log('--- RUNNING MULTIPLAYER & REGION DIRECTION RADAR TESTS ---');

  RadarManager.updatePlayerState({ x: 0, y: 0, z: 0 }, 0);

  // Test 1: Top-Left Position Configuration (Requirement 1)
  assert(RadarSettings.position.top === 24 && RadarSettings.position.left === 24, 'Radar HUD position must be configured to Top-Left (top: 24px, left: 24px)');
  console.log('✓ Test 1 Passed: Master Top-Left HUD Position Configuration (top: 24px, left: 24px)');

  // Test 2: Nearby Region Directional Rim Indicators (Requirements 1, 3)
  const features = RadarManager.getGeographicFeatures(160, 105);
  const regionBlips = features.processedBlips.filter((b) => b.category === BLIP_CATEGORIES.REGION);

  assert(regionBlips.length > 0, 'Radar must calculate nearby region blips');
  const edgeClampedRegion = regionBlips.find((b) => b.isClampedToEdge === true);
  assert(edgeClampedRegion !== undefined, 'Distant neighboring region must clamp to outer rim with directional angle');
  console.log('✓ Test 2 Passed: Nearby Region Directional Rim Indicators');

  // Test 3: Multiplayer Teammate Proximity Auto-Zoom Expansion (Requirements 4, 11)
  RadarSettings.enableAutoZoom = true;
  RadarManager.setDynamicEntity('teammate_1', {
    x: 200,
    z: 200,
    category: BLIP_CATEGORIES.MULTIPLAYER_PLAYER,
    type: 'remote_player',
    label: 'Player2',
  });

  const expandedRange = AutoRadarZoomManager.calculateTargetRange({ x: 0, z: 0 });
  assert(expandedRange >= 220, 'Auto-zoom must expand range to encompass nearby teammate (200m away)');
  console.log('✓ Test 3 Passed: Multiplayer Teammate Proximity Auto-Zoom Expansion');

  // Test 4: Distant Teammate Edge-Clamped Rim Indicator (Requirement 11)
  RadarManager.setDynamicEntity('teammate_far', {
    x: 800,
    z: 800,
    category: BLIP_CATEGORIES.MULTIPLAYER_PLAYER,
    type: 'remote_player',
    label: 'DistantPlayer',
  });

  const farFeatures = RadarManager.getGeographicFeatures(160, 105);
  const farTeammateBlip = farFeatures.processedBlips.find((b) => b.id === 'teammate_far');

  assert(farTeammateBlip && farTeammateBlip.isClampedToEdge === true, 'Distant teammate must clamp to outer rim in target direction');
  console.log('✓ Test 4 Passed: Distant Teammate Edge-Clamped Directional Rim Indicator');

  console.log('=== ALL 4 MULTIPLAYER & REGION DIRECTION RADAR TESTS PASSED PERFECTLY ===');
}

runTests();
