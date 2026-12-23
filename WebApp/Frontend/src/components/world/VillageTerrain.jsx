import React, { useMemo, useEffect } from 'react';
import * as THREE from 'three';
import { getNaturalTerrainHeight, distanceToSegment } from './TerrainUtils';
import { WORLD_COORDINATES, TERRAIN_CONFIG } from '../../core/map/WorldCoordinateConfig.js';
import GroundSurfaceSystem, { SURFACE_TYPES } from '../../core/ground/GroundSurfaceSystem';
import GroundMaterialSystem, { getVegetationWearColor, GROUND_PALETTES } from '../../core/ground/GroundMaterialSystem';

// Hoisted static constants to eliminate per-vertex allocations in the 203,401-vertex loop
const BUILDING_ENTRANCES = [
  [-538, 359], [-515, 359], [-490, 359], [-470, 359], [-452, 359],
  [-525, 341], [-498, 341], [-478, 341], [-455, 341],
  [-475, 300], [-508, 300], [-420, 282],
];

// Path mask calculation for original Battle Islands & regional highways
function getPathIntensity(x, z, valCenter, subCenter, fallsCenter) {
  const d1 = Math.sqrt(x * x + z * z);
  if (d1 < 4.8) return { intensity: 1.0, type: 'clay' };

  const wx = x + Math.sin(z * 0.7) * 0.45;
  const wz = z + Math.cos(x * 0.7) * 0.45;

  // Plaza -> buildings paths inside Village 1
  const p1 = distanceToSegment(wx, wz, 0, 0, 0, -7.5);
  const p2 = distanceToSegment(wx, wz, 0, 0, 6.5, -2);
  const p3 = distanceToSegment(wx, wz, 0, 0, -6, -4.5);
  const p4 = distanceToSegment(wx, wz, 0, 0, 6, 4);
  const p5 = distanceToSegment(wx, wz, 0, 0, -10, 10);
  const p6 = distanceToSegment(wx, wz, 0, 0, 0.5, 8);
  const p7 = distanceToSegment(wx, wz, 0, 0, -13, -13);

  // Path 8: Connecting V1 bridge exit and V2 center
  const p8 = distanceToSegment(wx, wz, -12.8, -12.8, -33, -33);

  // Village 2 curved paths
  const p9 = distanceToSegment(wx, wz, -33, -33, -39, -33);
  const p10 = distanceToSegment(wx, wz, -33, -33, -31, -40);
  const p11 = distanceToSegment(wx, wz, -33, -33, -34, -24);
  const p12 = distanceToSegment(wx, wz, -33, -33, -25, -29);

  // Path 13: V2 -> Modern City
  const p13 = distanceToSegment(wx, wz, -33, -33, -60, -60);

  // Modern City street branches
  const p14 = distanceToSegment(wx, wz, -60, -60, -55, -60);
  const p15 = distanceToSegment(wx, wz, -60, -60, -63, -52);
  const p16 = distanceToSegment(wx, wz, -60, -60, -68, -64);

  const minDistClassic = Math.min(p1, p2, p3, p4, p5, p6, p7, p8, p9, p10, p11, p12, p13, p14, p15, p16);

  // Military / Free Fire / Global Road Network paths
  const p17 = distanceToSegment(wx, wz, 0, 0, 50, -40);
  const p18 = distanceToSegment(wx, wz, 0, 0, 70, 40);
  const p19 = distanceToSegment(wx, wz, 50, -40, 70, 40);
  const p20 = distanceToSegment(wx, wz, 70, 40, 50, 110);
  const p21 = distanceToSegment(wx, wz, 70, 40, 110, -30);
  const p22 = distanceToSegment(wx, wz, 50, -40, 110, -30);
  const pVal = distanceToSegment(wx, wz, 0, 0, valCenter.x, valCenter.z);

  // Global Inter-Region Highway Network
  const pValSub = distanceToSegment(wx, wz, valCenter.x, valCenter.z, subCenter.x, subCenter.z);
  const pCityVal = distanceToSegment(wx, wz, -60, -60, valCenter.x, valCenter.z);
  const pSubMil = distanceToSegment(wx, wz, subCenter.x, subCenter.z, 70, 40);
  const pFallsCity = distanceToSegment(wx, wz, fallsCenter.x, fallsCenter.z, -60, -60);
  const pSubRoute = distanceToSegment(wx, wz, 35, 30, subCenter.x, subCenter.z);

  // Doraemon Suburb Boxy Block Loop Grid
  const pBox1 = distanceToSegment(wx, wz, 65, 65, 145, 65);
  const pBox2 = distanceToSegment(wx, wz, 145, 65, 145, 135);
  const pBox3 = distanceToSegment(wx, wz, 145, 135, 65, 135);
  const pBox4 = distanceToSegment(wx, wz, 65, 135, 65, 65);

  const minDistMilitary = Math.min(p17, p18, p19, p20, p21, p22, pVal, pValSub, pCityVal, pSubMil, pFallsCity, pSubRoute, pBox1, pBox2, pBox3, pBox4);

  const pathWidth = 0.85;
  const milPathWidth = 1.35;

  if (minDistClassic < pathWidth) {
    return { intensity: 1.0, type: 'clay' };
  } else if (minDistClassic < pathWidth + 0.6) {
    return { intensity: 1.0 - (minDistClassic - pathWidth) / 0.6, type: 'clay' };
  }

  if (minDistMilitary < milPathWidth) {
    return { intensity: 1.0, type: 'asphalt' };
  } else if (minDistMilitary < milPathWidth + 0.6) {
    return { intensity: 1.0 - (minDistMilitary - milPathWidth) / 0.6, type: 'asphalt' };
  }

  return { intensity: 0.0, type: 'clay' };
}

