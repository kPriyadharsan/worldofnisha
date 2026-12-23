/**
 * HLODSystem.test.js
 * Verification unit test suite for Hierarchical Level of Detail (HLOD) Architecture.
 */

import { LOD_LEVELS, DEFAULT_LOD_DISTANCES } from './LODTypes.js';
import LODManager from './LODManager.js';
import LODMeshFactory from './LODMeshFactory.js';
import HLODGenerator from './HLODGenerator.js';
import WorldPartitionGrid from '../streaming/WorldPartitionGrid.js';

function assert(condition, message) {
  if (!condition) {
    throw new Error(`Assertion Failed: ${message}`);
  }
}

export function runTests() {
  console.log('--- RUNNING HIERARCHICAL LEVEL OF DETAIL (HLOD) TESTS ---');

  WorldPartitionGrid.clear();
  HLODGenerator.clear();

  // Test 1: 5-Tier LOD Level Distance Classification (Requirement 1, 2, 7)
  const lodNear = LODManager.computeLODLevel('BUILDINGS', 30);  // <= 80m -> LOD 0
  const lodHigh = LODManager.computeLODLevel('BUILDINGS', 120); // <= 180m -> LOD 1
  const lodMed = LODManager.computeLODLevel('BUILDINGS', 240);  // <= 300m -> LOD 2
  const lodLow = LODManager.computeLODLevel('BUILDINGS', 380);  // <= 450m -> LOD 3
  const lodHLOD = LODManager.computeLODLevel('BUILDINGS', 600); // > 450m -> HLOD

  assert(lodNear === LOD_LEVELS.LOD_0, `Expected LOD_0, got ${lodNear}`);
  assert(lodHigh === LOD_LEVELS.LOD_1, `Expected LOD_1, got ${lodHigh}`);
  assert(lodMed === LOD_LEVELS.LOD_2, `Expected LOD_2, got ${lodMed}`);
  assert(lodLow === LOD_LEVELS.LOD_3, `Expected LOD_3, got ${lodLow}`);
  assert(lodHLOD === LOD_LEVELS.HLOD, `Expected HLOD, got ${lodHLOD}`);
  console.log('✓ Test 1 Passed: 5-Tier LOD Level Distance Classification');

  // Test 2: Separate LOD Distances for Different Content Types (Requirement 9)
  const vegNear = LODManager.computeLODLevel('VEGETATION', 50);  // Vegetation LOD 0 <= 60m
  const vegDistant = LODManager.computeLODLevel('VEGETATION', 400); // Vegetation HLOD > 300m
  assert(vegNear === LOD_LEVELS.LOD_0, 'Vegetation 50m should be LOD 0');
  assert(vegDistant === LOD_LEVELS.HLOD, 'Vegetation 400m should be HLOD');
  console.log('✓ Test 2 Passed: Content-Specific LOD Distances');

  // Test 3: LOD Mesh Proxy Creation (Requirement 6 & 10)
  const proxy = LODMeshFactory.createLODProxyMesh('house', 'LOD_3', '#64748b', [1, 1, 1]);
  assert(proxy.userData.isLODProxy === true, 'Mesh should be flagged as LOD proxy');
  assert(proxy.userData.lodLevel === 'LOD_3', 'Mesh LOD level should be LOD_3');
  console.log('✓ Test 3 Passed: Simplified Proxy Mesh Creation');

  // Test 4: Automated HLOD Cell Bake & Aggregation (Requirement 3, 4, 13)
  const cell = WorldPartitionGrid.getOrCreateCell(5, 5);
  cell.addObject({ type: 'house', x: 520, z: 520, color: '#b45309' });
  cell.addObject({ type: 'tree', x: 530, z: 510, color: '#047857' });

  const hlodGroup = HLODGenerator.bakeCellHLOD(cell);
  assert(hlodGroup !== null, 'Baked HLOD group should not be null');
  assert(hlodGroup.children.length === 2, `Expected 2 children in HLOD cluster, got ${hlodGroup.children.length}`);
  console.log('✓ Test 4 Passed: Automated Spatial Cell HLOD Bake & Aggregation');

  // Test 5: Smooth Cross-Fade Transition Opacity (Requirement 8)
  const normalAlpha = LODManager.calculateTransitionOpacity('BUILDINGS', 50, 'LOD_0');
  const boundaryAlpha = LODManager.calculateTransitionOpacity('BUILDINGS', 75, 'LOD_0'); // Near boundary 80m
  assert(normalAlpha === 1.0, 'Normal alpha should be 1.0');
  assert(boundaryAlpha < 1.0, 'Boundary alpha should cross-fade smooth opacity');
  console.log('✓ Test 5 Passed: Smooth Transition Opacity Calculation');

  // Test 6: Zero Gameplay Logic / Physics on HLOD Objects (Requirement 10)
  assert(hlodGroup.userData.isGameplayActive !== true, 'HLOD objects must not contain gameplay logic or active physics');
  console.log('✓ Test 6 Passed: Zero Physics / Logic Overhead on HLOD Proxies');

  console.log('=== ALL 6 HIERARCHICAL LOD TESTS PASSED PERFECTLY ===');
}

runTests();
