/**
 * TextureStreamingManager.js
 * Requirements: Camera Frustum & Distance-Based Texture Mipmap Resolution Streaming Manager.
 * Optimized with static math object pools to eliminate GC pauses during movement.
 */

import * as THREE from 'three';
import WorldStreamingSettings from './WorldStreamingSettings.js';
import AssetCacheManager from './AssetCacheManager.js';

export const TEXTURE_MIP_LEVELS = Object.freeze({
  FULL_1024: 1024,
  HIGH_512: 512,
  MED_256: 256,
  LOW_128: 128,
  TINY_64: 64,
});

// Pre-allocated static math instances (Zero Garbage Collection Pauses)
const STATIC_FRUSTUM = new THREE.Frustum();
const STATIC_PROJ_MATRIX = new THREE.Matrix4();
const STATIC_SPHERE_CENTER = new THREE.Vector3();
const STATIC_SPHERE = new THREE.Sphere(STATIC_SPHERE_CENTER, 5.0);

class TextureStreamingManagerSystem {
  constructor() {
    this.frustum = STATIC_FRUSTUM;
    this.projScreenMatrix = STATIC_PROJ_MATRIX;
    this.activeRequestsCount = 0;
    this.canvasTextureCache = new Map(); // textureKey_res -> THREE.Texture
  }

  updateCameraFrustum(camera) {
    if (!camera) return;
    this.projScreenMatrix.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse);
    this.frustum.setFromProjectionMatrix(this.projScreenMatrix);
  }

  isPositionInFrustum(x, y, z, radius = 5.0) {
    STATIC_SPHERE_CENTER.set(x, y, z);
    STATIC_SPHERE.radius = radius;
    return this.frustum.intersectsSphere(STATIC_SPHERE);
  }

  computeTargetTextureMipResolution(contentType = 'PROPS', distToPlayer = 0, isVisible = true, memoryPressureFactor = 1.0) {
    if (!isVisible) {
      return TEXTURE_MIP_LEVELS.TINY_64;
    }

    const importanceBoost = this.getImportanceBoost(contentType);
    const effectiveDistance = Math.max(0, distToPlayer - importanceBoost);

    let mipTier = TEXTURE_MIP_LEVELS.FULL_1024;

    if (effectiveDistance <= 40 * memoryPressureFactor) {
      mipTier = TEXTURE_MIP_LEVELS.FULL_1024;
    } else if (effectiveDistance <= 120 * memoryPressureFactor) {
      mipTier = TEXTURE_MIP_LEVELS.HIGH_512;
    } else if (effectiveDistance <= 250 * memoryPressureFactor) {
      mipTier = TEXTURE_MIP_LEVELS.MED_256;
    } else if (effectiveDistance <= 400 * memoryPressureFactor) {
      mipTier = TEXTURE_MIP_LEVELS.LOW_128;
    } else {
      mipTier = TEXTURE_MIP_LEVELS.TINY_64;
    }

    return mipTier;
  }

  getImportanceBoost(contentType) {
    const type = (contentType || '').toUpperCase();
    if (type.includes('GAMEPLAY') || type.includes('SHOP') || type.includes('INTERIOR')) return 40;
    if (type.includes('NPC') || type.includes('ANIMAL')) return 35;
    if (type.includes('VEHICLE')) return 30;
    if (type.includes('BUILDING')) return 25;
    return 0;
  }

  getStreamedTextureMip(textureKey, targetMipResolution, colorHex = '#64748b') {
    const assetKey = `tex_${textureKey}_${targetMipResolution}`;

    if (this.canvasTextureCache.has(assetKey)) {
      return this.canvasTextureCache.get(assetKey);
    }

    const cached = AssetCacheManager.get(assetKey);
    if (cached) {
      this.canvasTextureCache.set(assetKey, cached);
      return cached;
    }

    const memoryBytes = Math.round(targetMipResolution * targetMipResolution * 4 * 0.7);

    const canvas = document.createElement('canvas');
    canvas.width = targetMipResolution;
    canvas.height = targetMipResolution;
    const ctx = canvas.getContext('2d');

    ctx.fillStyle = colorHex;
    ctx.fillRect(0, 0, targetMipResolution, targetMipResolution);

    ctx.fillStyle = 'rgba(255,255,255,0.08)';
    ctx.fillRect(0, 0, targetMipResolution / 2, targetMipResolution / 2);
    ctx.fillRect(targetMipResolution / 2, targetMipResolution / 2, targetMipResolution / 2, targetMipResolution / 2);

    const texture = new THREE.CanvasTexture(canvas);
    texture.generateMipmaps = true;
    texture.minFilter = THREE.LinearMipmapLinearFilter;
    texture.userData = { mipResolution: targetMipResolution, textureKey };

    this.canvasTextureCache.set(assetKey, texture);
    AssetCacheManager.put(assetKey, 'texture', texture, memoryBytes, 5);
    return texture;
  }
}

export const TextureStreamingManager = new TextureStreamingManagerSystem();
export default TextureStreamingManager;
