import * as THREE from 'three';
import { WORLD_COORDINATES, TERRAIN_CONFIG } from '../../core/map/WorldCoordinateConfig.js';

// Intentional Rhodes bridge-approach / terrain-pad anchor (25m south of town center to keep bridge approach clear)
const RHODES_BRIDGE_APPROACH = { x: -110, z: -85 };

// Helper to calculate shortest distance to a 2D line segment
export const distanceToSegment = (px, pz, ax, az, bx, bz) => {
  const l2 = (ax - bx)**2 + (az - bz)**2;
  if (l2 === 0) return Math.sqrt((px - ax)**2 + (pz - az)**2);
  let t = ((px - ax) * (bx - ax) + (pz - az) * (bz - az)) / l2;
  t = Math.max(0, Math.min(1, t));
  return Math.sqrt((px - (ax + t * (bx - ax)))**2 + (pz - (az + t * (bz - az)))**2);
};

// Shared height math for natural terrain (hills, valleys, coastal slopes, roads) WITHOUT elevated bridge deck overrides
export const getNaturalTerrainHeight = (x, z) => {
  // 1. Coordinates of the 7 islands
  const d1 = Math.sqrt(x*x + z*z); // V1
  const d2 = Math.sqrt((x + 33)**2 + (z + 33)**2); // V2
  const d3 = Math.sqrt((x + 60)**2 + (z + 60)**2); // Modern City
  const d4 = Math.sqrt((x - 70)**2 + (z - 40)**2); // Military Base & Factory
  const d5 = Math.sqrt((x - 50)**2 + (z + 40)**2); // Hangar Zone
  const d6 = Math.sqrt((x - 50)**2 + (z - 110)**2); // Shipyard & Crane Dock
  const d7 = Math.sqrt((x - 110)**2 + (z + 30)**2); // Observatory

  // 2. Valentine Town Area (authoritative center from WorldCoordinateConfig)
  const valCenter = WORLD_COORDINATES.VALENTINE.CENTER;
  const valX = x - valCenter.x;
  const valZ = z - valCenter.z;
  const dVal = Math.sqrt(valX*valX + valZ*valZ);
  const inValValley = Math.max(0, 1 - dVal / 380);

  // 3. Paths between islands and connecting paths
  const dSeg1 = distanceToSegment(x, z, 0, 0, -33, -33); // V1 -> V2
  const dSeg2 = distanceToSegment(x, z, -33, -33, -60, -60); // V2 -> City
  const dSeg3 = distanceToSegment(x, z, 0, 0, 50, -40); // V1 -> Hangar
  const dSeg4 = distanceToSegment(x, z, 0, 0, 70, 40); // V1 -> Military
  const dSeg5 = distanceToSegment(x, z, 50, -40, 70, 40); // Hangar -> Military
  const dSeg6 = distanceToSegment(x, z, 70, 40, 50, 110); // Military -> Shipyard
  const dSeg7 = distanceToSegment(x, z, 70, 40, 110, -30); // Military -> Observatory
  const dSeg8 = distanceToSegment(x, z, 50, -40, 110, -30); // Hangar -> Observatory
  const dSegVal = distanceToSegment(x, z, -60, -60, -500, 350); // City -> Valentine highway

  // Base heights along path projections
  const t1 = Math.max(0, Math.min(1, (x * -33 + z * -33) / 2178));
  const targetBaseHeight1 = THREE.MathUtils.lerp(0.1, 0.8, t1);
  
  const t2 = Math.max(0, Math.min(1, ((x + 33) * -27 + (z + 33) * -27) / 1458));
  const targetBaseHeight2 = THREE.MathUtils.lerp(0.8, 0.2, t2);

  const t3 = Math.max(0, Math.min(1, (x * 50 + z * -40) / 4100));
  const targetBaseHeight3 = THREE.MathUtils.lerp(0.1, 0.25, t3);

  const t4 = Math.max(0, Math.min(1, (x * 70 + z * 40) / 6500));
  const targetBaseHeight4 = THREE.MathUtils.lerp(0.1, 0.4, t4);

  const tVal = Math.max(0, Math.min(1, (x * -500 + z * 350) / 372500));
  const targetBaseHeightVal = THREE.MathUtils.lerp(0.1, 0.22, tVal);

  let basePath = targetBaseHeight1;
  const minDistSeg = Math.min(dSeg1, dSeg2, dSeg3, dSeg4, dSeg5, dSeg6, dSeg7, dSeg8, dSegVal);
  if (minDistSeg === dSeg3) {
    basePath = targetBaseHeight3;
  } else if (minDistSeg === dSeg4) {
    basePath = targetBaseHeight4;
  } else if (minDistSeg === dSegVal) {
    basePath = targetBaseHeightVal;
  }

  // General Heartlands rolling hills & wind-swept prairie harmonics
  const hills1 = Math.sin(x * 0.025 + z * 0.018) * Math.cos(x * 0.018 - z * 0.022) * 2.5;
  const hills2 = Math.sin(x * 0.065 - z * 0.08) * 0.6;
  let y = hills1 + hills2 + 0.3;

  // Heartlands Ridge Lookout elevation (X ~ -590, Z ~ 300)
  const dRidge = Math.sqrt((x + 590)**2 + (z - 300)**2);
  if (dRidge < 35) {
    y += (1.0 - dRidge / 35) * 3.2;
  }

  // Caliban's Seat Sandstone Ridge Elevation (X ~ -620, Z ~ 200, Height ~ +14.5m)
  const dCaliban = Math.sqrt((x + 620)**2 + (z - 200)**2);
  if (dCaliban < 65) {
    const calibanFactor = 1.0 - dCaliban / 65;
    const ridgeShape = Math.cos((x + 620) * 0.08) * Math.sin((z - 200) * 0.08) * 1.8;
    y += calibanFactor * calibanFactor * 13.5 + ridgeShape;
  }

  // Dakota Creek Tributary Basin depression (Z ~ 245, X ~ -600 to -400)
  const dDakotaCreek = distanceToSegment(x, z, -600, 245, -400, 245);
  if (dDakotaCreek < 14.0) {
    const creekFactor = 1.0 - dDakotaCreek / 14.0;
    y -= creekFactor * 0.45;
  }

  // Northern Cumberland Forest cliffs (Z > 95)
  if (z > 95 && x > -140) {
    y += (z - 95) * 0.25 + Math.cos(x * 0.035) * 4.0;
  }

  // Island land boundaries
  const distToV1 = Math.max(0, d1 - 35);
  const distToV2 = Math.max(0, d2 - 22);
  const distToV3 = Math.max(0, d3 - 26);
  const distToV4 = Math.max(0, d4 - 45); // Military
  const distToV5 = Math.max(0, d5 - 35); // Hangar
  const distToV6 = Math.max(0, d6 - 45); // Shipyard
  const distToV7 = Math.max(0, d7 - 40); // Observatory
  const distToVal = Math.max(0, dVal - 350); // Valentine land

  const fallsCenter = WORLD_COORDINATES.CUMBERLAND_FALLS.CENTER;
  const dFalls = Math.sqrt((x - fallsCenter.x)**2 + (z - fallsCenter.z)**2); // Cumberland Falls area
  const distToFalls = Math.max(0, dFalls - 50);
  const dSegFallsRoute1 = distanceToSegment(x, z, -75, 15, fallsCenter.x, fallsCenter.z);
  const distToPathFalls = Math.max(0, dSegFallsRoute1 - 10.0);

  const subCenter = WORLD_COORDINATES.JAPANESE_SUBURBS.CENTER;
  const dSub = Math.sqrt((x - subCenter.x)**2 + (z - subCenter.z)**2); // Doraemon-inspired Japanese Suburb (Tokyo/Nerima)
  const distToSub = Math.max(0, dSub - 65);
  const dSegSubRoute1 = distanceToSegment(x, z, 35, 30, subCenter.x, subCenter.z); // Connecting road from main world to Suburb
  const dSegVal_Sub = distanceToSegment(x, z, valCenter.x, valCenter.z, subCenter.x, subCenter.z); // Valentine -> Suburb highway
  const dSegCity_Val = distanceToSegment(x, z, -60, -60, valCenter.x, valCenter.z); // Modern City -> Valentine
  const dSegSub_Mil = distanceToSegment(x, z, subCenter.x, subCenter.z, 70, 40); // Suburb -> Military Base
  const dSegFalls_City = distanceToSegment(x, z, fallsCenter.x, fallsCenter.z, -60, -60); // Cumberland Falls -> City

  // Rhodes Scarlett Meadows terrain pad / bridge approach anchor (intentionally (-110, -85))
  const dRhodes = Math.sqrt((x - RHODES_BRIDGE_APPROACH.x)**2 + (z - RHODES_BRIDGE_APPROACH.z)**2);
  const distToRhodes = Math.max(0, dRhodes - 60);
  const dSegCity_Rhodes = distanceToSegment(x, z, -60, -60, RHODES_BRIDGE_APPROACH.x, RHODES_BRIDGE_APPROACH.z); // City -> Rhodes highway

  const distToPathSub = Math.max(0, dSegSubRoute1 - 8.0);
  const distToPathValSub = Math.max(0, dSegVal_Sub - 8.0);
  const distToPathCityVal = Math.max(0, dSegCity_Val - 8.0);
  const distToPathSubMil = Math.max(0, dSegSub_Mil - 8.0);
  const distToPathFallsCity = Math.max(0, dSegFalls_City - 8.0);
  const distToPathCityRhodes = Math.max(0, dSegCity_Rhodes - 8.0);

  // Saint Denis Region (authoritative center from WorldCoordinateConfig)
  const sdCenter = WORLD_COORDINATES.SAINT_DENIS.CENTER;
  const dSD = Math.sqrt((x - sdCenter.x)**2 + (z - sdCenter.z)**2);
  const distToSD = Math.max(0, dSD - 180); // Massive area
  const dSegRhodes_SD = distanceToSegment(x, z, RHODES_BRIDGE_APPROACH.x, RHODES_BRIDGE_APPROACH.z, 50, 200); // Rhodes -> SD highway
  const distToPathRhodesSD = Math.max(0, dSegRhodes_SD - 10.0);

  // Tsushima Region (authoritative center from WorldCoordinateConfig)
  const tsuCenter = WORLD_COORDINATES.TSUSHIMA.CENTER;
  const dTsu = Math.sqrt((x - tsuCenter.x)**2 + (z - tsuCenter.z)**2);
  const distToTsu = Math.max(0, dTsu - 150); // Massive area
  const dSegNerima_Tsu = distanceToSegment(x, z, subCenter.x, subCenter.z, 270, tsuCenter.z); // Suburb -> Tsushima forest trail
  const distToPathNerimaTsu = Math.max(0, dSegNerima_Tsu - 8.0);

  const distToPath1 = Math.max(0, dSeg1 - 5.5);
  const distToPath2 = Math.max(0, dSeg2 - 5.5);
  const distToPath3 = Math.max(0, dSeg3 - 6.5);
  const distToPath4 = Math.max(0, dSeg4 - 6.5);
  const distToPath5 = Math.max(0, dSeg5 - 6.5);
  const distToPath6 = Math.max(0, dSeg6 - 6.5);
  const distToPath7 = Math.max(0, dSeg7 - 6.5);
  const distToPath8 = Math.max(0, dSeg8 - 6.5);
  const distToPathVal = Math.max(0, dSegVal - 6.5);

  const landDist = Math.min(
    distToV1, distToV2, distToV3, distToV4, distToV5, distToV6, distToV7, distToVal, distToFalls, distToSub, distToRhodes, distToSD, distToTsu,
    distToPath1, distToPath2, distToPath3, distToPath4, distToPath5, distToPath6, distToPath7, distToPath8, distToPathVal, distToPathFalls, distToPathSub,
    distToPathValSub, distToPathCityVal, distToPathSubMil, distToPathFallsCity, distToPathCityRhodes, distToPathRhodesSD, distToPathNerimaTsu
  );

  // Blend heights based on closest region
  if (dSub < 65) {
    const w = Math.max(0, Math.min(1, (65 - dSub) / 10));
    let localY = 0.22; // Flat residential street level
    
    // Sloping hill area on Street 2 (Hill Road)
    if (x > 90 && z > 105) {
      const hillFactor = Math.min(1.4, (x - 90) * 0.04 + (z - 105) * 0.05);
      localY += hillFactor;
    }
    
    // Concrete drainage canal channel bed along z = 70
    if (z > 68.5 && z < 71.5 && x > 65 && x < 155) {
      localY = -0.5; // canal water bed
    }
    
    y = THREE.MathUtils.lerp(y, localY, w);
  } else if (dTsu < 160) {
    const w = Math.max(0, Math.min(1, (160 - dTsu) / 25));
    
    // 1. Natural rolling countryside base (gentle noise hills & lowlands)
    const rollingHills = (Math.sin(x * 0.04) * Math.cos(z * 0.04) + Math.sin(x * 0.02 + z * 0.03)) * 0.8;
    let localY = 0.4 + rollingHills;

    // 2. Terraced Farmland Slope (South: z > 120)
    if (z > 120) {
      const terraceStep = Math.floor((z - 120) / 15) * 0.35;
      localY += terraceStep;
    }

    // 3. Sakai Estate Hill (North-East: x around 360, z around 20)
    const dSakaiHill = Math.sqrt((x - 360)**2 + (z - 20)**2);
    if (dSakaiHill < 45) {
      const hillFactor = (1.0 - dSakaiHill / 45);
      localY += (hillFactor * hillFactor) * 3.8;
    }

    // 4. Lake Omi Basin (Organic Irregular Shoreline: x around 380, z around 140)
    const organicLakeRadius = 45 + Math.sin(x * 0.1) * 4 + Math.cos(z * 0.1) * 5;
    const dLake = Math.sqrt((x - 380)**2 + (z - 140)**2);
    if (dLake < organicLakeRadius) {
      const depthFactor = (1.0 - dLake / organicLakeRadius);
      localY -= depthFactor * 2.8;
    }

    // 5. Mountain Shrine Ridge (East: x > 410, z < 70)
    if (x > 410 && z < 70) {
      const ridgeDist = (x - 410) * 0.08 + (70 - z) * 0.06;
      localY += Math.min(6.5, ridgeDist * 2.2);
    }

    // 6. Coastal Cliffs Drop (Far East: x > 450)
    if (x > 450) {
      localY -= (x - 450) * 0.6;
    }

    y = THREE.MathUtils.lerp(y, localY, w);
  } else if (dFalls < 60) {
    const w = Math.max(0, Math.min(1, (60 - dFalls) / 10));
    const dUpperRiver = distanceToSegment(x, z, -60, 18, -115, 20);
    const dLowerRiver = distanceToSegment(x, z, -126, 18, -160, 5);
    
    let localY = y;
    
    if (x > -115) {
      // Upper river valley area
      const inRiver = Math.max(0, 1 - dUpperRiver / 8.0);
      const inCanyon = Math.max(0, 1 - dUpperRiver / 24.0);
      let targetY = 1.0 + Math.sin(x * 0.15) * Math.cos(z * 0.15) * 0.6;
      targetY = THREE.MathUtils.lerp(targetY, 0.22, inRiver); // Flat riverbed height
      localY = THREE.MathUtils.lerp(localY, targetY, inCanyon);
    } else if (x < -125) {
      // Lower river canyon area
      const inRiver = Math.max(0, 1 - dLowerRiver / 10.0);
      const inCanyon = Math.max(0, 1 - dLowerRiver / 28.0);
      let targetY = 1.0 + Math.sin(x * 0.15) * Math.cos(z * 0.15) * 0.6;
      targetY = THREE.MathUtils.lerp(targetY, -0.4, inRiver); // Deeper pool height
      localY = THREE.MathUtils.lerp(localY, targetY, inCanyon);
    } else {
      // Falls drop area: x between -115 and -125
      const tVal = (-115 - x) / 10; // 0 at upper, 1 at lower
      let shelfY = THREE.MathUtils.lerp(0.22, -0.4, tVal);
      
      // Explore ledge behind waterfall (cave walkable space)
      const isLedge = x >= -122 && x <= -118.5 && z >= 13 && z <= 23;
      if (isLedge) {
        shelfY = 0.2;
      }
      
      const distToCanyonCenter = Math.abs(z - 18.0);
      const inChannel = Math.max(0, 1 - distToCanyonCenter / 12.0);
      
      let canyonWallY = 1.2 + Math.sin(x * 0.1) * Math.cos(z * 0.1) * 0.5;
      let targetY = THREE.MathUtils.lerp(canyonWallY, shelfY, inChannel);
      localY = THREE.MathUtils.lerp(localY, targetY, 0.95);
    }
    
    y = THREE.MathUtils.lerp(y, localY, w);
  } else if (d3 < 30) {
    const w = Math.max(0, Math.min(1, (30 - d3) / 12));
    y = THREE.MathUtils.lerp(basePath, 0.2, w);
  } else if (d4 < 50) {
    const w = Math.max(0, Math.min(1, (50 - d4) / 15));
    const ridgeX = x > 65 ? (x - 65) * 0.08 : 0;
    const ridgeZ = z > 35 ? (z - 35) * 0.08 : 0;
    const ridges = Math.min(2.8, (ridgeX + ridgeZ) * 0.8 + Math.max(0, Math.sin(x * 0.18) * Math.cos(z * 0.18)) * 1.5);
    y = THREE.MathUtils.lerp(basePath, 0.4 + ridges, w);
  } else if (d5 < 40) {
    const w = Math.max(0, Math.min(1, (40 - d5) / 12));
    y = THREE.MathUtils.lerp(basePath, 0.25, w);
  } else if (d6 < 45) {
    const w = Math.max(0, Math.min(1, (45 - d6) / 12));
    y = THREE.MathUtils.lerp(basePath, 0.15, w);
  } else if (d3 < d1 && d3 < d2 && d3 < d4 && d3 < d5 && d3 < d6 && d3 < d7 && d3 < dVal) {
    const w = Math.max(0, Math.min(1, (35 - d3) / 15));
    const cityFlat = 0.2 + Math.sin(x * 0.1) * Math.cos(z * 0.1) * 0.05;
    y = THREE.MathUtils.lerp(basePath, cityFlat, w);
  } else if (d4 < d1 && d4 < d2 && d4 < d3 && d4 < d5 && d4 < d6 && d4 < d7 && d4 < dVal) {
    const w = Math.max(0, Math.min(1, (35 - d4) / 15));
    const baseHills = 0.6 + Math.sin(x * 0.15) * Math.cos(z * 0.15) * 0.2;
    y = THREE.MathUtils.lerp(basePath, baseHills, w);
  } else if (d5 < d1 && d5 < d2 && d5 < d3 && d5 < d4 && d5 < d6 && d5 < d7 && d5 < dVal) {
    const w = Math.max(0, Math.min(1, (35 - d5) / 15));
    const hangarFlat = 0.25 + Math.sin(x * 0.08) * Math.cos(z * 0.08) * 0.04;
    y = THREE.MathUtils.lerp(basePath, hangarFlat, w);
  } else if (d6 < d1 && d6 < d2 && d6 < d3 && d6 < d4 && d6 < d5 && d6 < d7 && d6 < dVal) {
    const w = Math.max(0, Math.min(1, (35 - d6) / 15));
    const dockFlat = 0.15 + Math.sin(x * 0.05) * 0.03;
    y = THREE.MathUtils.lerp(basePath, dockFlat, w);
  } else if (d7 < d1 && d7 < d2 && d7 < d3 && d7 < d4 && d7 < d5 && d7 < d6 && d7 < dVal) {
    const w = Math.max(0, Math.min(1, (35 - d7) / 15));
    const mountainPeak = 1.2 + Math.sin(x * 0.2) * Math.cos(z * 0.2) * 0.4;
    y = THREE.MathUtils.lerp(basePath, mountainPeak, w);
  } else if (inValValley > 0) {
    const valleyHills = 0.16 + Math.sin(valX * 0.1) * Math.cos(valZ * 0.1) * 0.08;
    // Main Street natural slope & side drainage dips
    const dMainDist = Math.abs(valZ);
    const isMainStreet = dMainDist < 8.0 && Math.abs(valX) < 110 ? 1.0 : 0.0;
    const streetSlope = 0.16 + ((x + 555) / 120) * 0.10;
    const drainageDip = (dMainDist > 4.2 && dMainDist < 7.2) ? -0.05 : 0.0;
    
    y = THREE.MathUtils.lerp(basePath, valleyHills, inValValley);
    y = THREE.MathUtils.lerp(y, streetSlope + drainageDip + Math.sin(valX * 0.6) * 0.015, isMainStreet);
  } else if (dRhodes < 60) {
    const w = Math.max(0, Math.min(1, (60 - dRhodes) / 15));
    const localY = 0.35 + Math.sin(x * 0.08) * Math.cos(z * 0.08) * 0.12;
    y = THREE.MathUtils.lerp(y, localY, w);
  } else {
    const w = Math.max(0, Math.min(1, (35 - d1) / 15));
    y = THREE.MathUtils.lerp(basePath, 0.1, w);
  }

  // Fall off to ocean outside combined land boundary (smooth coastal transition)
  if (landDist > 0) {
    const edgeFactor = Math.min(1, landDist / 24.0);
    y = THREE.MathUtils.lerp(y, -5.0, edgeFactor);
  }

  // Walkable Valentine Railway Station Boarding Platform Elevation (+0.25m)
  if (x >= -450 && x <= -390 && z >= 271.5 && z <= 276.5) {
    y += 0.25;
  }

  // ---------------------------------------------------------
  // PHYSICAL TERRAIN MICRO-NOISE & SHAPE TOPOLOGY
  // ---------------------------------------------------------
  const physicalNoise = getTerrainPhysicalNoise(x, z);
  y += physicalNoise;

  // Smooth height leveling & natural roadside shoulders along global travel roads
  // Fade out at coastlines (landDist > 0) so roads never raise artificial dikes across open ocean.
  const roadLandMask = Math.max(0, 1.0 - landDist / 12.0);
  if (roadLandMask > 0) {
    const minGlobalRoadDist = Math.min(
      dSegVal_Sub, dSegCity_Val, dSegNerima_Tsu, dSegCity_Rhodes,
      dSegSubRoute1, dSegSub_Mil, dSegFalls_City, dSegFallsRoute1
    );

    if (minGlobalRoadDist < 8.0) {
      if (minGlobalRoadDist < 3.5) {
        // Road center: smooth flat driving/walking path
        const roadBlendFactor = Math.max(0, 1.0 - minGlobalRoadDist / 3.5) * roadLandMask;
        const smoothedRoadY = THREE.MathUtils.clamp(y - physicalNoise * 0.7, 0.15, 0.45);
        y = THREE.MathUtils.lerp(y, smoothedRoadY, roadBlendFactor * 0.9);
      } else if (minGlobalRoadDist < 5.0) {
        // Roadside drainage gutter / ditch depression
        const ditchFactor = Math.sin(((minGlobalRoadDist - 3.5) / 1.5) * Math.PI) * roadLandMask;
        y -= ditchFactor * 0.12;
      } else {
        // Roadside earthen embankment / berm
        const bermFactor = Math.sin(((minGlobalRoadDist - 5.0) / 3.0) * Math.PI) * roadLandMask;
        y += bermFactor * 0.08;
      }
    }
  }

  // ---------------------------------------------------------
  // BUILDING FOUNDATION PADS (Zero floating structures, zero clips)
  // ---------------------------------------------------------
  const pad = getBuildingPadWeight(x, z);
  if (pad.weight > 0) {
    y = THREE.MathUtils.lerp(y, pad.targetY, pad.weight * 0.85);
  }

  return y;
};

