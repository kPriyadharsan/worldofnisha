/**
 * NavigationGraph.js
 * Parses road segments into a fully connected, snappable graph structure for routing.
 */

export class NavigationGraph {
  constructor() {
    this.nodes = [];
    this.edges = [];
  }

  /**
   * Initializes the road network graph.
   * Snaps endpoints within 1.0m to merge junctions automatically.
   */
  initialize(placedRoads) {
    if (!placedRoads) return;
    this.nodes = [];
    this.edges = [];

    placedRoads.forEach(road => {
      if (!road.points || road.points.length < 2) return;

      for (let i = 0; i < road.points.length - 1; i++) {
        const p1 = road.points[i];
        const p2 = road.points[i + 1];

        const nodeA = this._getOrCreateNode(p1.x, p1.z);
        const nodeB = this._getOrCreateNode(p2.x, p2.z);

        const dist = Math.hypot(p1.x - p2.x, p1.z - p2.z);

        this.edges.push({
          roadId: road.id,
          type: road.type || 'dirt',
          width: road.width || 4.0,
          source: nodeA,
          target: nodeB,
          distance: dist
        });
      }
    });
  }

  _getOrCreateNode(x, z) {
    // Snap nodes within 1.0m to merge intersections
    const threshold = 1.0;
    for (const n of this.nodes) {
      if (Math.abs(n.x - x) < threshold && Math.abs(n.z - z) < threshold) {
        return n;
      }
    }

    const newNodeId = `node_${this.nodes.length}`;
    const newNode = {
      id: newNodeId,
      x,
      z,
      type: 'ROAD_POINT'
    };
    this.nodes.push(newNode);
    return newNode;
  }

  /**
   * Queries the node physically closest to coordinates.
   */
  findNearestNode(x, z) {
    if (this.nodes.length === 0) return null;
    let nearest = this.nodes[0];
    let minDistSq = Infinity;

    this.nodes.forEach(n => {
      const dx = n.x - x;
      const dz = n.z - z;
      const distSq = dx * dx + dz * dz;
      if (distSq < minDistSq) {
        minDistSq = distSq;
        nearest = n;
      }
    });

    return nearest;
  }

  getAllNodes() {
    return this.nodes;
  }

  getAllEdges() {
    return this.edges;
  }
}

export default NavigationGraph;
