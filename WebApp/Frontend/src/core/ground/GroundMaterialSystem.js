/**
 * GroundMaterialSystem.js
 * 
 * Centralized Ground Material System for high quality western open-world ground visuals.
 * 
 * Features:
 * - Anti-tiling multi-frequency noise GLSL shader blending
 * - Micro surface detail (small stones, soil grains, micro-normals)
 * - Dynamic roughness modulation (glossy specular wet mud vs matte dry soil)
 * - Smooth multi-stage material transitions:
 *   Sequence 1: GRASS → WORN GRASS → EXPOSED SOIL → DIRT → COMPACTED DIRT
 *   Sequence 2: DIRT → WET DIRT → MUD → WATER EDGE
 */

import * as THREE from 'three';
import ProceduralGroundTextures from './ProceduralGroundTextures.js';

// ---------------------------------------------------------
// 1. GROUND COLOR PALETTE DEFINITIONS (Realistic Natural Tones)
// ---------------------------------------------------------
export const GROUND_PALETTES = Object.freeze({
  // Sequence 1: Vegetation Wear Sequence
  GRASS: new THREE.Color('#386629'),          // Rich natural green grass
  WORN_GRASS: new THREE.Color('#556b2f'),     // Sage / olive worn turf
  EXPOSED_SOIL: new THREE.Color('#785a3c'),   // Loam & exposed root soil
  DIRT: new THREE.Color('#6b4c35'),           // Natural unpaved brown earth
  COMPACTED_DIRT: new THREE.Color('#8b6b47'), // Hard-packed dusty trail dirt

  // Sequence 2: Moisture & Mud Sequence
  WET_DIRT: new THREE.Color('#4a3222'),       // Damp dark soil
  MUD: new THREE.Color('#362115'),            // Deep rutted wet mud
  WATER_EDGE: new THREE.Color('#24170d'),     // Ankle-deep saturated waterbed mud

  // Regional Specialty Colors
  VALENTINE_DRY_DIRT: new THREE.Color('#734c37'),      // Dry brown frontier soil
  VALENTINE_COMPACTED_ROAD: new THREE.Color('#8a6349'),// Heavily compacted main street road center
  VALENTINE_LOOSE_DUST: new THREE.Color('#a37a5b'),   // Loose dusty roadside soil
  VALENTINE_STABLE_MUD: new THREE.Color('#472d1e'),   // Mud-prone disturbed soil around stables
  VALENTINE_ENTRANCE_WEAR: new THREE.Color('#694935'),// Heavily worn soil at building thresholds
  VALENTINE_PEBBLE_SPECK: new THREE.Color('#635d56'), // Embedded small stones & gravel
  RHODES_RED_EARTH: new THREE.Color('#8c3217'),// Red iron soil of Scarlett Meadows
  RHODES_DUSTY_CLAY: new THREE.Color('#b84e20'),// Dusty orange clay
  SAINT_DENIS_COBBLE: new THREE.Color('#3b3b3a'),// Weathered granite cobblestone
  TSUSHIMA_MOSS: new THREE.Color('#2e5e1e'),  // Lush province mossy turf
  TSUSHIMA_REEDS: new THREE.Color('#3d5016'), // Lake shore reeds & marsh grass
  PEBBLE_GRAVEL: new THREE.Color('#57534e'),  // Riverbed & mountain trail pebbles
  CLIFF_ROCK: new THREE.Color('#44403c'),     // Weathered grey rock cliff face
  BEACH_SAND: new THREE.Color('#c2ab80'),     // Organic lake shore sand
});

// ---------------------------------------------------------
// 2. SMOOTH MATERIAL TRANSITION CALCULATORS
// ---------------------------------------------------------

/**
 * Calculates transition color along the Vegetation Wear Sequence:
 * GRASS (0.0) → WORN GRASS (0.25) → EXPOSED SOIL (0.5) → DIRT (0.75) → COMPACTED DIRT (1.0)
 * 
 * @param {number} t - Wear factor [0.0, 1.0]
 * @returns {THREE.Color} Blended color
 */