// Deterministic physical terrain noise generator filtered for the 4m terrain grid
// (Nyquist wavelength = 8m). Sub-grid micro-bumps belong in material normal/roughness maps.
export const getTerrainPhysicalNoise = (x, z) => {
  // Octave 1: Low-frequency rolling terrain variation (~43.6m wavelength, ~0.28m height)
  const o1 = Math.sin(x * 0.12 + z * 0.08) * Math.cos(x * 0.07 - z * 0.11) * 0.28;

  // Octave 2: Medium-frequency soil ridges & erosion lines (~14.0m wavelength, ~0.12m height)
  const o2 = Math.sin(x * 0.28 - z * 0.35) * Math.sin(x * 0.41 + z * 0.19) * 0.12;

  return o1 + o2;
};

// Foundation pad flattening helper to eliminate building clipping & floating
export const getBuildingPadWeight = (x, z) => {
  // Valentine Commercial Town Center Pad
  const valCenter = WORLD_COORDINATES.VALENTINE.CENTER;
  const dValPad = Math.sqrt((x - valCenter.x)**2 + (z - valCenter.z)**2);
  if (dValPad < 50) return { targetY: 0.16, weight: Math.max(0, 1 - dValPad / 50) };

  // Chadwick Ranch & Heartlands Dairy Barn Pad
  const dChadwickPad = Math.sqrt((x + 580)**2 + (z - 390)**2);
  if (dChadwickPad < 45) return { targetY: 0.22, weight: Math.max(0, 1 - dChadwickPad / 45) };

  // Valentine Station & Railroad Platform Pad
  const dStationPad = Math.sqrt((x + 420)**2 + (z - 282)**2);
  if (dStationPad < 35) return { targetY: 0.24, weight: Math.max(0, 1 - dStationPad / 35) };

  // Saint Denis City Plaza & Core Pad (smooth 20m edge falloff prevents cliff seams)
  const sdMinX = -50;
  const sdMaxX = 150;
  const sdMinZ = 250;
  const sdMaxZ = 480;
  const sdFalloff = 20;
  if (x >= sdMinX && x <= sdMaxX && z >= sdMinZ && z <= sdMaxZ) {
    return { targetY: 0.05, weight: 1.0 };
  }
  const sdDx = Math.max(sdMinX - x, 0, x - sdMaxX);
  const sdDz = Math.max(sdMinZ - z, 0, z - sdMaxZ);
  const sdEdgeDist = Math.hypot(sdDx, sdDz);
  if (sdEdgeDist < sdFalloff) {
    const t = 1 - sdEdgeDist / sdFalloff;
    return { targetY: 0.05, weight: t * t * (3 - 2 * t) }; // smoothstep
  }

  // Rhodes Town Center / Bridge Approach Pad (intentionally (-110, -85))
  const dRhodesPad = Math.sqrt((x - RHODES_BRIDGE_APPROACH.x)**2 + (z - RHODES_BRIDGE_APPROACH.z)**2);
  if (dRhodesPad < 48) return { targetY: 0.35, weight: Math.max(0, 1 - dRhodesPad / 48) };

  // Nerima Suburb Residential Pad
  const subCenter = WORLD_COORDINATES.JAPANESE_SUBURBS.CENTER;
  const dSubPad = Math.sqrt((x - subCenter.x)**2 + (z - subCenter.z)**2);
  if (dSubPad < 50 && !(z > 68.5 && z < 71.5)) return { targetY: 0.22, weight: Math.max(0, 1 - dSubPad / 50) };

  // Sakai Estate Pad
  const dSakaiPad = Math.sqrt((x - 360)**2 + (z - 20)**2);
  if (dSakaiPad < 30) return { targetY: 3.8, weight: Math.max(0, 1 - dSakaiPad / 30) };

  return { targetY: 0, weight: 0 };
};

