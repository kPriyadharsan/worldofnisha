/**
 * RoadNetwork.js
 * Parses placed roads into a connected graph for map rendering and routing.
 */

export class RoadNetwork {
  constructor() {
    this.roads = [];
    this.nodes = [];
    this.edges = [];
  }

  /**
   * Initializes the road network from raw map data.
   * @param {Array} placedRoads - Raw road data from the game map
   */
  initialize(placedRoads) {
    if (!placedRoads) return;
    this.roads = placedRoads;
    this.nodes = [];
    this.edges = [];

    // Simple graph construction based on road points
    // This assumes roads have an array of {x, y, z} points
    placedRoads.forEach(road => {
      if (!road.points || road.points.length < 2) return;
      
      const roadType = this._determineRoadType(road.type);

      // Add nodes and edges for each segment
      for (let i = 0; i < road.points.length - 1; i++) {
        const p1 = road.points[i];
        const p2 = road.points[i + 1];

        const nodeA = this._getOrCreateNode(p1.x, p1.z);
        const nodeB = this._getOrCreateNode(p2.x, p2.z);

        this.edges.push({
          roadId: road.id,
          type: roadType,
          width: road.width || 3.0,
          source: nodeA,
          target: nodeB,
          distance: this._calculateDistance(p1, p2)
        });
      }
    });
  }

  _determineRoadType(rawType) {
    if (!rawType) return 'dirt';
    const t = rawType.toLowerCase();
    if (t.includes('main') || t.includes('modern')) return 'main';
    if (t.includes('japanese') || t.includes('street')) return 'residential';
    if (t.includes('trail') || t.includes('mud') || t.includes('dirt')) return 'dirt';
    return 'secondary';
  }

  _getOrCreateNode(x, z) {
    // Snap nodes that are extremely close to each other to form intersections
    const threshold = 1.0;
    for (const n of this.nodes) {
      if (Math.abs(n.x - x) < threshold && Math.abs(n.z - z) < threshold) {
        return n;
      }
    }
    
    const newNodeId = `node_${this.nodes.length}`;
    const newNode = { id: newNodeId, x, z };
    this.nodes.push(newNode);
    return newNode;
  }

  _calculateDistance(p1, p2) {
    const dx = p1.x - p2.x;
    const dz = p1.z - p2.z;
    return Math.sqrt(dx * dx + dz * dz);
  }

  getAllEdges() {
    return this.edges;
  }

  getAllNodes() {
    return this.nodes;
  }
}
