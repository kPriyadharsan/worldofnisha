# Big Map & Radar HUD Integration

This document describes how the fullscreen world map and minimap HUD synchronize navigation data.

## Shared Navigation State
The `NavigationSystem` behaves as the central authority:
- Both maps read active waypoint indices, remaining distance, and ETA from `NavigationSystem.getNavigationState()`.
- Waypoint clicks on the parchment map dispatch `setWaypoint()` calls which automatically solve the road path, updating the HUD immediately.

## Event Bus Protocols
Navigation events are dispatched using the central `EventBus`:
- `navigation:destination-selected`: Triggered when a waypoint is pinned.
- `navigation:route-calculated`: Dispatched once pathfinder completes.
- `navigation:off-route`: Dispatched if player deviates by 30 meters.
- `navigation:destination-reached`: Dispatched upon arrival.
