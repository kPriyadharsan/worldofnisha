/**
 * RadarStreamingIntegration.test.js
 * Verification unit test suite for Radar & World Streaming System Integration Architecture.
 */

import RadarSettings from './RadarSettings.js';
import RadarManager from './RadarManager.js';
import CentralizedWorldStreamingManager from '../streaming/CentralizedWorldStreamingManager.js';

function assert(condition, message) {
  if (!condition) {
    throw new Error(`Assertion Failed: ${message}`);
  }
}

export function runTests() {
  console.log('--- RUNNING RADAR & WORLD STREAMING INTEGRATION TESTS ---');

  RadarManager.updatePlayerState({ x: 0, y: 0, z: 0 }, 0);
  CentralizedWorldStreamingManager.setPlayerPosition(0, 0, 0);
  CentralizedWorldStreamingManager.update({ x: 0, y: 0, z: 0 });

  // Test 1: Decoupling of RadarWorldRange vs WorldStreamingRange (Requirements 1, 4, 9, 10, 12)
  const initialLoadedCells = CentralizedWorldStreamingManager.getLoadedCellCount();

  // Zoom radar out to maximum viewing range (380m)
  RadarSettings.setZoomMode('FAR');
  RadarManager.smoothRangeMeters = 380;
  CentralizedWorldStreamingManager.update({ x: 0, y: 0, z: 0 });

  const postZoomLoadedCells = CentralizedWorldStreamingManager.getLoadedCellCount();
  assert(
    postZoomLoadedCells === initialLoadedCells,
    'Zooming out the radar MUST NOT trigger distant 3D cell geometry loading in CentralizedWorldStreamingManager'
  );
  console.log('✓ Test 1 Passed: Decoupling of RadarWorldRange vs WorldStreamingRange (Zero Unnecessary 3D Asset Loading)');

  // Test 2: Rapid Travel / Teleport High-Priority Streaming Source Creation (Requirements 6, 8)
  const targetX = 1200;
  const targetY = 0;
  const targetZ = -800;

  RadarManager.handleTeleportOrFastTravel(targetX, targetY, targetZ);

  const teleportSource = CentralizedWorldStreamingManager.sources.get('teleport_target');
  assert(teleportSource !== undefined, 'Rapid travel/teleport must register high-priority streaming source in CentralizedWorldStreamingManager');
  assert(teleportSource.priority === 10, 'Teleport streaming source must have highest priority (10)');
  assert(teleportSource.position.x === targetX && teleportSource.position.z === targetZ, 'Teleport source position must match destination coords');
  console.log('✓ Test 2 Passed: Rapid Travel / Teleport High-Priority Streaming Source Creation');

  // Test 3: Streaming & Radar Telemetry Summary Accuracy (Requirement 13)
  const telemetry = RadarManager.getStreamingTelemetry();
  assert(typeof telemetry.radarRange === 'number', 'Telemetry must return radar range');
  assert(typeof telemetry.streamingRange === 'number', 'Telemetry must return 3D streaming range');
  assert(typeof telemetry.preloadRange === 'number', 'Telemetry must return predictive preload range');
  assert(typeof telemetry.loadedCellCount === 'number', 'Telemetry must return loaded 3D cell count');
  assert(Array.isArray(telemetry.visibleRadarRegions), 'Telemetry must return visible radar regions list');
  console.log('✓ Test 3 Passed: Streaming & Radar Telemetry Summary Accuracy (F3 Overlay)');

  console.log('=== ALL 3 RADAR & WORLD STREAMING INTEGRATION TESTS PASSED PERFECTLY ===');
}

runTests();
