/**
 * RouteSolver.js
 * Solves Dijkstra shortest path queries on the road graph and applies Douglas-Peucker point simplification.
 */

export class RouteSolver {
  /**
   * Solves Dijkstra shortest-path pathfinding and decimation.
   */
  static solve(graph, startX, startZ, endX, endZ) {
    const nodes = graph.getAllNodes();
    const edges = graph.getAllEdges();

    if (nodes.length === 0) {
      return [
        { x: startX, z: startZ },
        { x: endX, z: endZ }
      ];
    }

    const startNode = graph.findNearestNode(startX, startZ);
    const endNode = graph.findNearestNode(endX, endZ);

    if (!startNode || !endNode || startNode.id === endNode.id) {
      return [
        { x: startX, z: startZ },
        { x: endX, z: endZ }
      ];
    }

    // 1. Build Adjacency List
    const adjacencyList = {};
    nodes.forEach(n => {
      adjacencyList[n.id] = [];
    });

    edges.forEach(edge => {
      adjacencyList[edge.source.id].push({ node: edge.target, weight: edge.distance });
      adjacencyList[edge.target.id].push({ node: edge.source, weight: edge.distance });
    });

    // 2. Dijkstra algorithm
    const distances = {};
    const parents = {};
    const unvisited = new Set();

    nodes.forEach(n => {
      distances[n.id] = Infinity;
      unvisited.add(n.id);
    });

    distances[startNode.id] = 0;

    while (unvisited.size > 0) {
      let minNodeId = null;
      let minDistance = Infinity;

      unvisited.forEach(nodeId => {
        if (distances[nodeId] < minDistance) {
          minDistance = distances[nodeId];
          minNodeId = nodeId;
        }
      });

      if (minNodeId === null || minNodeId === endNode.id) {
        break; // Destination reached or disconnected
      }

      unvisited.delete(minNodeId);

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

    // 3. Reconstruct Path
    const path = [];
    let currentId = endNode.id;

    if (distances[endNode.id] !== Infinity) {
      while (currentId) {
        const nodeObj = nodes.find(n => n.id === currentId);
        if (nodeObj) {
          path.unshift({ x: nodeObj.x, z: nodeObj.z });
        }
        currentId = parents[currentId];
      }

      const finalPath = [
        { x: startX, z: startZ },
        ...path,
        { x: endX, z: endZ }
      ];

      // 4. Decimate path using Douglas-Peucker point simplification (epsilon = 1.5m)
      return RouteSolver.simplify(finalPath, 1.5);
    }

    return [
      { x: startX, z: startZ },
      { x: endX, z: endZ }
    ];
  }

  /**
   * Douglas-Peucker line decimation algorithm.
   */
  static simplify(points, epsilon = 1.5) {
    if (points.length <= 2) return points;

    let maxDist = 0;
    let index = 0;
    const end = points.length - 1;

    for (let i = 1; i < end; i++) {
      const dist = RouteSolver._getPerpendicularDistance(points[i], points[0], points[end]);
      if (dist > maxDist) {
        maxDist = dist;
        index = i;
      }
    }

    if (maxDist > epsilon) {
      const results1 = RouteSolver.simplify(points.slice(0, index + 1), epsilon);
      const results2 = RouteSolver.simplify(points.slice(index), epsilon);
      return results1.slice(0, -1).concat(results2);
    }

    return [points[0], points[end]];
  }

  static _getPerpendicularDistance(p, p1, p2) {
    const dx = p2.x - p1.x;
    const dz = p2.z - p1.z;
    
    if (dx === 0 && dz === 0) {
      return Math.hypot(p.x - p1.x, p.z - p1.z);
    }

    const t = ((p.x - p1.x) * dx + (p.z - p1.z) * dz) / (dx * dx + dz * dz);
    const clampedT = Math.max(0, Math.min(1, t));
    const projX = p1.x + clampedT * dx;
    const projZ = p1.z + clampedT * dz;

    return Math.hypot(p.x - projX, p.z - projZ);
  }
}

export default RouteSolver;
