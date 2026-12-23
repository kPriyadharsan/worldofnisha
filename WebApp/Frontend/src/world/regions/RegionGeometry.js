/**
 * RegionGeometry.js
 * Encapsulates geometric checks (Bounds, Polygons) and checks point containment.
 */

export class RegionBounds {
  constructor(bounds) {
    this.type = 'bounds';
    this.minX = bounds.minX;
    this.maxX = bounds.maxX;
    this.minZ = bounds.minZ;
    this.maxZ = bounds.maxZ;
    this.validate();
  }

  validate() {
    if (typeof this.minX !== 'number' || typeof this.maxX !== 'number' ||
        typeof this.minZ !== 'number' || typeof this.maxZ !== 'number') {
      throw new Error('RegionBounds: Geometry bounds must be numbers.');
    }
    if (this.minX > this.maxX || this.minZ > this.maxZ) {
      throw new Error(`RegionBounds: Invalid bounds dimensions (min > max). minX: ${this.minX}, maxX: ${this.maxX}`);
    }
  }

  contains(x, z) {
    return x >= this.minX && x <= this.maxX && z >= this.minZ && z <= this.maxZ;
  }
}

export class RegionPolygon {
  constructor(points) {
    this.type = 'polygon';
    this.points = points; // Array of { x, z }
    this.validate();
  }

  validate() {
    if (!Array.isArray(this.points) || this.points.length < 3) {
      throw new Error('RegionPolygon: Polygon must contain at least 3 vertices.');
    }
    for (const pt of this.points) {
      if (typeof pt.x !== 'number' || typeof pt.z !== 'number') {
        throw new Error('RegionPolygon: Vertex coordinates must be numbers.');
      }
    }
  }

  /**
   * Ray-casting algorithm for Point-in-Polygon containment testing
   */
  contains(x, z) {
    let inside = false;
    const n = this.points.length;
    for (let i = 0, j = n - 1; i < n; j = i++) {
      const xi = this.points[i].x, zi = this.points[i].z;
      const xj = this.points[j].x, zj = this.points[j].z;

      const intersect = ((zi > z) !== (zj > z)) &&
        (x < (xj - xi) * (z - zi) / ((zj - zi) || 1) + xi);
      
      if (intersect) inside = !inside;
    }
    return inside;
  }
}
