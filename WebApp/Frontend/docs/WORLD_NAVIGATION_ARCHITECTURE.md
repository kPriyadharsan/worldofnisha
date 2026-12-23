# World Navigation Architecture

This document describes the world coordinate transformation system and snapped road network graph hierarchy used by the game engine.

## Unified Coordinates
The system utilizes a canonical coordinate plane where:
- `X` represents East-West displacement.
- `Z` represents North-South displacement.
- All coordinate models (minimap, fullscreen map, and 3D world physics) use these exact coordinates, eliminating translation drift or duplicate coordinate scales.

## Navigation Graph
Road network edges and vertices are constructed via [NavigationGraph.js](../src/game/navigation/NavigationGraph.js):
1. Reads the regional roads dataset.
2. Snaps points dynamically within a 1.0-meter tolerance threshold to merge intersections and street junctions.
3. Exposes nearest-node spatial query methods.
