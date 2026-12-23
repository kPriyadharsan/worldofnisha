/**
 * RadarProjection.js
 * Handles coordinate system projections, rotation modes, and edge/clip calculations.
 */

export class RadarProjection {
  /**
   * Projects a world coordinate (x, z) to canvas-relative coordinates (x, y)
   * @param {number} worldX 
   * @param {number} worldZ 
   * @param {number} playerX 
   * @param {number} playerZ 
   * @param {number} headingRad - Lerped/smooth player view heading in radians
   * @param {string} rotationMode - 'HEADING_UP' | 'NORTH_UP'
   * @param {number} centerPx - Half of the physical HUD size
   * @param {number} rangeMeters - Current geographical view distance in meters
   */
  static worldToRadarCoords(worldX, worldZ, playerX, playerZ, headingRad, rotationMode, centerPx, rangeMeters) {
    const dx = worldX - playerX;
    const dz = worldZ - playerZ;
    const scale = centerPx / rangeMeters;

    if (rotationMode === 'HEADING_UP') {
      // Rotate coordinates opposite to player heading
      const cos = Math.cos(-headingRad);
      const sin = Math.sin(-headingRad);

      const rx = dx * cos - dz * sin;
      const rz = dx * sin + dz * cos;

      return {
        x: centerPx + rx * scale,
        y: centerPx + rz * scale,
        distanceMeters: Math.hypot(dx, dz),
      };
    } else {
      // NORTH_UP: Geographically aligned coordinates (North is up)
      return {
        x: centerPx + dx * scale,
        y: centerPx + dz * scale,
        distanceMeters: Math.hypot(dx, dz),
      };
    }
  }

  /**
   * Checks if a point is within the radar's circular viewport boundary.
   */
  static isInsideRadius(x, y, centerPx, radiusPx) {
    const dx = x - centerPx;
    const dy = y - centerPx;
    return (dx * dx + dy * dy) <= (radiusPx * radiusPx);
  }

  /**
   * Clamps radar coordinates to the circular HUD rim.
   * @returns {object} { x, y, isClamped, angleRad }
   */
  static clampToEdge(x, y, centerPx, radiusPx) {
    const dx = x - centerPx;
    const dy = y - centerPx;
    const dist = Math.hypot(dx, dy);

    if (dist <= radiusPx) {
      return { x, y, isClamped: false, angleRad: 0 };
    }

    const angle = Math.atan2(dy, dx);
    return {
      x: centerPx + Math.cos(angle) * radiusPx,
      y: centerPx + Math.sin(angle) * radiusPx,
      isClamped: true,
      angleRad: angle,
    };
  }
}

export default RadarProjection;
