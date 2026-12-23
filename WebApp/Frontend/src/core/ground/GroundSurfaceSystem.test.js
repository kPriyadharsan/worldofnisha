/**
 * GroundSurfaceSystem.test.js
 * Verification script for the Global Ground Surface System
 */

import { GroundSurfaceSystem, SURFACE_TYPES, DEFAULT_SURFACE_PROFILES } from './GroundSurfaceSystem.js';

function runTests() {
  console.log('====================================================');
  console.log('   RUNNING GROUND SURFACE SYSTEM INTEGRITY TESTS    ');
  console.log('====================================================\n');

  let passedCount = 0;
  let totalCount = 0;

  function assert(condition, testName) {
    totalCount++;
    if (condition) {
      console.log(`[PASS] ${testName}`);
      passedCount++;
    } else {
      console.error(`[FAIL] ${testName}`);
    }
  }

  // 1. Verify all 16 supported surface types exist in SURFACE_TYPES enum
  const REQUIRED_TYPES = [
    'GRASS', 'SHORT_GRASS', 'DRY_GRASS', 'DIRT', 'COMPACTED_DIRT',
    'MUD', 'WET_MUD', 'SAND', 'ROCK', 'STONE', 'PEBBLE',
    'FOREST_FLOOR', 'FARM_SOIL', 'ROAD_DUST', 'WET_GRASS', 'SHALLOW_WATER_EDGE'
  ];

  REQUIRED_TYPES.forEach((typeKey) => {
    assert(SURFACE_TYPES[typeKey] === typeKey, `SURFACE_TYPES enum contains ${typeKey}`);
  });

  // 2. Verify all 16 surface baseline profiles exist and contain all 8 queried attributes
  REQUIRED_TYPES.forEach((typeKey) => {
    const profile = GroundSurfaceSystem.getProfile(typeKey);
    assert(!!profile, `Profile exists for ${typeKey}`);
    assert(profile.surfaceType === typeKey, `${typeKey} exposes surfaceType`);
    assert(typeof profile.movementMultiplier === 'number', `${typeKey} exposes movementMultiplier`);
    assert(typeof profile.footstepType === 'string', `${typeKey} exposes footstepType`);
    assert(typeof profile.footstepVFX === 'object', `${typeKey} exposes footstepVFX`);
    assert(typeof profile.footstepAudio === 'object', `${typeKey} exposes footstepAudio`);
    assert(typeof profile.deformationType === 'string', `${typeKey} exposes deformationType`);
    assert(typeof profile.navigationCost === 'number', `${typeKey} exposes navigationCost`);
    assert(typeof profile.weatherResponse === 'object', `${typeKey} exposes weatherResponse`);
  });

  // 3. Test Regional Queries across map coordinates
  console.log('\n--- Regional Surface Identification Queries ---');
  
  // Valentine Main Street Center (x = -500, z = 350)
  const valCenter = GroundSurfaceSystem.getSurfaceAt(-500, 350);
  assert(valCenter.surfaceType === SURFACE_TYPES.COMPACTED_DIRT, `Valentine center main street resolves to COMPACTED_DIRT (got ${valCenter.surfaceType})`);

  // Valentine Main Street Sides (x = -500, z = 355)
  const valSides = GroundSurfaceSystem.getSurfaceAt(-500, 355);
  assert(valSides.surfaceType === SURFACE_TYPES.ROAD_DUST, `Valentine road sides resolve to ROAD_DUST (got ${valSides.surfaceType})`);

  // Valentine Main Street Edges (x = -500, z = 360)
  const valEdges = GroundSurfaceSystem.getSurfaceAt(-500, 360);
  assert(valEdges.surfaceType === SURFACE_TYPES.PEBBLE, `Valentine road edges resolve to PEBBLE (got ${valEdges.surfaceType})`);

  // Valentine Stables & Mud Pens (x = -486, z = 305)
  const valStables = GroundSurfaceSystem.getSurfaceAt(-486, 305);
  assert(valStables.surfaceType === SURFACE_TYPES.WET_MUD, `Valentine stables resolve to WET_MUD (got ${valStables.surfaceType})`);

  // Valentine Saloon Entrance (x = -515, z = 359)
  const valSaloon = GroundSurfaceSystem.getSurfaceAt(-515, 359);
  assert(valSaloon.surfaceType === SURFACE_TYPES.COMPACTED_DIRT, `Valentine Saloon entrance resolves to COMPACTED_DIRT (got ${valSaloon.surfaceType})`);

  // Valentine Church Lawn (x = -405, z = 350)
  const valLawn = GroundSurfaceSystem.getSurfaceAt(-405, 350);
  assert(valLawn.surfaceType === SURFACE_TYPES.SHORT_GRASS, `Valentine Church lawn resolves to SHORT_GRASS (got ${valLawn.surfaceType})`);

  // Chadwick Ranch Agricultural Soil (x = -580, z = 390)
  const chadwickFarm = GroundSurfaceSystem.getSurfaceAt(-580, 390);
  assert(chadwickFarm.surfaceType === SURFACE_TYPES.FARM_SOIL, `Chadwick Ranch resolves to FARM_SOIL (got ${chadwickFarm.surfaceType})`);

  // Dakota Creek Crossing (x = -500, z = 245)
  const dakotaCreek = GroundSurfaceSystem.getSurfaceAt(-500, 245);
  assert(dakotaCreek.surfaceType === SURFACE_TYPES.SHALLOW_WATER_EDGE, `Dakota Creek crossing resolves to SHALLOW_WATER_EDGE (got ${dakotaCreek.surfaceType})`);

  // Heartlands Ridge Lookout (x = -590, z = 300)
  const heartlandsRidge = GroundSurfaceSystem.getSurfaceAt(-590, 300);
  assert(heartlandsRidge.surfaceType === SURFACE_TYPES.ROCK, `Heartlands Ridge resolves to ROCK (got ${heartlandsRidge.surfaceType})`);

  // Tsushima Sakai Estate (x = 360, z = 20)
  const tsuEstate = GroundSurfaceSystem.getSurfaceAt(360, 20);
  assert(tsuEstate.surfaceType === SURFACE_TYPES.SHORT_GRASS, `Tsushima Sakai estate resolves to SHORT_GRASS (got ${tsuEstate.surfaceType})`);

  // Tsushima Lake Omi Shore (x = 380, z = 140)
  const lakeOmiShore = GroundSurfaceSystem.getSurfaceAt(380, 140);
  assert(lakeOmiShore.surfaceType === SURFACE_TYPES.SHALLOW_WATER_EDGE, `Lake Omi core resolves to SHALLOW_WATER_EDGE (got ${lakeOmiShore.surfaceType})`);

  // Rhodes Red Farm Soil (x = -110, z = -120)
  const rhodesFarm = GroundSurfaceSystem.getSurfaceAt(-110, -120);
  assert(rhodesFarm.surfaceType === SURFACE_TYPES.FARM_SOIL, `Rhodes south farm fields resolve to FARM_SOIL (got ${rhodesFarm.surfaceType})`);

  // Saint Denis City Center (x = 50, z = 350)
  const sdCenter = GroundSurfaceSystem.getSurfaceAt(50, 350);
  assert(sdCenter.surfaceType === SURFACE_TYPES.STONE, `Saint Denis city center resolves to STONE (got ${sdCenter.surfaceType})`);

  // Cumberland Forest Cliff Ridges (x = -370, z = 300)
  const cumForest = GroundSurfaceSystem.getSurfaceAt(-370, 300);
  assert(cumForest.surfaceType === SURFACE_TYPES.FOREST_FLOOR || cumForest.surfaceType === SURFACE_TYPES.ROCK, `Cumberland Forest resolves to FOREST_FLOOR/ROCK (got ${cumForest.surfaceType})`);

  // Solid Highway Bridge Deck (x = -30, z = 57.5)
  const bridgeSurface = GroundSurfaceSystem.getSurfaceAt(-30, 57.5);
  assert(bridgeSurface.surfaceType === SURFACE_TYPES.STONE, `Bridge deck resolves to STONE (got ${bridgeSurface.surfaceType})`);

  // 4. Test Common Profile Mutation Propagation across regions!
  console.log('\n--- Common Baseline Profile Propagation Test ---');
  // Mutate DIRT baseline movementMultiplier from 0.95 -> 0.77
  GroundSurfaceSystem.updateSurfaceProfile(SURFACE_TYPES.DIRT, { movementMultiplier: 0.77 });

  const rhodesRoadDir = GroundSurfaceSystem.getSurfaceAt(-110, -60);
  assert(rhodesRoadDir.surfaceType === SURFACE_TYPES.DIRT, `Rhodes road identifies as DIRT`);
  assert(rhodesRoadDir.movementMultiplier === 0.77, `Rhodes DIRT automatically updated to 0.77 via central DIRT profile update!`);

  // Reset profiles back to clean baseline
  GroundSurfaceSystem.resetProfiles();
  const rhodesRoadReset = GroundSurfaceSystem.getSurfaceAt(-110, -60);
  assert(rhodesRoadReset.movementMultiplier === 0.95, `Profile reset restores DIRT movementMultiplier to baseline (0.95)`);

  // 5. Test Weather Response Transformation
  console.log('\n--- Weather Response Transformation Test ---');
  const dryGrassQuery = GroundSurfaceSystem.getSurfaceAt(200, -200, null, { isRaining: false });
  assert(dryGrassQuery.surfaceType === SURFACE_TYPES.GRASS, `Clear weather resolves to GRASS`);

  const rainGrassQuery = GroundSurfaceSystem.getSurfaceAt(200, -200, null, { isRaining: true });
  assert(rainGrassQuery.surfaceType === SURFACE_TYPES.WET_GRASS, `Rain weather transforms GRASS to WET_GRASS (got ${rainGrassQuery.surfaceType})`);

  console.log('\n====================================================');
  console.log(`  RESULTS: ${passedCount} / ${totalCount} TESTS PASSED`);
  console.log('====================================================');

  if (passedCount !== totalCount) {
    process.exit(1);
  }
}

runTests();
