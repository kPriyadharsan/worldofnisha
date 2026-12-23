/**
 * routes.test.js
 * Unit tests validating Dijkstra pathfinding, snapped coordinates mapping, and fallback paths.
 */

import { describe, it, expect, beforeEach } from 'vitest';
import { RoadNetwork } from './RoadNetwork.js';
import { RouteManager } from './RouteManager.js';

describe('GPS Snapped Navigation Routing Tests', () => {
  let roadNetwork;
  let routeManager;

  beforeEach(() => {
    roadNetwork = new RoadNetwork();
    routeManager = new RouteManager(roadNetwork);
  });

  it('should fallback to straight line when road network is empty', () => {
    const route = routeManager.calculateRoute(0, 0, 100, 100);
    expect(route).toHaveLength(2);
    expect(route[0]).toEqual({ x: 0, z: 0 });
    expect(route[1]).toEqual({ x: 100, z: 100 });
  });

  it('should find shortest path using Dijkstra on connected road nodes', () => {
    // Construct a simple Y-shaped road network
    // Road A: (0,0) -> (50,0)
    // Road B: (50,0) -> (100,50)
    // Road C: (50,0) -> (100,-50)
    const placedRoads = [
      {
        id: 'road_A',
        type: 'main',
        points: [{ x: 0, z: 0 }, { x: 50, z: 0 }]
      },
      {
        id: 'road_B',
        type: 'dirt',
        points: [{ x: 50, z: 0 }, { x: 100, z: 50 }]
      },
      {
        id: 'road_C',
        type: 'dirt',
        points: [{ x: 50, z: 0 }, { x: 100, z: -50 }]
      }
    ];

    roadNetwork.initialize(placedRoads);

    // Verify snapped nodes
    expect(roadNetwork.getAllNodes().length).toBe(4); // (0,0), (50,0), (100,50), (100,-50)

    // Calculate route from (-5, 0) to (105, 55)
    // Closest start node: (0,0)
    // Closest end node: (100,50)
    const route = routeManager.calculateRoute(-5, 0, 105, 55);

    // Should traverse: (-5,0) -> (0,0) -> (50,0) -> (100,50) -> (105,55)
    expect(route).toHaveLength(5);
    expect(route[0]).toEqual({ x: -5, z: 0 });
    expect(route[1]).toEqual({ x: 0, z: 0 });
    expect(route[2]).toEqual({ x: 50, z: 0 });
    expect(route[3]).toEqual({ x: 100, z: 50 });
    expect(route[4]).toEqual({ x: 105, z: 55 });
  });

  it('should handle fallback when start and end snap to the same closest node', () => {
    const placedRoads = [
      {
        id: 'road_single',
        type: 'main',
        points: [{ x: 10, z: 10 }, { x: 20, z: 20 }]
      }
    ];
    roadNetwork.initialize(placedRoads);

    // Position player and destination very close to the first node
    const route = routeManager.calculateRoute(9, 9, 11, 11);
    expect(route).toHaveLength(2);
    expect(route[0]).toEqual({ x: 9, z: 9 });
    expect(route[1]).toEqual({ x: 11, z: 11 });
  });
});