/**
 * Samples the exact triangle-interpolated height of the rendered Three.js PlaneGeometry terrain
 * so physics/grounding always matches the visible ground surface without sub-grid discrepancy.
 * Matches PlaneGeometry(SIZE, SIZE, SEGMENTS, SEGMENTS) rotated -PI/2 around X:
 * triangles split each cell along (x0, z1) -> (x1, z0) (u + v = 1).
 */
export const getInterpolatedTerrainHeight = (x, z) => {
  const half = TERRAIN_CONFIG.HALF_SIZE;
  const cellSize = TERRAIN_CONFIG.CELL_SIZE;
  const segments = TERRAIN_CONFIG.SEGMENTS;

  const clampedX = Math.max(-half, Math.min(half, x));
  const clampedZ = Math.max(-half, Math.min(half, z));

  const gx = (clampedX + half) / cellSize;
  const gz = (clampedZ + half) / cellSize;

  const ix = Math.min(segments - 1, Math.floor(gx));
  const iz = Math.min(segments - 1, Math.floor(gz));

  const u = gx - ix;
  const v = gz - iz;

  const x0 = -half + ix * cellSize;
  const z0 = -half + iz * cellSize;
  const x1 = x0 + cellSize;
  const z1 = z0 + cellSize;

  const y00 = getNaturalTerrainHeight(x0, z0);
  const y10 = getNaturalTerrainHeight(x1, z0);
  const y01 = getNaturalTerrainHeight(x0, z1);
  const y11 = getNaturalTerrainHeight(x1, z1);

  if (u + v <= 1) {
    // Triangle (x0,z0), (x0,z1), (x1,z0)
    return y00 + u * (y10 - y00) + v * (y01 - y00);
  }
  // Triangle (x0,z1), (x1,z1), (x1,z0)
  return y11 + (1 - u) * (y01 - y11) + (1 - v) * (y10 - y11);
};

