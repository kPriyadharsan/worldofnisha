import React, { useMemo } from 'react';
import * as THREE from 'three';
import { getTerrainHeight, getNaturalTerrainHeight, distanceToSegment } from './TerrainUtils';
import { WORLD_COORDINATES } from '../../core/map/WorldCoordinateConfig.js';
import GroundSurfaceSystem, { SURFACE_TYPES } from '../../core/ground/GroundSurfaceSystem';
import GroundMaterialSystem, { getVegetationWearColor, getMoistureMudState, GROUND_PALETTES } from '../../core/ground/GroundMaterialSystem';

export default function VillageTerrain() {
  // Create high quality anti-tiling ground material with micro-normals & roughness maps
  const groundMaterial = useMemo(() => {
    return GroundMaterialSystem.createWorldGroundMaterial({
      roughness: 0.85,
      metalness: 0.05,
      normalScale: new THREE.Vector2(0.65, 0.65),
      useVertexColors: true,
      flatShading: false,
    });
  }, []);
  // Generate procedural terrain geometry with vertex colors
  const terrainGeometry = useMemo(() => {
    const size = 1800;
    const segments = 450;
    const geometry = new THREE.PlaneGeometry(size, size, segments, segments);
    
    // Rotate so Y is "up" instead of Z
    geometry.rotateX(-Math.PI / 2);
    
    const positionAttr = geometry.attributes.position;
    const colors = [];
    
    // Color palettes
    const colorSand = new THREE.Color('#edd6a6');     // Classic island beach sand
    const colorRock = new THREE.Color('#5f6c7d');     // Cool gray rock
    const colorPath = new THREE.Color('#d4b28c');     // Warm clay path
    const colorGrassLight = new THREE.Color('#52b788'); // Green grass
    const colorGrassDark = new THREE.Color('#2d6a4f');  // Darker grass
    
    // Western Palettes (for Valentine area)
    const colorMudRoad = new THREE.Color('#4c3228');      // Deep muddy road
    const colorMudRut = new THREE.Color('#2d1c14');       // Dark wet mud in wagon ruts
    const colorTanDirt = new THREE.Color('#9c8065');      // Compacted tan dirt/clay
    const colorPrairieYellow = new THREE.Color('#b5a672');  // Straw/dry grass
    const colorPrairieGreen = new THREE.Color('#556b2f');   // Sage/Olive green
    const colorDarkRock = new THREE.Color('#3f3f46');       // Dark weathered cliff rock

    // Path mask calculation for original Battle Islands
    const getPathIntensity = (x, z) => {
      const d1 = Math.sqrt(x*x + z*z);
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

      // New Military / Free Fire / Global Road Network paths
      const p17 = distanceToSegment(wx, wz, 0, 0, 50, -40); // V1 -> Hangar
      const p18 = distanceToSegment(wx, wz, 0, 0, 70, 40); // V1 -> Military
      const p19 = distanceToSegment(wx, wz, 50, -40, 70, 40); // Hangar -> Military
      const p20 = distanceToSegment(wx, wz, 70, 40, 50, 110); // Military -> Shipyard
      const p21 = distanceToSegment(wx, wz, 70, 40, 110, -30); // Military -> Observatory
      const p22 = distanceToSegment(wx, wz, 50, -40, 110, -30); // Hangar -> Observatory
      const valCenter = WORLD_COORDINATES.VALENTINE.CENTER;
      const subCenter = WORLD_COORDINATES.JAPANESE_SUBURBS.CENTER;
      const fallsCenter = WORLD_COORDINATES.CUMBERLAND_FALLS.CENTER;
      const pVal = distanceToSegment(wx, wz, 0, 0, valCenter.x, valCenter.z); // V1 -> Valentine path
      
      // Global Inter-Region Highway Network
      const pValSub = distanceToSegment(wx, wz, valCenter.x, valCenter.z, subCenter.x, subCenter.z); // Valentine -> Suburb
      const pCityVal = distanceToSegment(wx, wz, -60, -60, valCenter.x, valCenter.z); // City -> Valentine
      const pSubMil = distanceToSegment(wx, wz, subCenter.x, subCenter.z, 70, 40); // Suburb -> Military
      const pFallsCity = distanceToSegment(wx, wz, fallsCenter.x, fallsCenter.z, -60, -60); // Falls -> City
      const pSubRoute = distanceToSegment(wx, wz, 35, 30, subCenter.x, subCenter.z); // Main world -> Suburb

      // Doraemon Suburb Boxy Block Loop Grid
      const pBox1 = distanceToSegment(wx, wz, 65, 65, 145, 65); // South boxy street
      const pBox2 = distanceToSegment(wx, wz, 145, 65, 145, 135); // East boxy street
      const pBox3 = distanceToSegment(wx, wz, 145, 135, 65, 135); // North boxy street
      const pBox4 = distanceToSegment(wx, wz, 65, 135, 65, 65); // West boxy street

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
    };

    for (let i = 0; i < positionAttr.count; i++) {
      const x = positionAttr.getX(i);
      const z = positionAttr.getZ(i);
      
      // Height math (Natural ground/riverbed elevation without bridge spikes)
      const y = getNaturalTerrainHeight(x, z);
      positionAttr.setY(i, y);
      
      const vertexColor = new THREE.Color();
      const distanceToCenter = Math.sqrt(x*x + z*z);

      // Valentine Town shifted coords (authoritative center from WorldCoordinateConfig)
      const valCenter = WORLD_COORDINATES.VALENTINE.CENTER;
      const valX = x - valCenter.x;
      const valZ = z - valCenter.z;
      const dVal = Math.sqrt(valX*valX + valZ*valZ);

      // Valentine Main Commercial Street
      const onMainStreetVal = Math.abs(valZ) < 7.0 && Math.abs(valX) < 110;
      const onMainStreetShouldersVal = Math.abs(valZ) < 13.5 && Math.abs(valX) < 115;

      // Battle Islands checks
      const d4 = Math.sqrt((x - 70)**2 + (z - 40)**2); // Military Base
      const d5 = Math.sqrt((x - 50)**2 + (z + 40)**2); // Hangar Zone
      const d6 = Math.sqrt((x - 50)**2 + (z - 110)**2); // Shipyard
      const d7 = Math.sqrt((x - 110)**2 + (z + 30)**2); // Observatory
      const dCity = Math.sqrt((x + 60)**2 + (z + 60)**2); // Modern City

      const isBeach = x < -2 && z > 2 && y < 0.2 && dVal > 55; // Keep sand away from Valentine

      const { intensity: pathIntensity, type: pathType } = getPathIntensity(x, z);

      const subCenter = WORLD_COORDINATES.JAPANESE_SUBURBS.CENTER;
      const fallsCenter = WORLD_COORDINATES.CUMBERLAND_FALLS.CENTER;
      const tsuCenter = WORLD_COORDINATES.TSUSHIMA.CENTER;
      const dSub = Math.sqrt((x - subCenter.x)**2 + (z - subCenter.z)**2);
      const dFalls = Math.sqrt((x - fallsCenter.x)**2 + (z - fallsCenter.z)**2);
      // Intentional Rhodes bridge-approach / terrain-pad anchor (-110, -85)
      const dRhodes = Math.sqrt((x + 110)**2 + (z + 85)**2);
      const dTsu = Math.sqrt((x - tsuCenter.x)**2 + (z - tsuCenter.z)**2);

      if (dSub < 75) {
        // Doraemon Japanese Suburban District (Tokyo/Nerima) - High Detail Pass
        const inCanal = z > 68.5 && z < 71.5 && x > 65 && x < 155;
        const inVacantLot = Math.sqrt((x - 100)**2 + (z - 88)**2) < 12;
        const isSidewalkBorder = (x > 62 && x < 148) && (z > 62 && z < 138) && (Math.abs(x - 65) < 3 || Math.abs(x - 145) < 3 || Math.abs(z - 65) < 3 || Math.abs(z - 135) < 3);

        if (inCanal) {
          // Concrete canal water bed with aquatic shimmer
          vertexColor.set('#06b6d4').lerp(new THREE.Color('#0f766e'), (Math.sin(x * 3.0) + 1.0) * 0.2);
        } else if (inVacantLot) {
          // Compacted Japanese clay playground dirt
          vertexColor.set('#d97706').lerp(new THREE.Color('#92400e'), (Math.sin(x * 1.5) * Math.cos(z * 1.5) + 1.0) * 0.2);
        } else if (isSidewalkBorder) {
          // Light grey Japanese concrete interlocking sidewalk tiles
          vertexColor.set('#e2e8f0').lerp(new THREE.Color('#cbd5e1'), (Math.sin(x * 8.0) + 1.0) * 0.1);
        } else if (pathIntensity > 0) {
          // Premium Japanese dark asphalt street
          vertexColor.set('#1e293b').lerp(new THREE.Color('#0f172a'), pathIntensity * 0.6);
        } else {
          // Pristine Japanese suburban residential lawn & manicured hedges
          const lawnNoise = (Math.sin(x * 0.5) * Math.cos(z * 0.5) + 1.0) * 0.25;
          vertexColor.set('#4ade80').lerp(new THREE.Color('#16a34a'), lawnNoise);
        }
      } else if (dFalls < 60) {
        const dUpperRiver = distanceToSegment(x, z, -60, 18, -115, 20);
        const dLowerRiver = distanceToSegment(x, z, -126, 18, -160, 5);
        
        const isLedge = x >= -122 && x <= -118.5 && z >= 13 && z <= 23 && y >= 0.1 && y <= 0.3;
        
        if (isLedge) {
          // Wet rock behind waterfall
          vertexColor.set('#27272a').lerp(new THREE.Color('#09090b'), Math.sin(x * 5.0) * 0.1 + 0.1);
        } else if (x > -115 && dUpperRiver < 8.0) {
          // Upper river shallow bed (teal/blue waterbed)
          const weight = dUpperRiver / 8.0;
          vertexColor.set('#14b8a6').lerp(new THREE.Color('#3b82f6'), 0.5).lerp(colorTanDirt, weight * 0.7);
        } else if (x < -125 && dLowerRiver < 10.0) {
          // Lower river pool / bed (deep indigo/blue waterbed)
          const weight = dLowerRiver / 10.0;
          vertexColor.set('#1e1b4b').lerp(new THREE.Color('#172554'), 0.4).lerp(new THREE.Color('#4c3228'), weight * 0.6);
        } else if (x >= -125 && x <= -115 && Math.abs(z - 18.0) < 12.0) {
          // Waterfall rock shelf (dark cliff rock)
          vertexColor.set('#2d3748').lerp(new THREE.Color('#1a202c'), (Math.sin(x * 2.0) + 1.0) / 2.0 * 0.3);
        } else if (x > -115 && dUpperRiver < 15.0) {
          // Upper river mud banks
          const bankWeight = (dUpperRiver - 8.0) / 7.0;
          vertexColor.copy(colorMudRoad).lerp(colorPrairieYellow, bankWeight * 0.5 + 0.2);
        } else if (x < -125 && dLowerRiver < 18.0) {
          // Lower river mud banks
          const bankWeight = (dLowerRiver - 10.0) / 8.0;
          vertexColor.copy(colorMudRoad).lerp(colorPrairieGreen, bankWeight * 0.4 + 0.1);
        } else {
          // Rolling canyon walls / prairie
          const noise = (Math.sin(x * 0.12) * Math.cos(z * 0.12) + 1.0) / 2.0;
          vertexColor.copy(colorPrairieGreen).lerp(colorPrairieYellow, noise * 0.75);
          
          if (pathIntensity > 0) {
            vertexColor.lerp(colorTanDirt, pathIntensity);
          }
        }
      } else if (dRhodes < 60) {
        // Rhodes Scarlett Meadows warm reddish soil and farm agricultural fields
        const colorRedEarth = new THREE.Color('#9a3412'); // Rich red-orange iron soil
        const colorDustyOrange = new THREE.Color('#ea580c'); // Dusty orange clay
        const colorGreenCrops = new THREE.Color('#4d7c0f'); // Farm fields (tobacco/cotton plants)

        const noise = (Math.sin(x * 0.15) * Math.cos(z * 0.15) + 1.0) / 2.0;
        let baseColor = new THREE.Color().copy(colorRedEarth).lerp(colorDustyOrange, noise * 0.5);

        // Agricultural fields in southern suburbs (z < -110)
        if (z < -110) {
          const fieldPattern = Math.sin(x * 0.4) * Math.cos(z * 0.4);
          if (fieldPattern > 0.1) {
            baseColor.lerp(colorGreenCrops, 0.7); // crop rows
          } else {
            baseColor.lerp(colorRedEarth, 0.4); // soil gutters
          }
        }

        vertexColor.copy(baseColor);
        if (pathIntensity > 0) {
          vertexColor.lerp(colorRedEarth, pathIntensity);
        }
      } else if (z > 95 && y > 3.5) {
        // Cumberland cliffs (gray rock)
        vertexColor.copy(colorDarkRock).lerp(new THREE.Color('#2a2a2a'), Math.sin(x)*0.1 + 0.1);
      } else if (dVal < 380) {
        // Dedicated Heartlands 6-Stage Organic Transition Sequence (Centered at X: -500, Z: 350)
        // Stage 1: TOWN Core & Commercial Thresholds
        const isChurchLawn = Math.sqrt((x + 405)**2 + (z - 350)**2) < 22;
        const dChadwick = Math.sqrt((x + 580)**2 + (z - 390)**2);
        const dRidge = Math.sqrt((x + 590)**2 + (z - 300)**2);
        const dDakotaCreek = distanceToSegment(x, z, -600, 245, -400, 245);

        const BUILDING_ENTRANCES = [
          [-538, 359], [-515, 359], [-490, 359], [-470, 359], [-452, 359],
          [-525, 341], [-498, 341], [-478, 341], [-455, 341],
          [-475, 300], [-508, 300], [-420, 282]
        ];
        const entranceDist = Math.min(...BUILDING_ENTRANCES.map(([bx, bz]) => Math.sqrt((x - bx)**2 + (z - bz)**2)));

        if (dDakotaCreek < 12.0) {
          // Dakota Creek Tributary Bed: Waterbed mud & riverbed pebbles
          const creekFactor = Math.max(0, 1.0 - dDakotaCreek / 12.0);
          vertexColor.copy(GROUND_PALETTES.WATER_EDGE).lerp(GROUND_PALETTES.PEBBLE_GRAVEL, 1.0 - creekFactor * 0.8);
        } else if (isChurchLawn) {
          // Stage 1.1: Valentine Church Lawn
          const lawnNoise = Math.sin(x * 0.4) * Math.cos(z * 0.4) * 0.15;
          vertexColor.copy(GROUND_PALETTES.GRASS).lerp(GROUND_PALETTES.WORN_GRASS, 0.3 + lawnNoise);
        } else if (entranceDist < 4.5) {
          // Stage 1.2: Building Entrances Foot-Worn Ground
          const wearFactor = 1.0 - (entranceDist / 4.5);
          vertexColor.copy(GROUND_PALETTES.VALENTINE_ENTRANCE_WEAR).lerp(GROUND_PALETTES.COMPACTED_DIRT, 1.0 - wearFactor * 0.7);
        } else if (valX >= -30 && valX <= 15 && valZ >= -60 && valZ <= -30) {
          // Stage 1.3: Livestock & Auction Yard Disturbed Mud
          const hoofPattern = (Math.sin(valX * 2.5) * Math.cos(valZ * 2.5) + 1.0) * 0.5;
          vertexColor.copy(GROUND_PALETTES.VALENTINE_STABLE_MUD).lerp(GROUND_PALETTES.MUD, hoofPattern * 0.6 + 0.2);
        } else if (Math.abs(valX) < 65 && Math.abs(valZ) < 15.0) {
          // Stage 1.4: Main Street Compacted Road & Dusty Shoulders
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
          // Stage 2: FARMS & CHADWICK RANCH (Tilled soil & crop rows)
          const farmRowPattern = (Math.sin(x * 0.5) * Math.cos(z * 0.5) + 1.0) * 0.5;
          vertexColor.copy(GROUND_PALETTES.VALENTINE_DRY_DIRT).lerp(GROUND_PALETTES.EXPOSED_SOIL, farmRowPattern * 0.7);
        } else if (dRidge < 40) {
          // Stage 4: HILLS & RIDGES (Exposed rock shelf & gravelly slope)
          const ridgeFactor = 1.0 - dRidge / 40;
          vertexColor.copy(GROUND_PALETTES.PEBBLE_GRAVEL).lerp(GROUND_PALETTES.CLIFF_ROCK, ridgeFactor * 0.8);
        } else if (valZ > 20) {
          // Stage 5: NORTHERN VALENTINE BACKSIDE PRAIRIE & PINE HILLS
          const prairieNoise = (Math.sin(x * 0.04) * Math.cos(z * 0.04) + 1.0) * 0.5;
          const pineSoilNoise = (Math.sin(x * 0.1) * Math.cos(z * 0.1) + 1.0) * 0.5;
          vertexColor.copy(colorPrairieGreen).lerp(colorPrairieYellow, prairieNoise * 0.6).lerp(new THREE.Color('#3f2314'), pineSoilNoise * 0.25);
        } else {
          // Stage 6: PRAIRIE & DISTANT LANDSCAPE (Wind-swept dry grass)
          const prairieNoise = (Math.sin(x * 0.04) * Math.cos(z * 0.04) + 1.0) * 0.5;
          const wearColor = getVegetationWearColor(0.45 + prairieNoise * 0.35);
          vertexColor.copy(wearColor);
        }
      } else {
        if (x < -200) {
          // Western Heartlands Prairie & Rolling Hills Ground Material
          const prairieNoise = (Math.sin(x * 0.05) * Math.cos(z * 0.05) + 1.0) * 0.5;
          const dirtNoise = (Math.sin(x * 0.12) * Math.cos(z * 0.12) + 1.0) * 0.5;
          vertexColor.copy(colorPrairieGreen).lerp(colorPrairieYellow, prairieNoise * 0.5).lerp(colorTanDirt, dirtNoise * 0.3);
        } else {
          // Original Countryside grass (rich dark & natural green)
          const noiseVal = Math.sin(x * 0.8) * Math.cos(z * 0.8);
          const lerpFactor = (noiseVal + 1) / 2;
          vertexColor.copy(colorGrassDark).lerp(new THREE.Color('#386629'), lerpFactor);
        }
        
        if (pathIntensity > 0) {
          const pCol = pathType === 'asphalt' ? new THREE.Color('#1e293b') : colorPath;
          vertexColor.lerp(pCol, pathIntensity);
        }
      }
      
      colors.push(vertexColor.r, vertexColor.g, vertexColor.b);
    }
    
    geometry.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
    geometry.computeVertexNormals();
    return geometry;
  }, []);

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
