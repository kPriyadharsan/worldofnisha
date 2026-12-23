/**
 * AutoRadarZoom.test.js
 * Verification unit test suite for Intelligent Automatic Radar Zoom & Hysteresis System.
 */

import RadarSettings from './RadarSettings.js';
import RadarManager from './RadarManager.js';
import PredictiveTracker from '../streaming/PredictiveTracker.js';
import AutoRadarZoomManager from './AutoRadarZoomManager.js';

function assert(condition, message) {
  if (!condition) {
    throw new Error(`Assertion Failed: ${message}`);
  }
}

export function runTests() {
  console.log('--- RUNNING INTELLIGENT AUTOMATIC RADAR ZOOM TESTS ---');

  RadarManager.updatePlayerState({ x: 0, y: 0, z: 0 }, 0);
  RadarSettings.enableAutoZoom = true;

  // Test 1: Travel Mode Context Range Calculations (Requirements 1, 2)
  PredictiveTracker.activeVehicleMode = 'FOOT_STATIONARY';
  PredictiveTracker.speed = 0;
  const rangeStationary = AutoRadarZoomManager.calculateTargetRange({ x: 0, z: 0 });
  assert(rangeStationary <= 80, 'On-foot stationary mode must select closer range (<= 80m)');

  PredictiveTracker.activeVehicleMode = 'FOOT_RUN';
  PredictiveTracker.speed = 5.0;
  const rangeRun = AutoRadarZoomManager.calculateTargetRange({ x: 0, z: 0 });
  assert(rangeRun > rangeStationary, 'On-foot running mode must expand range relative to stationary mode');

  PredictiveTracker.activeVehicleMode = 'HORSE';
  PredictiveTracker.speed = 10.0;
  const rangeHorse = AutoRadarZoomManager.calculateTargetRange({ x: 0, z: 0 });
  assert(rangeHorse >= 180, 'Mounted horse mode must expand range (>= 180m)');
  console.log('✓ Test 1 Passed: Travel Mode Context Range Calculations');

  // Test 2: Anti-Oscillation Hysteresis Threshold Band (Requirement 4)
  const baseTarget = AutoRadarZoomManager.lastTargetRange;
  // Fluctuate speed slightly (+- 0.5m/s)
  PredictiveTracker.speed = 10.5;
  const hysteresisRange = AutoRadarZoomManager.calculateTargetRange({ x: 0, z: 0 });
  assert(
    hysteresisRange === baseTarget,
    'Small speed fluctuations within +/-15m hysteresis threshold must NOT trigger zoom oscillations'
  );
  console.log('✓ Test 2 Passed: Anti-Oscillation Hysteresis Threshold Band (+/- 15m)');

  // Test 3: Manual Player Zoom Override & Auto-Resumption (Requirements 6, 7)
  AutoRadarZoomManager.triggerManualOverride(200); // 200ms cooldown for test
  assert(AutoRadarZoomManager.isOverrideActive() === true, 'Manual zoom override must be active during cooldown');

  // Simulate cooldown expiration after 250ms
  const now = performance.now();
  AutoRadarZoomManager.manualOverrideUntil = now - 10;
  assert(AutoRadarZoomManager.isOverrideActive() === false, 'Auto-zoom must resume after override cooldown expires');
  console.log('✓ Test 3 Passed: Manual Player Zoom Override & Automatic Resumption');

  // Test 4: Smooth Range Lerping (Requirements 2, 3)
  RadarManager.smoothRangeMeters = 60;
  AutoRadarZoomManager.lastTargetRange = 180;
  RadarManager.updateSmoothZoom(0.016); // 16ms frame step

  assert(RadarManager.smoothRangeMeters > 60 && RadarManager.smoothRangeMeters < 180, 'Radar range must lerp smoothly without snapping');
  console.log('✓ Test 4 Passed: Smooth Range Lerp Interpolation (Zero Snapping)');

  console.log('=== ALL 4 INTELLIGENT AUTOMATIC RADAR ZOOM TESTS PASSED PERFECTLY ===');
}

runTests();
