# GAME ARCHITECTURE V2 (GameRuntime)

## Overview

The game has been migrated from a React-centric lifecycle to a decoupled `GameRuntime` architecture. This centralizes game logic, physics, state, and multiplayer into a pure-JavaScript engine, using React solely as a rendering and UI layer.

## Core Runtime Modules

### 1. `GameRuntime`
The master orchestrator defining the lifecycle states (`BOOT`, `INITIALIZING`, `READY`, `RUNNING`, `PAUSED`, `SHUTTING_DOWN`, `DESTROYED`). It holds instances of the core systems and initializes them in sequence.

### 2. `GameLoop`
A decoupled game loop using `requestAnimationFrame` but operating on a fixed simulation update (`fixedDeltaTime = 1/60`). It prevents physics frame-rate dependence and stops the "spiral of death" during long frames.

### 3. `SystemRegistry`
Registers, orders, and coordinates all simulation systems. Systems are sorted by `priority` (higher priority runs earlier in the update loop).

### 4. `GameState`
A flat, highly-performant Map serving as the central source of truth for the simulation. React adapters read from here instead of storing game variables in `useState` or `useRef`.

### 5. `SystemRegistry`
Registers logic systems. Systems have a priority to control update order (e.g., `PlayerSimulation` updates before the `PlayerLegacyObserverSystem`).

### 6. `ServiceContainer`
A Dependency Injection container that replaces legacy `getInstance()` singletons. Future systems will fetch dependencies (like `Storage` or `Logger`) from here.

### 7. `EntityRegistry` (NEW in Phase 2)
A unified database holding all persistent world objects (`Entity`).
- Eliminates duplicated identification schemas between sockets, cells, and the editor.
- Generates stable, deterministic IDs based on properties (e.g., type + position) rather than random numbers or timestamps.
- Separates `accountId`, `playerId`, `sessionId`, and `socketId` to prevent player identity loss during network reconnects.

### 8. `PlayerSimulation` Architecture (NEW in Phase 3)
A strictly decoupled player logic framework that calculates inputs, movement, and collision entirely independently of React and rendering APIs.
- **`PlayerState`**: The pure data container (position, rotation, etc).
- **`PlayerInput`**: Transforms hardware events into normalized intentions.
- **`PlayerController`**: Evaluates intents to formulate movement parameters.
- **`PlayerMovement` & `PlayerCollision`**: Contains 100% pure math kinematics and bounds checking.
- **`PlayerAvatarView`**: A pure UI renderer that consumes `GameState` passively without logic.
- **`PlayerLegacyObserverSystem`**: A passive bridge that subscribes to `player:state_changed` and updates streaming/radar components, replacing tight coupling with an event-driven flow.

## React Integration

React components (like `PlayerAvatar.jsx` or UI overlays) interact with the engine via the `GameRuntimeAdapter.jsx`.
- **Intents**: React pushes player inputs (keyboard, mouse) into the `EventBus` as intents.
- **Rendering**: React reads `GameState` (e.g., `player.position`) and interpolates visuals accordingly.

## Migration Status

### Phase 1 (Completed)
- **Input & Kinematics**: `PlayerAvatar` no longer calculates its own movement or collisions. It emits `input:intent` to the `PlayerSystem`.
- **Persistence Decoupling**: The synchronous `localStorage.setItem` call in the middle of the render loop has been moved to the decoupled `PlayerSystem` and throttled.
- **Legacy Bridges**: The new `PlayerSystem` currently calls the legacy singletons (`CentralizedWorldStreamingManager`, `RadarManager`, etc.) to keep the game fully functional during migration.

### Phase 2 (Completed)
- **Entity Registry**: Created `EntityRegistry` to house a unified entity model.
- **Entity Adapter**: Implemented `EntityAdapterSystem` to dynamically map legacy Local Player states and Editor Objects into the new `EntityRegistry` without breaking the static asset loading.