export const getVegetationWearColor = (t) => {
  const clampedT = THREE.MathUtils.clamp(t, 0.0, 1.0);
  const color = new THREE.Color();

  if (clampedT < 0.25) {
    // GRASS → WORN GRASS
    const factor = clampedT / 0.25;
    color.copy(GROUND_PALETTES.GRASS).lerp(GROUND_PALETTES.WORN_GRASS, factor);
  } else if (clampedT < 0.5) {
    // WORN GRASS → EXPOSED SOIL
    const factor = (clampedT - 0.25) / 0.25;
    color.copy(GROUND_PALETTES.WORN_GRASS).lerp(GROUND_PALETTES.EXPOSED_SOIL, factor);
  } else if (clampedT < 0.75) {
    // EXPOSED SOIL → DIRT
    const factor = (clampedT - 0.5) / 0.25;
    color.copy(GROUND_PALETTES.EXPOSED_SOIL).lerp(GROUND_PALETTES.DIRT, factor);
  } else {
    // DIRT → COMPACTED DIRT
    const factor = (clampedT - 0.75) / 0.25;
    color.copy(GROUND_PALETTES.DIRT).lerp(GROUND_PALETTES.COMPACTED_DIRT, factor);
  }

  return color;
};

/**
 * Calculates transition color & roughness along the Moisture/Mud Sequence:
 * DIRT (0.0) → WET DIRT (0.33) → MUD (0.66) → WATER EDGE (1.0)
 * 
 * @param {number} m - Moisture factor [0.0, 1.0]
 * @returns {Object} { color: THREE.Color, roughness: number }
 */
export const getMoistureMudState = (m) => {
  const clampedM = THREE.MathUtils.clamp(m, 0.0, 1.0);
  const color = new THREE.Color();
  let roughness = 0.9;

  if (clampedM < 0.33) {
    // DIRT → WET DIRT
    const factor = clampedM / 0.33;
    color.copy(GROUND_PALETTES.DIRT).lerp(GROUND_PALETTES.WET_DIRT, factor);
    roughness = THREE.MathUtils.lerp(0.9, 0.65, factor);
  } else if (clampedM < 0.66) {
    // WET DIRT → MUD
    const factor = (clampedM - 0.33) / 0.33;
    color.copy(GROUND_PALETTES.WET_DIRT).lerp(GROUND_PALETTES.MUD, factor);
    roughness = THREE.MathUtils.lerp(0.65, 0.35, factor);
  } else {
    // MUD → WATER EDGE
    const factor = (clampedM - 0.66) / 0.34;
    color.copy(GROUND_PALETTES.MUD).lerp(GROUND_PALETTES.WATER_EDGE, factor);
    roughness = THREE.MathUtils.lerp(0.35, 0.15, factor); // Highly specular glossy reflection
  }

  return { color, roughness };
};

// ---------------------------------------------------------
// 3. GROUND MATERIAL GENERATOR
// ---------------------------------------------------------

/**
 * Creates a high quality, anti-tiling world ground material with micro-detail normal mapping.
 * 
 * @param {Object} options 
 * @returns {THREE.MeshStandardMaterial}
 */
export function createWorldGroundMaterial(options = {}) {
  const {
    roughness = 0.85,
    metalness = 0.05,
    normalScale = new THREE.Vector2(0.6, 0.6),
    flatShading = false,
    useVertexColors = true,
  } = options;

  // Retrieve procedural texture maps
  const microNormalMap = ProceduralGroundTextures.getMicroDetailNormalMap();
  const roughnessMap = ProceduralGroundTextures.getRoughnessMap();

  const material = new THREE.MeshStandardMaterial({
    vertexColors: useVertexColors,
    roughness,
    metalness,
    normalMap: microNormalMap,
    normalScale,
    roughnessMap,
    flatShading,
  });

  // Inject Anti-Tiling Multi-Scale GLSL Shader Modification
  material.onBeforeCompile = (shader) => {
    // Add anti-tiling uniforms & noise helper
    shader.fragmentShader = shader.fragmentShader.replace(
      '#include <map_pars_fragment>',
      `
      #include <map_pars_fragment>
      
      // Pseudo-random noise for anti-tiling texture sampling modulation
      float hash21(vec2 p) {
        p = fract(p * vec2(123.34, 456.21));
        p += dot(p, p + 45.32);
        return fract(p.x * p.y);
      }
      `
    );

    // Modify normal map sampling to break repeating grid tiles
    shader.fragmentShader = shader.fragmentShader.replace(
      '#include <normal_fragment_maps>',
      `
      #include <normal_fragment_maps>
      
      // Secondary scaled normal sampling to eliminate visible repeating tiles
      vec2 antiTileUV1 = vNormalMapUv * 2.3 + vec2(0.37, 0.82);
      vec3 secondaryNormal = texture2D(normalMap, antiTileUV1).xyz * 2.0 - 1.0;
      normal = normalize(normal + secondaryNormal * 0.3);
      `
    );
  };

  return material;
}

export default {
  GROUND_PALETTES,
  getVegetationWearColor,
  getMoistureMudState,
  createWorldGroundMaterial,
};
