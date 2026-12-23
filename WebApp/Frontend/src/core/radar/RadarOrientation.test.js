/**
 * RadarOrientation.test.js
 * Verification unit test suite for Professional Radar Orientation Architecture.
 */

import RadarSettings, { ROTATION_MODES } from './RadarSettings.js';
import RadarManager from './RadarManager.js';

function assert(condition, message) {
  if (!condition) {
    throw new Error(`Assertion Failed: ${message}`);
  }
}

export function runTests() {
  console.log('--- RUNNING PROFESSIONAL RADAR ORIENTATION TESTS ---');

  RadarManager.updatePlayerState({ x: 0, y: 0, z: 0 }, 0);
  RadarManager.smoothHeadingRad = 0;

  // Test 1: Shortest-Arc Angular Lerp Math (Requirements 2, 3, 11)
  // Target: 359 degrees (-0.017 rad), Smooth: 1 degree (0.017 rad)
  const targetAngle = -0.017;
  RadarManager.smoothHeadingRad = 0.017;

  RadarManager.updatePlayerState({ x: 0, y: 0, z: 0 }, targetAngle);
  RadarManager.updateSmoothRotation(0.05); // Step 50ms

  const angleDiff = Math.abs(RadarManager.smoothHeadingRad - targetAngle);
  assert(angleDiff < 0.03, 'Shortest-arc lerp must step directly across 0 without full 360-degree spin glitches');
  console.log('✓ Test 1 Passed: Shortest-Arc Angular Lerp Math (Zero 360-deg Spin)');

  // Test 2: Mode 1 HEADING_UP vs Mode 2 NORTH_UP Coordinate Transformation (Requirements 1, 5, 7)
  const centerPx = 105;
  const rangeMeters = 160;

  // Set Facing East (Math.PI / 2)
  RadarManager.updatePlayerState({ x: 0, y: 0, z: 0 }, Math.PI / 2);
  RadarManager.smoothHeadingRad = Math.PI / 2;

  // Mode 1: HEADING_UP
  RadarSettings.setRotationMode(ROTATION_MODES.HEADING_UP);
  const ptHeadingUp = RadarManager.worldToRadarCoords(80, 0, centerPx, rangeMeters); // 80m East
  assert(Math.round(ptHeadingUp.x) === centerPx, 'In HEADING_UP, 80m East while facing East projects straight ahead (X == centerPx)');

  // Mode 2: NORTH_UP
  RadarSettings.setRotationMode(ROTATION_MODES.NORTH_UP);
  const ptNorthUp = RadarManager.worldToRadarCoords(80, 0, centerPx, rangeMeters); // 80m East
  assert(ptNorthUp.x > centerPx && Math.round(ptNorthUp.y) === centerPx, 'In NORTH_UP, 80m East projects right of center (X > centerPx, Y == centerPx)');
  console.log('✓ Test 2 Passed: Mode 1 HEADING_UP vs Mode 2 NORTH_UP Coordinate Transformations');

  // Test 3: Orientation Stability During Zooming (Requirement 10)
  RadarSettings.setRotationMode(ROTATION_MODES.HEADING_UP);
  const ptZoom160 = RadarManager.worldToRadarCoords(80, 0, centerPx, 160);
  const ptZoom320 = RadarManager.worldToRadarCoords(80, 0, centerPx, 320);

  assert(ptZoom160.x === ptZoom320.x, 'Orientation X alignment must remain strictly stable during zoom scaling');
  assert(ptZoom320.distanceMeters === 80, 'World distance calculation must remain accurate during zoom');
  console.log('✓ Test 3 Passed: Orientation Stability During Zoom Range Changes');

  // Test 4: Dynamic Orientation Mode Toggling (Requirement 1)
  RadarSettings.setRotationMode(ROTATION_MODES.HEADING_UP);
  const toggled = RadarSettings.toggleRotationMode();
  assert(toggled === ROTATION_MODES.NORTH_UP, 'Toggling HEADING_UP should return NORTH_UP');

  RadarSettings.setRotationMode(ROTATION_MODES.HEADING_UP); // Restore default
  console.log('✓ Test 4 Passed: Dynamic Orientation Mode Toggling API');

  console.log('=== ALL 4 PROFESSIONAL RADAR ORIENTATION TESTS PASSED PERFECTLY ===');
}

runTests();