### Phase 3 (Completed)
- **Player Simulation Decoupling**: Split the monolith into `PlayerState`, `PlayerInput`, `PlayerController`, `PlayerMovement`, `PlayerCollision`, and `PlayerSimulation`.
- **Event-Driven Observers**: Separated the singletons into `PlayerLegacyObserverSystem`, satisfying the requirement that the simulation only *emits* states, and does not directly *call* other systems.
- **Dumb Rendering**: Abstracted React visually into `PlayerAvatarView.jsx` entirely driven by `GameState`.

### Phase 4 (Completed)
- **Command & Event Architecture**: Created `CommandBus.js`, `EventBus.js`, `GameCommands.js`, and `GameEvents.js` to strictly separate intents (1:1 commands) from occurrences (1:N events).
- **Reduced Event Spam**: Removed the 60fps `player:state_changed` event push. Renderers and Observers now passively poll the `GameState` during their update cycles, vastly reducing memory overhead and pub-sub spaghetti.

### Phase 5 (Completed)
- **World Data Architecture**: Generated `WORLD_DATA_SCHEMA.md` outlining rigorous constraints for geography.
- **Unified Registries**: Implemented `WorldRegistry`, `RegionRegistry`, `CellRegistry`, `LandmarkRegistry`, and `RoadRegistry` inside `Frontend/src/world/`.
- **Legacy Adaption**: `WorldRegistry.init()` now systematically adapts the massive arrays inside `StaticWorldData.js` and `RegionMetadataRegistry.js`, filtering out duplicates and validating coordinates programmatically without breaking the UI.

### Phase 6 (Completed)
- **Asset Registry Architecture**: Created `AssetRegistry`, `AssetDefinition`, `AssetTypes`, `AssetManifest`, and `AssetLoader` to decouple asset metadata (collision, LOD ranges, bounds) from the React rendering layer. 
- **Legacy Fallback Mechanism**: Programmed `AssetRegistry` to automatically generate legacy wrapper definitions for old JSX components that haven't been manually seeded into the `AssetManifest` yet, allowing gradual data porting without breaking the game.

### Phase 7 (Completed)
- **Streaming 2.0**: Completely decoupled world streaming from multiplayer state. Created a strict, decoupled `StreamingSystem` featuring:
  - **Predictive Velocity**: `StreamingSource` tracks the local player's speed and predicts their future path.
  - **Heuristic Priority**: `StreamingPriority` mathematically prioritizes cells based on proximity, camera angle, and the player's predicted vector.
  - **Time-Budgeted State Machine**: `StreamingBudget` enforces a strict millisecond processing limit per frame. `StreamingStateMachine` processes queue jobs exactly within this budget, managing graceful cancellations for obsolete low-priority assets before they block the GPU.

### Phase 8 (Completed)
- **Rendering & LOD Architecture**: Extracted all visual rendering responsibilities from the gameplay simulation.
  - **Decoupled Visuals**: Created `RenderWorld` and `RenderEntity` to track the visual state of an entity. Destroying a WebGL mesh no longer destroys the underlying simulation `Entity`.
  - **Mathematical LODs**: Created `LODSystem` and `HLODSystem` to swap visual representation fidelities based on camera distance (LOD0 -> LOD1 -> LOD2 -> HLOD -> METADATA_ONLY).
  - **Instancing Factory**: Created `InstanceManager` to securely manage `InstancedMesh` buffers, ensuring repeated props (like barrels and trees) don't trigger thousands of distinct React node evaluations.
  - **Telemetry**: Created `RenderBudget` to track draw calls, triangles, and active geometries without deep-hooking WebGL.

### Next Phases
- Phase 9: Migrate `RadarManager` into `RadarSystem`.
- Phase 10: Migrate Multiplayer Socket.IO into `NetworkSystem`.
- Phase 11: Complete Physics abstraction (parsing `StaticWorldData.js`).
