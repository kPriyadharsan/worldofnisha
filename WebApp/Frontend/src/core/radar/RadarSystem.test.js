/**
 * RadarSystem.test.js
 * Verification unit test suite for RDR2 Style Circular Open-World Radar Architecture.
 */

import RadarSettings, { RADAR_ZOOM_MODES, ROTATION_MODES, DETAIL_TIERS } from './RadarSettings.js';
import RadarManager from './RadarManager.js';

function assert(condition, message) {
  if (!condition) {
    throw new Error(`Assertion Failed: ${message}`);
  }
}

export function runTests() {
  console.log('--- RUNNING RDR2 CIRCULAR RADAR SYSTEM TESTS ---');
  RadarSettings.enableAutoZoom = false; // Disable auto zoom for static unit tests

  RadarManager.clearWaypoints();
  RadarManager.updatePlayerState({ x: 0, y: 0, z: 0 }, 0);

  // Test 1: World-to-Radar Coordinate Transformation Math (Requirement 7)
  const centerPx = 105;
  const rangeMeters = 160;
  const targetPt = RadarManager.worldToRadarCoords(80, 0, centerPx, rangeMeters);

  assert(targetPt.x > centerPx, 'Point 80m East should have radar X > centerPx');
  assert(targetPt.y === centerPx, 'Point 80m East should have radar Y == centerPx in North-Up');
  console.log('✓ Test 1 Passed: World-to-Radar Coordinate Transformation Math');

  // Test 2: Heading Rotation Vector Transformation (Requirement 6)
  RadarSettings.setRotationMode(ROTATION_MODES.HEADING_UP);
  RadarManager.updatePlayerState({ x: 0, y: 0, z: 0 }, Math.PI / 2);
  RadarManager.updateSmoothRotation(1.0); // Step lerp to target heading
  const rotatedPt = RadarManager.worldToRadarCoords(80, 0, centerPx, rangeMeters);
  assert(Math.round(rotatedPt.x) === centerPx, '80m East while facing East should project to straight ahead top of radar');
  console.log('✓ Test 2 Passed: Heading Rotation Vector Transformation');

  // Test 3: Smooth Zoom Interpolation & Lerp Math (Requirements 10, 11, 14)
  RadarSettings.setZoomMode(RADAR_ZOOM_MODES.CLOSE); // Target: 60m
  RadarManager.updateSmoothZoom(0.05); // Step lerp 50ms

  assert(RadarManager.smoothRangeMeters < 160, 'Smooth zoom range should lerp down from 160m towards 60m');
  assert(RadarManager.smoothRangeMeters > 60, 'Smooth zoom range should NOT snap instantly to 60m');

  // Complete lerp steps
  for (let i = 0; i < 20; i++) RadarManager.updateSmoothZoom(0.1);
  assert(RadarManager.smoothRangeMeters === 60, 'Smooth zoom should reach target 60m smoothly');
  console.log('✓ Test 3 Passed: Smooth Zoom Lerp Interpolation (Zero Snapping)');

  // Test 4: Dynamic Map Detail Tier Filtering (Requirements 16, 17, 18, 19, 20)
  RadarSettings.setZoomMode(RADAR_ZOOM_MODES.CLOSE);
  RadarManager.updateSmoothZoom(1.0);
  assert(RadarManager.getDetailTier() === DETAIL_TIERS.CLOSE, '60m range should select CLOSE detail tier');

  RadarSettings.setZoomMode(RADAR_ZOOM_MODES.FAR);
  RadarManager.updateSmoothZoom(1.0);
  assert(RadarManager.getDetailTier() === DETAIL_TIERS.FAR, '380m range should select FAR detail tier');
  console.log('✓ Test 4 Passed: Dynamic Map Detail Level Filtering (Radar LOD)');

  // Test 5: Strictly Fixed Physical Viewport & Clamped Limits (Requirements 1, 8, 13)
  assert(RadarSettings.hudSizePx === 210, 'Physical HUD diameter MUST remain strictly 210px');

  RadarSettings.configure({ minZoomLimit: 40, maxZoomLimit: 500 });
  RadarManager.smoothRangeMeters = 600;
  RadarManager.updateSmoothZoom(0.1);
  assert(RadarManager.smoothRangeMeters <= 500, 'Zoom range must be clamped to max limit 500m');
  console.log('✓ Test 5 Passed: Fixed Physical Viewport & Clamped Limits');

  console.log('=== ALL 5 RDR2 CIRCULAR RADAR TESTS PASSED PERFECTLY ===');
}

runTests();
