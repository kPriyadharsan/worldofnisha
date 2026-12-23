/**
 * EditorTransform.js
 * Snapping, coordinate rounding, and terrain grounding helper functions.
 */

import { getTerrainHeight } from '../components/world/TerrainUtils.js';

export class EditorTransform {
  /**
   * Snaps position to the heightmap terrain.
   * @param {Array} pos - [x, y, z]
   * @param {string} type - Entity asset type
   * @param {boolean} lockHeight 
   */
  static getGroundedPosition(pos, type, lockHeight) {
    if (!pos) return [0, 0, 0];
    if (!lockHeight) return pos;

    const [x, y, z] = pos;
    const terrainY = getTerrainHeight(x, z);
    let offset = 0;

    if (type.includes('rock') || type === 'nature_rock' || type === 'ws_wet_rocks' || type === 'ws_cliff_piece') {
      offset = -0.15; // rock embedding
    } else if (type === 'ws_waterfall_mesh' || type === 'ws_river_water') {
      return pos; // relative waterfall positioning
    } else if (type === 'ws_rapids') {
      offset = 0.02;
    } else if (type === 'ws_water_foam') {
      offset = 0.03;
    } else if (
      type.includes('path') ||
      type.includes('crossing') ||
      type.includes('sidewalk') ||
      type.includes('road') ||
      type.includes('junction') ||
      type.includes('four_way') ||
      type.includes('crosswalk') ||
      type.includes('corner') ||
      type.includes('trail')
    ) {
      offset = 0.025; // prevent z-fighting
    } else if (type === 'ws_camp' || type === 'ws_campfire') {
      offset = 0.02;
    }

    return [x, terrainY + offset, z];
  }
}

export default EditorTransform;
