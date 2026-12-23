/**
 * ProceduralGroundTextures.js
 * 
 * Generates original high-quality procedural 2D canvas textures for ground materials:
 * - Micro-detail Normal Map (small stones, soil grains, micro-bumps)
 * - Ground Wear & Debris Noise Map (anti-tiling, patchiness, organic debris)
 * - Roughness & Moisture Map (glossy wet mud vs matte dry soil)
 * 
 * 100% self-contained procedural generation with zero external asset dependencies.
 */

import * as THREE from 'three';

class ProceduralGroundTextureGenerator {
  constructor() {
    this._microNormalMap = null;
    this._groundWearNoiseMap = null;
    this._roughnessMap = null;
  }

  /**
   * Generates or returns a high-frequency Micro Detail Normal Map (512x512).
   */
  getMicroDetailNormalMap() {
    if (this._microNormalMap) return this._microNormalMap;

    const size = 512;
    const canvas = document.createElement('canvas');
    canvas.width = size;
    canvas.height = size;
    const ctx = canvas.getContext('2d');

    const imgData = ctx.createImageData(size, size);
    const data = imgData.data;

    // Heightmap array for normal calculation
    const heights = new Float32Array(size * size);

    // 1. Generate multi-frequency heightmap (soil crumbs, small stones, fine grain)
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const nx = x / size;
        const ny = y / size;

        // Soil grain (high frequency)
        const grain = Math.sin(nx * 150 + ny * 130) * Math.cos(nx * 120 - ny * 160) * 0.3;
        
        // Small stone specks
        const stoneSeed = Math.sin(x * 12.9898 + y * 78.233) * 43758.5453;
        const stoneFrac = stoneSeed - Math.floor(stoneSeed);
        const isStone = stoneFrac > 0.94 ? (stoneFrac - 0.94) * 12.0 : 0.0;

        // Micro ripples / erosion lines
        const ripple = Math.sin(nx * 40 + Math.cos(ny * 30) * 5) * 0.15;

        heights[y * size + x] = grain + isStone + ripple;
      }
    }

    // 2. Compute normal vectors from heightmap differences
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const xLeft = (x - 1 + size) % size;
        const xRight = (x + 1) % size;
        const yUp = (y - 1 + size) % size;
        const yDown = (y + 1) % size;

        const hL = heights[y * size + xLeft];
        const hR = heights[y * size + xRight];
        const hU = heights[yUp * size + x];
        const hD = heights[yDown * size + x];

        // Normal dx, dy, dz
        let dx = (hL - hR) * 2.5;
        let dy = (hU - hD) * 2.5;
        let dz = 1.0;

        // Normalize
        const len = Math.sqrt(dx * dx + dy * dy + dz * dz);
        dx /= len;
        dy /= len;
        dz /= len;

        // Map [-1, 1] to RGB [0, 255]
        const r = Math.floor((dx * 0.5 + 0.5) * 255);
        const g = Math.floor((dy * 0.5 + 0.5) * 255);
        const b = Math.floor((dz * 0.5 + 0.5) * 255);

        const idx = (y * size + x) * 4;
        data[idx] = r;
        data[idx + 1] = g;
        data[idx + 2] = b;
        data[idx + 3] = 255;
      }
    }

    ctx.putImageData(imgData, 0, 0);

    const texture = new THREE.CanvasTexture(canvas);
    texture.wrapS = THREE.RepeatWrapping;
    texture.wrapT = THREE.RepeatWrapping;
    texture.repeat.set(12, 12);
    texture.needsUpdate = true;

    this._microNormalMap = texture;
    return texture;
  }

  /**
   * Generates or returns a multi-scale Ground Wear & Debris Noise Map (512x512).
   */
  getGroundWearNoiseMap() {
    if (this._groundWearNoiseMap) return this._groundWearNoiseMap;

    const size = 512;
    const canvas = document.createElement('canvas');
    canvas.width = size;
    canvas.height = size;
    const ctx = canvas.getContext('2d');

    const imgData = ctx.createImageData(size, size);
    const data = imgData.data;

    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const nx = x / size;
        const ny = y / size;

        // Red Channel: Ground wear / soil exposure (macro noise)
        const wear1 = (Math.sin(nx * 8 + ny * 6) + 1.0) * 0.5;
        const wear2 = (Math.cos(nx * 18 - ny * 22) + 1.0) * 0.5;
        const wearVal = Math.floor(THREE.MathUtils.clamp(wear1 * 0.6 + wear2 * 0.4, 0, 1) * 255);

        // Green Channel: Debris & stone distribution
        const seed = Math.sin(x * 17.1 + y * 93.7) * 43758.5453;
        const frac = seed - Math.floor(seed);
        const debrisVal = frac > 0.88 ? Math.floor((frac - 0.88) * 8.0 * 255) : 0;

        // Blue Channel: Moisture / mud pooling mask
        const wet1 = (Math.sin(nx * 12 - ny * 15) * Math.cos(nx * 15 + ny * 10) + 1.0) * 0.5;
        const wetVal = Math.floor(wet1 * 255);

        const idx = (y * size + x) * 4;
        data[idx] = wearVal;      // R: Ground Wear
        data[idx + 1] = debrisVal; // G: Debris / Small Stones
        data[idx + 2] = wetVal;    // B: Moisture Mask
        data[idx + 3] = 255;
      }
    }

    ctx.putImageData(imgData, 0, 0);

    const texture = new THREE.CanvasTexture(canvas);
    texture.wrapS = THREE.RepeatWrapping;
    texture.wrapT = THREE.RepeatWrapping;
    texture.repeat.set(6, 6);
    texture.needsUpdate = true;

    this._groundWearNoiseMap = texture;
    return texture;
  }

  /**
   * Generates or returns a Roughness Modulation Map (256x256).
   */
  getRoughnessMap() {
    if (this._roughnessMap) return this._roughnessMap;

    const size = 256;
    const canvas = document.createElement('canvas');
    canvas.width = size;
    canvas.height = size;
    const ctx = canvas.getContext('2d');

    const imgData = ctx.createImageData(size, size);
    const data = imgData.data;

    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const nx = x / size;
        const ny = y / size;

        const val = (Math.sin(nx * 20 + ny * 20) * Math.cos(nx * 30 - ny * 10) + 1.0) * 0.5;
        // Range [0.65, 0.95] for matte soil/dirt
        const roughness = Math.floor((0.65 + val * 0.3) * 255);

        const idx = (y * size + x) * 4;
        data[idx] = roughness;
        data[idx + 1] = roughness;
        data[idx + 2] = roughness;
        data[idx + 3] = 255;
      }
    }

    ctx.putImageData(imgData, 0, 0);

    const texture = new THREE.CanvasTexture(canvas);
    texture.wrapS = THREE.RepeatWrapping;
    texture.wrapT = THREE.RepeatWrapping;
    texture.repeat.set(8, 8);
    texture.needsUpdate = true;

    this._roughnessMap = texture;
    return texture;
  }
}

export const ProceduralGroundTextures = new ProceduralGroundTextureGenerator();
export default ProceduralGroundTextures;
