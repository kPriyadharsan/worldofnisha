/**
 * navigation.test.js
 * Unit tests validating Dijkstra solvers, Douglas-Peucker decimation, and turn deflection queries.
 */

import { describe, it, expect, beforeEach } from 'vitest';
import NavigationGraph from './NavigationGraph.js';
import RouteSolver from './RouteSolver.js';
import NavigationSystem from './NavigationSystem.js';

describe('Navigation & Route System Tests', () => {
  let graph;
  let mockRoads;

  beforeEach(() => {
    graph = new NavigationGraph();
    // Simple Y-shaped road network layout
    // A(0,0) --- B(100,0) --- C(200,0)
    //                \--- D(100, 100)
    mockRoads = [
      {
        id: 'road_1',
        type: 'main',
        points: [{ x: 0, z: 0 }, { x: 100, z: 0 }, { x: 200, z: 0 }]
      },
      {
        id: 'road_2',
        type: 'main',
        points: [{ x: 100, z: 0 }, { x: 100, z: 100 }]
      }
    ];
    graph.initialize(mockRoads);
  });

  it('should initialize graph nodes and snap endpoints', () => {
    const nodes = graph.getAllNodes();
    expect(nodes.length).toBe(4); // A, B, C, D
    const nearest = graph.findNearestNode(1, 1);
    expect(nearest.x).toBe(0);
    expect(nearest.z).toBe(0);
  });

  it('should solve shortest paths using Dijkstra and simplify polylines', () => {
    // Start near A(0,0), end near D(100,100)
    const route = RouteSolver.solve(graph, 5, 5, 95, 95);
    
    expect(route.length).toBeGreaterThanOrEqual(2);
    expect(route[0]).toEqual({ x: 5, z: 5 });
    expect(route[route.length - 1]).toEqual({ x: 95, z: 95 });
  });

  it('should simplify polylines using Douglas-Peucker decimation', () => {
    const straightPath = [
      { x: 0, z: 0 },
      { x: 10, z: 0 },
      { x: 20, z: 0 },
      { x: 30, z: 0 },
      { x: 40, z: 0 }
    ];
    const simplified = RouteSolver.simplify(straightPath, 2.0);
    expect(simplified.length).toBe(2); // Only start and end remain
    expect(simplified[0]).toEqual({ x: 0, z: 0 });
    expect(simplified[1]).toEqual({ x: 40, z: 0 });
  });

  it('should track player route progress and compute turn directions', () => {
    const mockRuntime = {
      eventBus: {
        emit: () => {}
      },
      gameState: {
        get: () => ({ x: 10, z: 0 }) // Player at (10, 0)
      }
    };

    const nav = new NavigationSystem(mockRuntime);
    nav.graph.initialize(mockRoads);
    nav.setWaypoint(100, 100, 'CUSTOM', 'My Waypoint');

    nav.update(0.1);
    const state = nav.getNavigationState();
    expect(state.routeStatus).toBe('ACTIVE');
    expect(state.remainingDistance).toBeGreaterThan(0);
  });
});