// Main height calculation for characters & props, including solid elevated bridge decks
export const getTerrainHeight = (x, z) => {
  if (!Number.isFinite(x) || !Number.isFinite(z)) {
    const spawn = WORLD_COORDINATES.VALENTINE.SPAWN;
    return getInterpolatedTerrainHeight(spawn.x, spawn.z);
  }

  const naturalY = getInterpolatedTerrainHeight(x, z);

  // ---------------------------------------------------------
  // PERFECT SOLID BRIDGE WALKABLE PATHS (STRICTLY BOUNDED TO VISIBLE MESH)
  // ---------------------------------------------------------

  // ---------------------------------------------------------
  // PERFECT SOLID BRIDGE WALKABLE PATHS (STRICTLY BOUNDED TO VISIBLE MESH)
  // ---------------------------------------------------------

  // 1. Saint Denis Highway Bridge (Rhodes [-110, -85] -> Saint Denis [50, 200], Usable Road Width = 7.0, DeckY = 3.75)
  const sdBridgeY = getBridgeElevation(x, z, -110, -85, 50, 200, 7.0, 3.75, 0.35, 0.2, 0.15);
  if (sdBridgeY !== null) return sdBridgeY;

  // 2. Village 1 -> Village 2 Bridge ([-12.8, -12.8] -> [-33, -33], Usable Width = 3.0, DeckY = 1.8)
  const vilBridgeY = getBridgeElevation(x, z, -12.8, -12.8, -33, -33, 3.0, 1.8, 0.1, 0.2, 0.15);
  if (vilBridgeY !== null) return vilBridgeY;

  // 3. Tsushima River Bridge ([350, 100] -> [380, 140], Usable Width = 3.0, DeckY = 2.0)
  const tsuBridgeY = getBridgeElevation(x, z, 350, 100, 380, 140, 3.0, 2.0, 0.4, 0.4, 0.15);
  if (tsuBridgeY !== null) return tsuBridgeY;

  // 4. Cumberland Falls Timber Log Bridge ([-129, 19] -> [-124, 19], Usable Width = 1.8, DeckY = 0.25)
  const logBridgeY = getBridgeElevation(x, z, -129, 19, -124, 19, 1.8, 0.25, 0.22, 0.22, 0.15);
  if (logBridgeY !== null) return logBridgeY;

  // 5. Nerima Suburban Canal Bridges ([90, 70] and [125, 70], Usable Width = 2.5, DeckY = 0.25)
  const canal1Y = getBridgeElevation(x, z, 90, 67.5, 90, 72.5, 2.5, 0.25, 0.18, 0.18, 0.15);
  if (canal1Y !== null) return canal1Y;

  const canal2Y = getBridgeElevation(x, z, 125, 67.5, 125, 72.5, 2.5, 0.25, 0.18, 0.18, 0.15);
  if (canal2Y !== null) return canal2Y;

  return naturalY;
};

