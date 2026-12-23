/**
 * RenderProfiler.js
 * Tracks WebGL statistics (draw calls, triangles, geometry/texture memory) and scene mesh counts.
 */

import React from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import FrameProfiler from './FrameProfiler.js';

export class RenderProfilerClass {
  constructor() {
    this.drawCalls = 0;
    this.triangles = 0;
    this.geometries = 0;
    this.textures = 0;
    this.activeMeshes = 0;
    this.instancedMeshes = 0;
    this.lastSceneCheck = 0;
  }

  updateMetrics(gl, scene) {
    if (!gl) return;
    this.drawCalls = gl.info.render.calls;
    this.triangles = gl.info.render.triangles;
    this.geometries = gl.info.memory.geometries;
    this.textures = gl.info.memory.textures;

    const now = performance.now();
    // Traverse scene graph at a throttled interval (e.g. every 500ms) to avoid CPU load
    if (now - this.lastSceneCheck > 500) {
      let active = 0;
      let instanced = 0;
      scene.traverse((obj) => {
        if (obj.isMesh) {
          active++;
          if (obj.isInstancedMesh) {
            instanced++;
          }
        }
      });
      this.activeMeshes = active;
      this.instancedMeshes = instanced;
      this.lastSceneCheck = now;
    }
  }

  getMetrics() {
    return {
      drawCalls: this.drawCalls,
      triangles: this.triangles,
      geometries: this.geometries,
      textures: this.textures,
      activeMeshes: this.activeMeshes,
      instancedMeshes: this.instancedMeshes
    };
  }
}

export const RenderProfiler = new RenderProfilerClass();

// Custom component to be rendered inside R3F <Canvas>
export function RenderProfilerComponent() {
  const { gl, scene } = useThree();

  useFrame(() => {
    const start = performance.now();
    
    RenderProfiler.updateMetrics(gl, scene);

    const renderTime = performance.now() - start;
    FrameProfiler.recordRenderingTime(renderTime);
  });

  return null;
}

export default RenderProfiler;
