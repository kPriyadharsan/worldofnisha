/**
 * RadarAdjustment.test.js
 * Verification unit test suite for M-Key Physical Radar Size Adjustment System.
 */

import RadarSettings, { HUD_SIZE_PRESETS } from './RadarSettings.js';
import RadarManager from './RadarManager.js';

function assert(condition, message) {
  if (!condition) {
    throw new Error(`Assertion Failed: ${message}`);
  }
}

export function runTests() {
  console.log('--- RUNNING M-KEY RADAR SIZE ADJUSTMENT TESTS ---');

  RadarManager.updatePlayerState({ x: 0, y: 0, z: 0 }, 0);
  RadarManager.smoothHeadingRad = 0;

  // Test 1: Physical Size Adjustment Independence from Geographic Range (Requirements 4, 5, 6)
  const initialWorldRange = RadarManager.smoothRangeMeters;
  RadarSettings.setHudSizePx(280); // Set to Large Preset (280px)

  assert(RadarSettings.hudSizePx === 280, 'Physical HUD size must update to 280px');
  assert(RadarManager.smoothRangeMeters === initialWorldRange, 'Geographic world range must remain completely untouched when physical size changes');
  console.log('✓ Test 1 Passed: Physical Size Adjustment Independence from Geographic Range');

  // Test 2: Clamped Size Bounds (Requirement 16)
  RadarSettings.setHudSizePx(50); // Below min
  assert(RadarSettings.hudSizePx === RadarSettings.minHudSizePx, 'Size must clamp to minHudSizePx (140px)');

  RadarSettings.setHudSizePx(500); // Above max
  assert(RadarSettings.hudSizePx === RadarSettings.maxHudSizePx, 'Size must clamp to maxHudSizePx (340px)');
  console.log('✓ Test 2 Passed: Clamped Physical Size Bounds (140px - 340px)');

  // Test 3: Dynamic Center Point Recalculation (Requirements 8, 9)
  RadarSettings.setHudSizePx(200);
  const pt200 = RadarManager.worldToRadarCoords(0, 0); // Player position
  assert(pt200.x === 100 && pt200.y === 100, 'Player position (0,0) must project to center (100, 100) for 200px HUD');

  RadarSettings.setHudSizePx(300);
  const pt300 = RadarManager.worldToRadarCoords(0, 0);
  assert(pt300.x === 150 && pt300.y === 150, 'Player position (0,0) must project to center (150, 150) for 300px HUD');
  console.log('✓ Test 3 Passed: Dynamic Center Point Recalculation (C = size / 2)');

  // Test 4: Size Presets API (Requirement 7)
  RadarSettings.setHudSizePx(HUD_SIZE_PRESETS.SMALL);
  assert(RadarSettings.hudSizePx === 160, 'Small preset must set size to 160px');

  RadarSettings.setHudSizePx(HUD_SIZE_PRESETS.DEFAULT);
  assert(RadarSettings.hudSizePx === 210, 'Default preset must set size to 210px');
  console.log('✓ Test 4 Passed: Size Presets API (Small 160px, Default 210px, Large 280px)');

  console.log('=== ALL 4 M-KEY RADAR SIZE ADJUSTMENT TESTS PASSED PERFECTLY ===');
}

runTests();
