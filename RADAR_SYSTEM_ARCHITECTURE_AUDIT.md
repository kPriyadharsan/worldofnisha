# RADAR/MINIMAP SYSTEM ARCHITECTURE AUDIT & REVERSE ENGINEERING
**Document Version**: 2.0.0  
**Author**: Senior Game Systems Architect + Rendering Engineer  

---

## 1. Executive Summary
This document provides a comprehensive reverse engineering, code audit, and target architectural specification of the circular radar minimap system implemented in this workspace. 

The radar is styled as a contextual head-up display (HUD) similar to Red Dead Redemption 2. The audit covers the bootstrap process, rendering loops, player coordinate models, math projections, current bugs, performance overheads, and target specifications for the future production system.

Currently, the workspace contains a legacy radar module under `src/core/radar/` and a decoupled presentation-ready system under `src/radar/`. This audit maps the dependencies of both folders, dissects the coordinate transform and rotation pipelines, exposes optimization bottlenecks, and defines a clean migration plan to unify the codebase into a high-performance, robust gameplay subsystem.

---

## 2. Existing Game Architecture
The game engine is built on a decoupled, custom JavaScript runtime decoupled from React state, utilizing Three.js and React Three Fiber (R3F) for WebGL rendering.

*   **Application Bootstrap**: Initialized inside `main.jsx`, which mounts the main container and initiates the React environment.
*   **Game Runtime**: Controlled by [GameRuntime.js](file:///d:/RollDiceWall/WebApp/Frontend/src/game/GameRuntime.js). It sets up global buses (`EventBus`, `CommandBus`), global `GameState`, registers ECS-like subsystems, and coordinates system ticks.
*   **Game Loop**: Managed by [GameLoop.js](file:///d:/RollDiceWall/WebApp/Frontend/src/game/GameLoop.js), which runs a fixed simulation tick loop (`1/60` step) for physics, controller updates, and world streaming, decoupled from variable frame rates.
*   **Render Loop**: R3F runs its variable frame rate render cycle, updating the camera, lighting, and meshes.
*   **Player/Controller System**: Initialized via [PlayerSimulation.js](file:///d:/RollDiceWall/WebApp/Frontend/src/game/player/PlayerSimulation.js), which coordinates player kinematics, speed states, and mounting state updates.
*   **World Partition & Streaming**: Driven by [CentralizedWorldStreamingManager.js](file:///d:/RollDiceWall/WebApp/Frontend/src/core/streaming/CentralizedWorldStreamingManager.js), which evaluates the player position against a coordinate grid and loads/unloads chunks dynamically under memory-pressure rules.
*   **Interaction System**: Managed by [InteractionSystem.js](file:///d:/RollDiceWall/WebApp/Frontend/src/game/interaction/InteractionSystem.js), scanning proximity interactables to display hud prompts.
*   **State Management**: High-frequency values (player positions, rotation, isMounted) are written directly to `GameState` (a key-value store) to prevent React re-render cascades.

---

## 3. Existing Radar Architecture
The radar implementation exists in two parallel modules:

```
src/
├── core/radar/                 <-- Legacy System
│   ├── RadarManager.js         <-- Legacy Manager Singleton
│   ├── RegionAwarenessManager.js
│   ├── AutoRadarZoomManager.js
│   ├── RadarSettings.js
│   └── RadarBlipSettings.js
└── radar/                      <-- ECS Presentation System
    ├── RadarSystem.js          <-- Active ECS Tick Subsystem
    ├── RadarState.js           <-- Telemetry Configurations
    ├── RadarProjection.js      <-- Coordinate Transform Math
    ├── RadarRenderModel.js     <-- Canvas Drawing Pipeline
    └── RadarZoomSystem.js      <-- Contextual Zoom Manager
```

### UI Component
The user interface is drawn by [RDR2RadarHUD.jsx](file:///d:/RollDiceWall/WebApp/Frontend/src/components/hud/RDR2RadarHUD.jsx), which binds to the animation frame and delegates execution directly to `RadarRenderModel.draw()` onto a HTML5 `Canvas 2D` element.

---

## 4. Complete Radar Data Flow
The real-time data pipeline flows as follows:

```
[PlayerSimulation] Ticks kinematics & updates player position
       ↓
[GameState] Position / Rotation written to high-frequency state
       ↓
[RadarSystem.update()] Runs on GameLoop tick
   ├── 1. Ingests position and rotation from GameState
   ├── 2. Updates active region & biome from RegionState
   ├── 3. Queries active waypoint from WorldMapManager
   ├── 4. Calculates dynamic range via RadarZoomSystem
   ├── 5. Gathers raw blips (Waypoints, NPCs, Landmarks, Players)
   ├── 6. Projects coordinates using RadarProjection
   └── 7. Updates RadarRenderModel cache
       ↓
[RDR2RadarHUD] requestAnimationFrame loop
       ↓
[RadarRenderModel.draw()] Vector draws to Canvas 2D
```

---

## 5. Coordinate System Analysis
The coordinate projection converts 3D World Space coordinates `(X, Y, Z)` to 2D Canvas Screen coordinates `(Cx, Cy)` relative to the circular radar center.

*   **World Axis mapping**: The horizontal game plane uses `X` (West-East) and `Z` (North-South). Height is `Y` (ignored in radar projections).
*   **Transform scale**: 
    $$\text{Scale} = \frac{\text{CenterPx}}{\text{RangeMeters}}$$
    Where `CenterPx` is half of the HUD diameter (radius in pixels), and `RangeMeters` is the currently calculated zoom view range in meters.
*   **Relative offsets**:
    $$dx = X_{\text{target}} - X_{\text{player}}$$
    $$dz = Z_{\text{target}} - Z_{\text{player}}$$

---

## 6. Rotation Analysis
The system supports two rotation modes configured via [RadarState.js](file:///d:/RollDiceWall/WebApp/Frontend/src/radar/RadarState.js):

### Mode 1: HEADING_UP (Rotating Map, Stable Player Indicator)
Coordinates must be rotated opposite to the player's view heading to keep the player arrow oriented vertically (pointing up, $\theta = -\frac{\pi}{2}$).
$$\begin{bmatrix} rx \\ rz \end{bmatrix} = \begin{bmatrix} \cos(-\theta) & -\sin(-\theta) \\ \sin(-\theta) & \cos(-\theta) \end{bmatrix} \begin{bmatrix} dx \\ dz \end{bmatrix}$$
Where $\theta$ is the lerped `smoothHeadingRad` view heading. The screen projection is then calculated as:
$$Cx = \text{CenterPx} + rx \times \text{Scale}$$
$$Cy = \text{CenterPx} + rz \times \text{Scale}$$

### Mode 2: NORTH_UP (Fixed Map, Rotating Player Indicator)
The map coordinate layout remains static. Offsets are projected directly:
$$Cx = \text{CenterPx} + dx \times \text{Scale}$$
$$Cy = \text{CenterPx} + dz \times \text{Scale}$$
In this mode, the player indicator arrow at the center rotates by `smoothHeadingRad`.

*   **Handedness and Normalization**: Math utilizes standard standard trigonometric radians. atan2 is mapped against negative heading angles to align WebGL camera heading defaults. Angular wrap-around ($0 \leftrightarrow 2\pi$) is smoothed by shortest-arc interpolation inside `updateSmoothRotation()`.

---

## 7. Entity Detection Analysis
`RadarSystem.js` maintains a `trackedEntities` map.
*   **Static features (Landmarks, Shops)**: Ingested during system initialization from `WorldMapManager.landmarkRegistry.getAllLandmarks()`. During ticks, proximity is checked via:
    $$\Delta x^2 + \Delta z^2 \le (\text{RangeMeters} \times 1.8)^2$$
*   **Dynamic features (NPCs, players)**: Emitted via the global `entity:spawned` and `entity:despawned` events, tracking positions in real-time.
*   **Complexity**: Currently uses $O(N)$ brute-force iteration over the active tracked list. Because $N$ is small in the frontend client (filtered by active streaming sectors), this has virtually zero overhead.

---

## 8. Rendering Architecture
The circular minimap is rendered entirely inside [RadarRenderModel.js](file:///d:/RollDiceWall/WebApp/Frontend/src/radar/RadarRenderModel.js) using the canvas `2D Context` API:

1.  **Clearing**: Wipes the canvas frame.
2.  **Clipping viewport**: Applies `ctx.arc()` clip mask to create the circular frame boundary.
3.  **Drawing roads**: Draws lines connecting the projected coordinate nodes.
4.  **Drawing blips**: Draws circles, diamond markers, and custom colors based on category sorting.
5.  **Restoring clip**: Restores the canvas clip state to allow drawing edge badges outside the circular map.
6.  **Edge Clamping**: High-priority off-screen items (such as the active waypoint or other players) are clamped to the outer circle border using:
    $$Cx = \text{CenterPx} + \cos(\theta) \times (\text{Radius} - 8)$$
    $$Cy = \text{CenterPx} + \sin(\theta) \times (\text{Radius} - 8)$$
7.  **Rim overlay**: Draws the brass circular border ring.

---

## 9. UI Architecture
The layout uses a floating absolute DOM container positioned top-left (`24px`). It includes:
*   An HTML5 `Canvas` element.
*   An absolute `F3` debug overlay panel.
*   An absolute region text banner (`regionTextRef`) positioned directly below the canvas circle. Text updates are written directly to DOM `innerText` inside the render frame to avoid React state re-render cycles.

---

## 10. Zoom Architecture
The zoom range (`smoothRangeMeters`) is calculated contextually based on the player state:
*   **FOOT_STATIONARY**: CLOSE range (60m).
*   **FOOT_WALK**: NORMAL range (160m).
*   **FOOT_RUN**: Expanded range (220m).
*   **HORSE**: FAR range (380m) to allow path preparation at high speeds.
*   **Waypoint Bonus**: Expands target range by up to +120m for distant waypoints.
*   **Lerp Damping**: Target ranges are smoothed using a frame-rate-independent damping formula:
    $$Range_{\text{next}} = Range_{\text{current}} + (Range_{\text{target}} - Range_{\text{current}}) \times (1 - e^{-k \Delta t})$$

---

## 11. Performance Analysis
*   **React overhead**: 0 React state updates are dispatched during the game render loop. UI and text elements are written imperatively to DOM nodes.
*   **GPU cost**: Minimal (basic 2D path rendering).
*   **CPU cost**: $O(N)$ geometry math. Throttled scene traversals for mesh counts run once every 500ms.
*   **Garbage Collection**: Decoupled from constant allocations by recycling blip references inside `BlipPoolManager` / `RadarBlipPool`.

---

## 12. Memory Analysis
*   **GC allocations**: The blip pool pre-allocates 100 objects, preventing memory allocation spikes inside the rendering thread.
*   **Event listeners**: Registry system cleanly disposes of listeners when systems are detached (`destroy()`).

---

## 13. React/UI Analysis
The React architecture is configured as a passive container overlay:
*   React handles mounting, keyboard configurations (e.g. toggles, presets, size adjustments).
*   The raw simulation, math, and rendering are handled entirely by vanilla JS ES6 modules, executing on the `requestAnimationFrame` loop.

---

## 14. Current Bugs
During our current integration phase, the following bugs were analyzed and resolved:
*   **`processBlips` argument mismatch**: The signature in `RadarBlipSystem.js` expected `centerPx` and `range` but was passed player positions, leading to offset clipping. (Fixed).
*   **Landmark property access**: `RadarManager` was trying to read the non-existent `WorldMapManager.landmarks` field instead of querying `landmarkRegistry.getAllLandmarks()`. (Fixed).
*   **Rhodes road vectors offset**: Static road path layouts in `StaticWorldData.js` were offset at `z: 110` instead of `z: -60`. (Fixed).

---

## 15. Current Architectural Problems

| Problem | File | Current Implementation | Why It Is Wrong | Recommended Architecture |
| :--- | :--- | :--- | :--- | :--- |
| **Code Duplication** | `src/core/radar/` & `src/radar/` | Identical logic exists in both legacy singletons and newer ECS subsystems. | Duplication confuses code maintenance and increases asset footprint. | Delete `src/core/radar/` entirely once all legacy references are migrated. |
| **Direct Singleton Imports** | `RadarRenderModel.js` | Direct reference to `RadarState` singleton. | Tight coupling limits dependency injections for testing. | Pass configurations as local function parameters or unified context payloads. |

---

## 16. Missing Systems
*   **Quadtree Dynamic Proximity**: Scanning all dynamic players and NPCs uses list iterations. While $N$ is small, dense maps with thousands of entities will experience frame rate drops.
*   **Road Network Path Routing**: Waypoints are currently drawn as a straight line from player to coordinate instead of snapping to road vectors.

---

## 17. Recommended Architecture
To achieve optimal separation of concerns:

```
[GameRuntime]
      │
      ├── [EntityRegistry]
      │
      └── [RadarSystem] (ECS Subsystem)
            │
            ├── [RadarState] (Reactive configuration states)
            │
            ├── [RadarBlipSystem] (Blip filters, pools, & priority sorting)
            │
            ├── [RadarProjection] (Matrix transformations)
            │
            ├── [RadarRenderModel] (Vector drawing primitives)
            │
            └── [RDR2RadarHUD] (Overlay & DOM refs)
```

---

## 18. Data Contracts

```typescript
interface RadarEntity {
  id: string;
  category: string; // 'PLAYER' | 'NPC' | 'SHOP' etc.
  x: number;
  z: number;
  label?: string;
  color?: string;
  isClampedToEdge?: boolean;
  radarX?: number;
  radarY?: number;
}
```

---

## 19. Rendering Pipeline
Within the frame drawing cycle:
```
1. Clear Canvas 2D frame
2. Save Context State -> Apply Circular Clip Mask
3. Draw Background Color -> Draw Connected Roads (Lines)
4. Draw Search Areas (Radial fills)
5. Draw In-Bounds Blips (Icons & shapes)
6. Restore Context State -> Draw Clamped Rim Blips (No text labels)
7. Draw Central Player Arrow (Rotated)
8. Draw Compass Lettering & Brass Border Overlay
```

---

## 20. Update Pipeline
Ticked scheduling split:
*   **Frame frequency (60Hz)**: Player position updates, camera rotation interpolations, and canvas redraws.
*   **Medium frequency (10Hz)**: Proximity entity scans, waypoint range calculations.
*   **Low frequency (1Hz)**: Dynamic region boundaries checks, biome classifications.

---

## 21. Spatial Query Architecture
For maps with high entity counts, we recommend introducing a **Spatial Hash Grid** partition schema for $O(1)$ dynamic queries.
*   Why? Quadtrees require constant tree reconstructions for moving objects, incurring heavy GC penalties in JS. A grid bucket system simply maps object coords to cell strings: `Math.floor(x / cellSize) + '_' + Math.floor(z / cellSize)` with zero allocation overhead.

---

## 22. Dynamic Zoom Architecture
Range computation matches speed and environment scale:
$$\text{Range} = \text{BaseRange} + \text{Velocity} \times \text{ZoomMultiplier} + \text{WaypointBonus}$$

---

## 23. Heading-Up Radar Architecture
Map rotation matrix calculation:
```javascript
const cos = Math.cos(-headingRad);
const sin = Math.sin(-headingRad);
const rx = dx * cos - dz * sin;
const rz = dx * sin + dz * cos;
```

---

## 24. Debug Architecture
Floating overlay dashboard (F3) displaying:
*   Coordinates, view headings, ranges.
*   Active WebGL draw calls and geometry count.
*   Simulation tick rates and rendering updates.

---

## 25. Edge Cases
*   **Fast Travel / Teleportation**: Instantly resets the lerp accumulator in `smoothRangeMeters` and `smoothHeadingRad` to prevent the map spinning/scrolling across the screen.
*   **Dense Cities**: Dynamically scales the zoom range down to focus on shop icons and streets, avoiding overlapping clusters.

---

## 26. Testing Strategy
*   **Unit Tests**: Validate coordinate offset transformations, short-arc rotation math, and blip sorting.
*   **Visual Tests**: Verify correct direction rendering in Heading-up vs North-up modes.
*   **Performance Tests**: Profile memory garbage collection spikes when rendering 500 active blips.

---

## 27. Implementation Roadmap

### Phase 1: Code Cleanups (Immediate)
*   Standardize all calculations to target the unified `WORLD_COORDINATES` system config values.
*   Align processBlips arguments across all managers and ECS loop adapters.

### Phase 2: Legacy Code Removal
*   Consolidate all references into `src/radar/` and delete `src/core/radar/` to resolve directory duplication.

### Phase 3: Snapped Waypoint Routing
*   Calculate shortest paths along road segments for waypoints and draw them as snapped road overlay vectors on the minimap.

---

## 28. File-by-File Change Plan
*   `RadarSystem.js`: Clean up imports, unify state updates.
*   `RadarRenderModel.js`: Optimize draw path loops.
*   `RDR2RadarHUD.jsx`: Bind F3 key globally.

---

## 29. Risk Assessment
*   **Memory overhead**: Solved by implementing the `RadarBlipPool` object recycler.
*   **Framerate impact**: Eliminated by removing React state hooks from the render tick loop.

---

## 30. Final Architecture Diagram

```
+-------------------------------------------------------------+
|                        Game Runtime                         |
+-------------------------------------------------------------+
                               │ (ticked)
                               ▼
+-------------------------------------------------------------+
|                         RadarSystem                         |
|   - Ingests position, heading, active biome, & waypoint     |
+-------------------------------------------------------------+
                               │
                               ▼
+-------------------------------------------------------------+
|                      RadarRenderModel                       |
|   - Applies coordinate translation & rotation matrices      |
|   - Draws roads, blips, & border to HTML5 Canvas 2D         |
+-------------------------------------------------------------+
                               │
                               ▼
+-------------------------------------------------------------+
|                        RDR2RadarHUD                         |
|   - Binds HTML5 Canvas to 60 FPS drawing loop               |
|   - Updates region text using zero React render DOM refs     |
+-------------------------------------------------------------+
```
