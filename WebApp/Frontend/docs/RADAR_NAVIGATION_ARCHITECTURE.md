# Radar Navigation Architecture

This document outlines the projection formulas and contextual rendering parameters used by the circular minimap HUD.

## Radar Projections
All points on the minimap are transformed using `RadarProjection.worldToRadarCoords`:
1. Offset coordinate relative to the player: `dx = x - px`, `dz = z - pz`.
2. Apply rotational matrix in heading-up mode using the negative heading angle:
   $$\theta = -\phi_{player}$$
3. Scale coordinates using the smooth lerped geographical viewport range.
4. Render on the 2D Canvas centered about the player.

## Contextual Zoom
The HUD dynamically adjustments zoom range limits:
- Stations or dense townships: Zoom IN to detail intersections and local pathways.
- Wilds or open trails: Zoom OUT to display broader route context and terrain bounds.
- Speed-dependent scaling: Zooms out at high speeds to widen visibility horizons.