/**
 * Helper to calculate exact bridge elevation ONLY when standing directly on the visible bridge deck.
 * Returns null if unclamped t is outside [0, 1] (empty land) or perpendicular distance > width / 2.
 */
export const getBridgeElevation = (px, pz, ax, az, bx, bz, width, deckY, startGroundY = 0.2, endGroundY = 0.2, rampFraction = 0.08) => {
  const dx = bx - ax;
  const dz = bz - az;
  const l2 = dx * dx + dz * dz;
  if (l2 === 0) return null;

  // Unclamped parameter t along line segment A -> B
  const t = ((px - ax) * dx + (pz - az) * dz) / l2;

  // STRICT END BOUNDS: Return null if player is outside the bridge length in empty land!
  if (t < 0.0 || t > 1.0) {
    return null;
  }

  // Perpendicular distance to the line segment
  const projX = ax + t * dx;
  const projZ = az + t * dz;
  const perpDist = Math.sqrt((px - projX) ** 2 + (pz - projZ) ** 2);

  // STRICT VISIBLE DECK WIDTH BOUNDS: Return null if player is outside visible deck width
  const halfWidth = width / 2;
  if (perpDist > halfWidth) {
    return null;
  }

  // Calculate deck height along progression t (start ramp -> main span -> end ramp)
  let targetY = deckY;
  if (t < rampFraction) {
    targetY = THREE.MathUtils.lerp(startGroundY, deckY, t / rampFraction);
  } else if (t > (1.0 - rampFraction)) {
    targetY = THREE.MathUtils.lerp(deckY, endGroundY, (t - (1.0 - rampFraction)) / rampFraction);
  }

  return targetY;
};

// Stable string hash function to generate deterministic seeds from object IDs
export const hashStringToInt = (str) => {
  if (!str) return 0;
  let hash = 0;
  for (let i = 0; i < str.length; i++) {
    hash = str.charCodeAt(i) + ((hash << 5) - hash);
  }
  return Math.abs(hash);
};
