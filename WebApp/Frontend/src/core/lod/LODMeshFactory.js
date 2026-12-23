/**
 * LODMeshFactory.js
 * Requirements 2, 6, 10:
 * Factory for creating simplified low-poly proxy geometries and materials
 * for LOD 1, LOD 2, LOD 3, and combined HLOD representations.
 */

import * as THREE from 'three';
import SharedAssetPool from '../streaming/SharedAssetPool.js';

export class LODMeshFactoryManager {
  /**
   * Create a simplified proxy geometry based on asset type and target LOD level
   */
  createLODProxyMesh(type, lodLevel, color = '#64748b', scale = [1, 1, 1]) {
    const geoKey = `lod_${type}_${lodLevel}`;
    const matKey = `mat_lod_${color}`;

    let geom;
    if (type.includes('tree') || type.includes('pine') || type.includes('sakura')) {
      geom = SharedAssetPool.getGeometry(geoKey, () => {
        return lodLevel === 'LOD_3' || lodLevel === 'HLOD'
          ? new THREE.ConeGeometry(1.2, 4.0, 4) // Low-poly 4-sided pyramid
          : new THREE.ConeGeometry(1.4, 4.5, 6);
      });
    } else if (type.includes('house') || type.includes('hotel') || type.includes('building') || type.includes('saloon') || type.includes('bank')) {
      geom = SharedAssetPool.getGeometry(geoKey, () => {
        return new THREE.BoxGeometry(4.0, 3.5, 4.0); // Box bounding hull
      });
    } else if (type.includes('rock') || type.includes('cliff')) {
      geom = SharedAssetPool.getGeometry(geoKey, () => {
        return new THREE.DodecahedronGeometry(2.0, 0); // Low-poly rock proxy
      });
    } else {
      geom = SharedAssetPool.getGeometry('lod_generic_box', () => new THREE.BoxGeometry(1.5, 1.5, 1.5));
    }

    const mat = SharedAssetPool.getMaterial(matKey, () => {
      return new THREE.MeshStandardMaterial({
        color: color,
        roughness: 0.9,
        metalness: 0.1,
        flatShading: true,
      });
    });

    const mesh = new THREE.Mesh(geom, mat);
    mesh.scale.set(...scale);
    mesh.userData = { isLODProxy: true, lodLevel, type };
    return mesh;
  }

  /**
   * Requirement 10: Create combined lightweight HLOD cluster mesh for a spatial cell
   */
  createCombinedCellHLODMesh(cellObjects = []) {
    const group = new THREE.Group();
    group.userData = { isHLODCluster: true, isGameplayActive: false };

    for (const obj of cellObjects) {
      const type = obj.type || 'prop';
      const pos = obj.position || [obj.x || 0, obj.y || 0, obj.z || 0];
      const scale = obj.scale || [1, 1, 1];
      const color = obj.color || '#475569';

      const proxy = this.createLODProxyMesh(type, 'HLOD', color, scale);
      proxy.position.set(...pos);
      group.add(proxy);
    }

    return group;
  }
}

export const LODMeshFactory = new LODMeshFactoryManager();
export default LODMeshFactory;
