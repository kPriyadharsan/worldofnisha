# Navigation Route Subsystem

This document covers Dijkstra pathfinding costs, segment snapping, and Douglas-Peucker path simplification.

## Dijkstra Pathfinding Solver
Route calculations are handled by [RouteSolver.js](../src/game/navigation/RouteSolver.js):
- Computes standard shortest-path pathfinding across the snappable vertices graph.
- Incorporates physical distance and road weights (main highways vs. dirt trails) into route costs.
- Snaps off-road player coordinates and waypoints dynamically to the closest nodes.

## Douglas-Peucker Point Simplification
To optimize coordinates transmitted to HUD canvases, polylines are decimating using a 1.5-meter perpendicular distance tolerance:
- Resolves recursive line splits.
- Eliminates collinear nodes while maintaining curvature fidelity.
