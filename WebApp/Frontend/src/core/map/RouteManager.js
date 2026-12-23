/**
 * RouteManager.js
 * Uses the RoadNetwork to calculate shortest GPS paths from the player to a waypoint.
 * Implements standard Dijkstra pathfinding on the snapped road network graph.
 */

export class RouteManager {
  constructor(roadNetwork) {
    this.roadNetwork = roadNetwork;
    this.currentRoute = null;
  }

  /**
   * Calculates a route from the player to the destination using Dijkstra pathfinding.
   */
  calculateRoute(playerX, playerZ, destX, destZ) {
    if (!this.roadNetwork) return null;

    const nodes = this.roadNetwork.getAllNodes();
    const edges = this.roadNetwork.getAllEdges();

    if (nodes.length === 0) {
      // Fallback to straight line if graph has no nodes
      this.currentRoute = [
        { x: playerX, z: playerZ },
        { x: destX, z: destZ }
      ];
      return this.currentRoute;
    }

    // 1. Find nearest road node to start and end
    const startNode = this._findNearestNode(playerX, playerZ, nodes);
    const endNode = this._findNearestNode(destX, destZ, nodes);

    // If start and end are the same nearest node, return a direct line
    if (startNode.id === endNode.id) {
      this.currentRoute = [
        { x: playerX, z: playerZ },
        { x: destX, z: destZ }
      ];
      return this.currentRoute;
    }

    // 2. Build adjacency list for Dijkstra graph traversal
    const adjacencyList = {};
    nodes.forEach(n => {
      adjacencyList[n.id] = [];
    });

    edges.forEach(edge => {
      // Road edges are bi-directional
      adjacencyList[edge.source.id].push({ node: edge.target, weight: edge.distance });
      adjacencyList[edge.target.id].push({ node: edge.source, weight: edge.distance });
    });

    // 3. Dijkstra shortest path search
    const distances = {};
    const parents = {};
    const unvisited = new Set();

    nodes.forEach(n => {
      distances[n.id] = Infinity;
      unvisited.add(n.id);
    });

    distances[startNode.id] = 0;

    while (unvisited.size > 0) {
      // Find node with minimum distance in unvisited set
      let minNodeId = null;
      let minDistance = Infinity;

      unvisited.forEach(nodeId => {
        if (distances[nodeId] < minDistance) {
          minDistance = distances[nodeId];
          minNodeId = nodeId;
        }
      });

      if (minNodeId === null || minNodeId === endNode.id) {
        break; // Destination reached or unreachable
      }

      unvisited.delete(minNodeId);

      // Relax neighboring edges
      const neighbors = adjacencyList[minNodeId] || [];
      neighbors.forEach(neighbor => {
        if (unvisited.has(neighbor.node.id)) {
          const alt = distances[minNodeId] + neighbor.weight;
          if (alt < distances[neighbor.node.id]) {
            distances[neighbor.node.id] = alt;
            parents[neighbor.node.id] = minNodeId;
          }
        }
      });
    }

    // 4. Reconstruct path from parents
    const pathNodes = [];
    let currentId = endNode.id;

    if (distances[endNode.id] !== Infinity) {
      while (currentId) {
        const nodeObj = nodes.find(n => n.id === currentId);
        if (nodeObj) {
          pathNodes.unshift({ x: nodeObj.x, z: nodeObj.z });
        }
        currentId = parents[currentId];
      }

      // Prepend player position (start entry segment) and append target (destination exit segment)
      this.currentRoute = [
        { x: playerX, z: playerZ },
        ...pathNodes,
        { x: destX, z: destZ }
      ];
    } else {
      // If pathfinding fails (isolated networks), fallback to a straight line
      this.currentRoute = [
        { x: playerX, z: playerZ },
        { x: destX, z: destZ }
      ];
    }

    return this.currentRoute;
  }

  _findNearestNode(x, z, nodes) {
    let nearest = nodes[0];
    let minDistSq = Infinity;

    nodes.forEach(n => {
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

  getCurrentRoute() {
    return this.currentRoute;
  }

  clearRoute() {
    this.currentRoute = null;
  }
}

export default RouteManager;