export default function VillageTerrain() {
  // High-quality anti-tiling ground material with micro-normals & roughness maps
  const groundMaterial = useMemo(() => {
    return GroundMaterialSystem.createWorldGroundMaterial({
      roughness: 0.85,
      metalness: 0.05,
      normalScale: new THREE.Vector2(0.65, 0.65),
      useVertexColors: true,
      flatShading: false,
    });
  }, []);

  // Procedural terrain geometry driven by authoritative TERRAIN_CONFIG
  const terrainGeometry = useMemo(() => {
    const geometry = new THREE.PlaneGeometry(
      TERRAIN_CONFIG.SIZE,
      TERRAIN_CONFIG.SIZE,
      TERRAIN_CONFIG.SEGMENTS,
      TERRAIN_CONFIG.SEGMENTS
    );

    // Rotate so Y is "up" instead of Z
    geometry.rotateX(-Math.PI / 2);

    const positionAttr = geometry.attributes.position;
    const colorArray = new Float32Array(positionAttr.count * 3);

    // Hoisted reusable color scratch & palette instances (zero per-vertex allocations)
    const vertexColor = new THREE.Color();
    const colorPath = new THREE.Color('#d4b28c');
    const colorGrassDark = new THREE.Color('#2d6a4f');
    const colorGrassCountryAlt = new THREE.Color('#386629');
    const colorMudRoad = new THREE.Color('#4c3228');
    const colorTanDirt = new THREE.Color('#9c8065');
    const colorPrairieYellow = new THREE.Color('#b5a672');
    const colorPrairieGreen = new THREE.Color('#556b2f');
    const colorDarkRock = new THREE.Color('#3f3f46');
    const colorDarkRockAlt = new THREE.Color('#2a2a2a');
    const colorAsphalt = new THREE.Color('#1e293b');
    const colorAsphaltDark = new THREE.Color('#0f172a');
    const colorCanalA = new THREE.Color('#06b6d4');
    const colorCanalB = new THREE.Color('#0f766e');
    const colorLotA = new THREE.Color('#d97706');
    const colorLotB = new THREE.Color('#92400e');
    const colorSidewalkA = new THREE.Color('#e2e8f0');
    const colorSidewalkB = new THREE.Color('#cbd5e1');
    const colorLawnA = new THREE.Color('#4ade80');
    const colorLawnB = new THREE.Color('#16a34a');
    const colorWetRockA = new THREE.Color('#27272a');
    const colorWetRockB = new THREE.Color('#09090b');
    const colorTeal = new THREE.Color('#14b8a6');
    const colorBlue = new THREE.Color('#3b82f6');
    const colorIndigoA = new THREE.Color('#1e1b4b');
    const colorIndigoB = new THREE.Color('#172554');
    const colorCliffA = new THREE.Color('#2d3748');
    const colorCliffB = new THREE.Color('#1a202c');
    const colorRedEarth = new THREE.Color('#9a3412');
    const colorDustyOrange = new THREE.Color('#ea580c');
    const colorGreenCrops = new THREE.Color('#4d7c0f');
    const colorPineSoil = new THREE.Color('#3f2314');
    const colorTsuGrassA = new THREE.Color('#2f6f3e');
    const colorTsuGrassB = new THREE.Color('#4f772d');
    const colorTsuGold = new THREE.Color('#b0894a');
    const colorTsuStone = new THREE.Color('#57534e');
    const colorTsuCliff = new THREE.Color('#334155');
    const colorTsuLakeA = new THREE.Color('#0e7490');
    const colorTsuLakeB = new THREE.Color('#155e75');
    const colorTsuSand = new THREE.Color('#c2a878');

    const valCenter = WORLD_COORDINATES.VALENTINE.CENTER;
    const subCenter = WORLD_COORDINATES.JAPANESE_SUBURBS.CENTER;
    const fallsCenter = WORLD_COORDINATES.CUMBERLAND_FALLS.CENTER;
    const tsuCenter = WORLD_COORDINATES.TSUSHIMA.CENTER;

    for (let i = 0; i < positionAttr.count; i++) {
      const x = positionAttr.getX(i);
      const z = positionAttr.getZ(i);

      // Height math (natural ground/riverbed elevation without bridge spikes)
      const y = getNaturalTerrainHeight(x, z);
      positionAttr.setY(i, y);

      const valX = x - valCenter.x;
      const valZ = z - valCenter.z;
      const dVal = Math.sqrt(valX * valX + valZ * valZ);

      const { intensity: pathIntensity, type: pathType } = getPathIntensity(x, z, valCenter, subCenter, fallsCenter);

      const dSub = Math.sqrt((x - subCenter.x) ** 2 + (z - subCenter.z) ** 2);
      const dFalls = Math.sqrt((x - fallsCenter.x) ** 2 + (z - fallsCenter.z) ** 2);
      // Intentional Rhodes bridge-approach / terrain-pad anchor (-110, -85)
      const dRhodes = Math.sqrt((x + 110) ** 2 + (z + 85) ** 2);
      const dTsu = Math.sqrt((x - tsuCenter.x) ** 2 + (z - tsuCenter.z) ** 2);

      if (dSub < 75) {
        // Doraemon Japanese Suburban District (Tokyo/Nerima)
        const inCanal = z > 68.5 && z < 71.5 && x > 65 && x < 155;
        const inVacantLot = (x - 100) ** 2 + (z - 88) ** 2 < 144;
        const isSidewalkBorder =
          x > 62 && x < 148 && z > 62 && z < 138 &&
          (Math.abs(x - 65) < 3 || Math.abs(x - 145) < 3 || Math.abs(z - 65) < 3 || Math.abs(z - 135) < 3);

        if (inCanal) {
          vertexColor.copy(colorCanalA).lerp(colorCanalB, (Math.sin(x * 3.0) + 1.0) * 0.2);
        } else if (inVacantLot) {
          vertexColor.copy(colorLotA).lerp(colorLotB, (Math.sin(x * 1.5) * Math.cos(z * 1.5) + 1.0) * 0.2);
        } else if (isSidewalkBorder) {
          vertexColor.copy(colorSidewalkA).lerp(colorSidewalkB, (Math.sin(x * 8.0) + 1.0) * 0.1);
        } else if (pathIntensity > 0) {
          vertexColor.copy(colorAsphalt).lerp(colorAsphaltDark, pathIntensity * 0.6);
        } else {
          const lawnNoise = (Math.sin(x * 0.5) * Math.cos(z * 0.5) + 1.0) * 0.25;
          vertexColor.copy(colorLawnA).lerp(colorLawnB, lawnNoise);
        }
      } else if (dTsu < 160) {
        // Ghost of Tsushima Biome (Omi Province: moss grass, gold pampas, lake basin, shrine ridge, coastal cliffs)
        const dSakai = Math.sqrt((x - 360) ** 2 + (z - 20) ** 2);
        const organicLakeRadius = 45 + Math.sin(x * 0.1) * 4 + Math.cos(z * 0.1) * 5;
        const dLake = Math.sqrt((x - 380) ** 2 + (z - 140) ** 2);

        if (dLake < organicLakeRadius) {
          if (dLake < organicLakeRadius - 8) {
            const lakeNoise = (Math.sin(x * 0.2) * Math.cos(z * 0.2) + 1.0) * 0.5;
            vertexColor.copy(colorTsuLakeA).lerp(colorTsuLakeB, lakeNoise);
          } else {
            vertexColor.copy(colorTsuSand).lerp(colorTsuGrassB, (dLake - (organicLakeRadius - 8)) / 8);
          }
        } else if (x > 450) {
          const cliffNoise = (Math.sin(x * 0.25 + z * 0.2) + 1.0) * 0.35;
          vertexColor.copy(colorTsuCliff).lerp(colorDarkRockAlt, cliffNoise);
        } else if (x > 410 && z < 70) {
          const ridgeFactor = Math.min(1, ((x - 410) + (70 - z)) / 80);
          vertexColor.copy(colorTsuGrassA).lerp(colorTsuStone, ridgeFactor * 0.75);
        } else if (dSakai < 40) {
          const mossNoise = (Math.sin(x * 0.3) * Math.cos(z * 0.3) + 1.0) * 0.25;
          vertexColor.copy(colorTsuGrassA).lerp(colorTsuGrassB, mossNoise);
        } else if (z > 120 && x < 345) {
          const terraceRow = (Math.sin(z * 0.4) + 1.0) * 0.5;
          vertexColor.copy(colorTsuGold).lerp(colorTsuGrassB, terraceRow * 0.55);
        } else {
          const pampasNoise = (Math.sin(x * 0.05) * Math.cos(z * 0.05) + 1.0) * 0.5;
          vertexColor.copy(colorTsuGrassA).lerp(colorTsuGold, pampasNoise * 0.45);
        }

        if (pathIntensity > 0) {
          vertexColor.lerp(colorTanDirt, pathIntensity * 0.75);
        }
      } else if (dFalls < 60) {
        const dUpperRiver = distanceToSegment(x, z, -60, 18, -115, 20);
        const dLowerRiver = distanceToSegment(x, z, -126, 18, -160, 5);
        const isLedge = x >= -122 && x <= -118.5 && z >= 13 && z <= 23 && y >= 0.1 && y <= 0.3;

        if (isLedge) {
          vertexColor.copy(colorWetRockA).lerp(colorWetRockB, Math.sin(x * 5.0) * 0.1 + 0.1);
        } else if (x > -115 && dUpperRiver < 8.0) {
          const weight = dUpperRiver / 8.0;
          vertexColor.copy(colorTeal).lerp(colorBlue, 0.5).lerp(colorTanDirt, weight * 0.7);
        } else if (x < -125 && dLowerRiver < 10.0) {
          const weight = dLowerRiver / 10.0;
          vertexColor.copy(colorIndigoA).lerp(colorIndigoB, 0.4).lerp(colorMudRoad, weight * 0.6);
        } else if (x >= -125 && x <= -115 && Math.abs(z - 18.0) < 12.0) {
          vertexColor.copy(colorCliffA).lerp(colorCliffB, ((Math.sin(x * 2.0) + 1.0) / 2.0) * 0.3);
        } else if (x > -115 && dUpperRiver < 15.0) {
          const bankWeight = (dUpperRiver - 8.0) / 7.0;
          vertexColor.copy(colorMudRoad).lerp(colorPrairieYellow, bankWeight * 0.5 + 0.2);
        } else if (x < -125 && dLowerRiver < 18.0) {
          const bankWeight = (dLowerRiver - 10.0) / 8.0;
          vertexColor.copy(colorMudRoad).lerp(colorPrairieGreen, bankWeight * 0.4 + 0.1);
        } else {
          const noise = (Math.sin(x * 0.12) * Math.cos(z * 0.12) + 1.0) / 2.0;
          vertexColor.copy(colorPrairieGreen).lerp(colorPrairieYellow, noise * 0.75);

          if (pathIntensity > 0) {
            vertexColor.lerp(colorTanDirt, pathIntensity);
          }
        }
      } else if (dRhodes < 60) {
        const noise = (Math.sin(x * 0.15) * Math.cos(z * 0.15) + 1.0) / 2.0;
        vertexColor.copy(colorRedEarth).lerp(colorDustyOrange, noise * 0.5);

        // Agricultural fields in southern suburbs (z < -110)
        if (z < -110) {
          const fieldPattern = Math.sin(x * 0.4) * Math.cos(z * 0.4);
          if (fieldPattern > 0.1) {
            vertexColor.lerp(colorGreenCrops, 0.7);
          } else {
            vertexColor.lerp(colorRedEarth, 0.4);
          }
        }

        if (pathIntensity > 0) {
          vertexColor.lerp(colorRedEarth, pathIntensity);
        }
      } else if (z > 95 && y > 3.5) {
        vertexColor.copy(colorDarkRock).lerp(colorDarkRockAlt, Math.sin(x) * 0.1 + 0.1);
      } else if (dVal < 380) {
        const isChurchLawn = (x + 405) ** 2 + (z - 350) ** 2 < 484;
        const dChadwick = Math.sqrt((x + 580) ** 2 + (z - 390) ** 2);
        const dRidge = Math.sqrt((x + 590) ** 2 + (z - 300) ** 2);
        const dDakotaCreek = distanceToSegment(x, z, -600, 245, -400, 245);

        let minEntranceDistSq = Infinity;
        for (let e = 0; e < BUILDING_ENTRANCES.length; e++) {
          const dx = x - BUILDING_ENTRANCES[e][0];
          const dz = z - BUILDING_ENTRANCES[e][1];
          const dSq = dx * dx + dz * dz;
          if (dSq < minEntranceDistSq) minEntranceDistSq = dSq;
        }
        const entranceDist = Math.sqrt(minEntranceDistSq);

        if (dDakotaCreek < 12.0) {
          const creekFactor = Math.max(0, 1.0 - dDakotaCreek / 12.0);
          vertexColor.copy(GROUND_PALETTES.WATER_EDGE).lerp(GROUND_PALETTES.PEBBLE_GRAVEL, 1.0 - creekFactor * 0.8);
        } else if (isChurchLawn) {
          const lawnNoise = Math.sin(x * 0.4) * Math.cos(z * 0.4) * 0.15;
          vertexColor.copy(GROUND_PALETTES.GRASS).lerp(GROUND_PALETTES.WORN_GRASS, 0.3 + lawnNoise);
        } else if (entranceDist < 4.5) {
          const wearFactor = 1.0 - entranceDist / 4.5;
          vertexColor.copy(GROUND_PALETTES.VALENTINE_ENTRANCE_WEAR).lerp(GROUND_PALETTES.COMPACTED_DIRT, 1.0 - wearFactor * 0.7);
        } else if (valX >= -30 && valX <= 15 && valZ >= -60 && valZ <= -30) {
          const hoofPattern = (Math.sin(valX * 2.5) * Math.cos(valZ * 2.5) + 1.0) * 0.5;
          vertexColor.copy(GROUND_PALETTES.VALENTINE_STABLE_MUD).lerp(GROUND_PALETTES.MUD, hoofPattern * 0.6 + 0.2);
        } else if (Math.abs(valX) < 65 && Math.abs(valZ) < 15.0) {
          const absValZ = Math.abs(valZ);
          if (absValZ < 3.5) {
            const centerWear = Math.sin(valX * 0.8) * 0.1;
            vertexColor.copy(GROUND_PALETTES.VALENTINE_COMPACTED_ROAD).lerp(GROUND_PALETTES.COMPACTED_DIRT, 0.4 + centerWear);
          } else if (absValZ < 7.5) {
            const rutNoise = (Math.sin(valX * 1.8) * Math.cos(valZ * 1.8) + 1.0) * 0.3;
            vertexColor.copy(GROUND_PALETTES.VALENTINE_LOOSE_DUST).lerp(GROUND_PALETTES.VALENTINE_DRY_DIRT, rutNoise);
          } else {
            const edgeBlend = (absValZ - 7.5) / 7.5;
            const stoneNoise = Math.sin(x * 4.0 + z * 4.0) > 0.4 ? 0.3 : 0.0;
            const edgeCol = getVegetationWearColor(0.7 - edgeBlend * 0.5);
            vertexColor.copy(edgeCol).lerp(GROUND_PALETTES.VALENTINE_PEBBLE_SPECK, stoneNoise);
          }
        } else if (dChadwick < 55) {
          const farmRowPattern = (Math.sin(x * 0.5) * Math.cos(z * 0.5) + 1.0) * 0.5;
          vertexColor.copy(GROUND_PALETTES.VALENTINE_DRY_DIRT).lerp(GROUND_PALETTES.EXPOSED_SOIL, farmRowPattern * 0.7);
        } else if (dRidge < 40) {
          const ridgeFactor = 1.0 - dRidge / 40;
          vertexColor.copy(GROUND_PALETTES.PEBBLE_GRAVEL).lerp(GROUND_PALETTES.CLIFF_ROCK, ridgeFactor * 0.8);
        } else if (valZ > 20) {
          const prairieNoise = (Math.sin(x * 0.04) * Math.cos(z * 0.04) + 1.0) * 0.5;
          const pineSoilNoise = (Math.sin(x * 0.1) * Math.cos(z * 0.1) + 1.0) * 0.5;
          vertexColor.copy(colorPrairieGreen).lerp(colorPrairieYellow, prairieNoise * 0.6).lerp(colorPineSoil, pineSoilNoise * 0.25);
        } else {
          const prairieNoise = (Math.sin(x * 0.04) * Math.cos(z * 0.04) + 1.0) * 0.5;
          vertexColor.copy(getVegetationWearColor(0.45 + prairieNoise * 0.35));
        }
      } else {
        if (x < -200) {
          const prairieNoise = (Math.sin(x * 0.05) * Math.cos(z * 0.05) + 1.0) * 0.5;
          const dirtNoise = (Math.sin(x * 0.12) * Math.cos(z * 0.12) + 1.0) * 0.5;
          vertexColor.copy(colorPrairieGreen).lerp(colorPrairieYellow, prairieNoise * 0.5).lerp(colorTanDirt, dirtNoise * 0.3);
        } else {
          const noiseVal = Math.sin(x * 0.8) * Math.cos(z * 0.8);
          const lerpFactor = (noiseVal + 1) / 2;
          vertexColor.copy(colorGrassDark).lerp(colorGrassCountryAlt, lerpFactor);
        }

        if (pathIntensity > 0) {
          vertexColor.lerp(pathType === 'asphalt' ? colorAsphalt : colorPath, pathIntensity);
        }
      }

      const idx = i * 3;
      colorArray[idx] = vertexColor.r;
      colorArray[idx + 1] = vertexColor.g;
      colorArray[idx + 2] = vertexColor.b;
    }

    geometry.setAttribute('color', new THREE.BufferAttribute(colorArray, 3));
    geometry.computeVertexNormals();
    return geometry;
  }, []);

  useEffect(() => {
    return () => {
      terrainGeometry.dispose();
      groundMaterial.dispose();
    };
  }, [terrainGeometry, groundMaterial]);

  return (
    <group>
      {/* Playable Terrain */}
      <mesh
        geometry={terrainGeometry}
        material={groundMaterial}
        receiveShadow
        castShadow
        userData={{
          isGroundSection: true,
          surfaceType: SURFACE_TYPES.GRASS,
          groundSectionId: 'global_playable_terrain',
          getSurfaceAt: (x, z, y, weather) => GroundSurfaceSystem.getSurfaceAt(x, z, y, weather),
        }}
      />
    </group>
  );
}
