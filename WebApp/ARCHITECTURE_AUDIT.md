# GAME ARCHITECTURE AUDIT

## 1. Architecture Inventory

### 1.1 Current Modules
- **Frontend / Presentation Layer**: React 18 UI overlays (`RDR2RadarHUD`, `LocationNotifier`).
- **WebGL / Scene Layer**: React Three Fiber (`GameCanvas`, `Environment`, `PlayerAvatar`, modular prefabs).
- **Core Engine Managers (Singletons)**: `CentralizedWorldStreamingManager`, `RadarManager`, `RegionAwarenessManager`, `PredictiveTracker`, `WorldMapManager`.
- **Backend / Networking**: Express + Node.js Socket.IO server (`server.js`, `socketHandler.js`) holding in-memory rooms.
- **Persistence Layer**: Client-side `localStorage` (`rdr_last_player_transform`, `rdr_placed_objects`).

### 1.2 Current Ownership of State
- **Physics / Kinematic State**: Owned by React (`PlayerAvatar` refs and `useFrame` loop).
- **World Streaming State**: Owned by `CentralizedWorldStreamingManager` singleton.
- **Multiplayer State**: Owned by Node.js backend memory (`rooms`), synchronized to frontend `MultiplayerContext`.
- **Editor State**: Owned by `localStorage` and likely `EditorCanvas` React state.

### 1.3 Current Dependency Graph
- **PlayerAvatar** directly depends on `CentralizedWorldStreamingManager`, `PredictiveTracker`, `RadarManager`, and `WorldMapManager` to pass its position.
- **Singletons** depend on each other (e.g., `CentralizedWorldStreamingManager` talks to `AudioNavStreamingBridge`, `AssetCacheManager`, `RoutePredictor`).

### 1.4 Singleton/Global Managers
- `CentralizedWorldStreamingManager`, `RadarManager`, `RegionAwarenessManager`, `WorldMapManager`, `PredictiveTracker`, `AssetCacheManager`, `LODManager`.

### 1.5 React-to-Gameplay Dependencies
- **P0**: Core gameplay logic (movement, speed calculation, complex collision detection against 100+ hardcoded bounds) is executed directly inside the React hook `useFrame` inside `PlayerAvatar.jsx`.

### 1.6 Three.js-to-Gameplay Dependencies
- **P0**: The kinematic system directly modifies `groupRef.current.position` and `meshRef.current.rotation`. Gameplay collisions depend on raw Three.js coordinates in the view layer rather than an abstract physics layer.

### 1.7 Network-to-Render Dependencies
- **P1**: Networked remote player positions are lerped directly inside the `useFrame` of `PlayerAvatar.jsx` (`groupRef.current.position.lerp()`) instead of an interpolator system.

### 1.8 Persistence Dependencies
- **P0**: `localStorage.setItem` is called continuously every 400ms from within the `useFrame` tight render loop in `PlayerAvatar.jsx`.

### 1.9 Circular Dependencies
- **P2**: Player moves -> Updates Streaming Manager -> Streaming Manager loads Cell -> Cell adds meshes -> Modifies rendering environment -> Player collision logic might react to new meshes.

### 1.10 Duplicated Responsibilities
- **P1**: Map coordinates are hardcoded into `PlayerAvatar.jsx` for collision (`STATIC_STRUCTURES` array of 50+ objects), duplicating spatial definitions already found in `StaticWorldData.js` and `RegionMetadataRegistry.js`.

### 1.11 Hidden Global State
- **P2**: Managers are initialized as exported instances (e.g., `export const CentralizedWorldStreamingManager = new CentralizedWorldStreamingManagerSystem();`), carrying internal state across hot-reloads and preventing multiple instances.

### 1.12 Event Flows
- Keyboard events manually handled in `PlayerAvatar.jsx` `useEffect` -> flags in `useRef` -> processed in `useFrame` -> calculates position -> updates Singletons -> triggers network `socket.emit`.

### 1.13 Update Loops
- Dispersed. There is no central Game Loop. `PlayerAvatar.jsx` has a `useFrame`. Streaming evaluation is throttled to 350ms internally but driven by player position updates.

### 1.14 Frame Loops
- `useFrame` in `PlayerAvatar.jsx` is extremely bloated (handles kinematics, collision arrays, socket streaming sync, saving).

### 1.15 Asynchronous Loading Flows
- Handled efficiently in `CentralizedWorldStreamingManager.js` (`processAsyncQueues()`) which budgets 1 load per frame step to prevent hitches.

### 1.16 Asset Loading Flows
- React components (`GameCanvas` / Prefabs) implicitly load textures and meshes on mount. `TextureStreamingManager` and `SharedAssetPool` handle caching.

### 1.17 World Coordinate Ownership
- Unclear. The `PlayerAvatar` enforces coordinate constraints (e.g., `Math.abs(nextPos.x) <= 600`), but `WorldPartitionGrid` defines world bounds. 

### 1.18 Entity Ownership
- React JSX owns the instantiation of all entities.

### 1.19 Editor State Ownership
- `localStorage` handles persistent placements.

### 1.20 Multiplayer State Ownership
- Authoritative on the Backend `rooms` memory object, but blindly accepts client-provided positions without validation.

---

## 2. Problem Analysis & Evidence

### [P0 - Architectural Blocker] Physics and Game Logic inside React View
- **Problem**: `PlayerAvatar.jsx` contains >200 lines of hardcoded collision checks (`checkAllObstacles`, `STATIC_STRUCTURES`) and directly manipulates Three.js refs in a `useFrame`.
- **Evidence**: `d:\RollDiceWall\WebApp\Frontend\src\components\player\PlayerAvatar.jsx` (Lines 84-313).
- **Risk**: Cannot run physics on a server (for authoritative multiplayer), cannot write automated tests for movement, and UI re-renders will block or hitch physics.

### [P0 - Architectural Blocker] Synchronous I/O in Game Loop
- **Problem**: `localStorage.setItem` is called every 400ms inside the `useFrame` callback of `PlayerAvatar.jsx`.
- **Evidence**: `PlayerAvatar.jsx:455-465` (`if (now - lastSaveTime.current > 400) { localStorage.setItem(...) }`).
- **Risk**: `localStorage` is a synchronous blocking API. Calling it in the render loop causes micro-stutters and frame hitches.

### [P1 - High Risk] Hardcoded World Data Duplication
- **Problem**: `PlayerAvatar.jsx` maintains its own `STATIC_STRUCTURES` array and hardcoded bridge coordinates to perform collision checks.
- **Evidence**: `PlayerAvatar.jsx:12-82` and `PlayerAvatar.jsx:136-143`.
- **Risk**: When level designers update `StaticWorldData.js` or use the Edit Mode, the collision logic in `PlayerAvatar` will be entirely unaware, leading to ghost collisions or walking through walls.

### [P1 - High Risk] Lack of Authoritative Server
- **Problem**: The backend blindly accepts `socket.on('move', (position) => {...})` and broadcasts it.
- **Evidence**: `Backend/src/sockets/socketHandler.js:65-71`.
- **Risk**: High potential for client cheating, teleporting, or desyncs. No server-side physics validation.

### [P2 - Medium Risk] Singleton Overuse for Core State
- **Problem**: Singletons are imported and executed directly within React components, creating rigid coupling.
- **Evidence**: `CentralizedWorldStreamingManager.setPlayerPosition(...)` inside `PlayerAvatar.jsx:449`.
- **Risk**: Hard to mock for testing, difficult to reset game state gracefully.

### [P3 - Cleanup] Unvalidated Multiplayer Interpolation
- **Problem**: `groupRef.current.position.lerp()` uses a fixed `0.25` factor without delta time considerations.
- **Evidence**: `PlayerAvatar.jsx:472`.
- **Risk**: Smoothness of remote players depends strictly on the local client's frame rate rather than actual time interpolation.

---

## 3. Proposed Architecture

We must decouple the simulation (Game State, Physics, Network) from the presentation (React, Three.js).

1. **ECS / Core Game Loop Engine**: Introduce a core pure JavaScript game loop that manages Entities and Physics independent of React's `useFrame`.
2. **Physics Abstraction**: Move all collision checking out of `PlayerAvatar.jsx` into a `PhysicsSystem.js`. Read static bounding boxes from a unified `WorldData` registry.
3. **State Management**: Use a state store (e.g., Zustand or a custom Event Emitter) to bridge the Core Game Engine with React UI overlays.
4. **Input Manager**: Abstract keyboard listeners into an `InputManager.js` that the Game Loop polls, removing `useEffect` key bindings from `PlayerAvatar`.
5. **Asynchronous Persistence**: Move `localStorage` writes to an asynchronous worker or debounced background process outside the `useFrame`.
6. **Network Interpolator**: Introduce a `NetworkSystem.js` that queues incoming position packets and interpolates them using `deltaTime`.

---

## 4. Migration Graph

To successfully migrate without breaking the current functional prototype, we must execute the following sequence:

```mermaid
graph TD;
    A[Step 1: Abstract Input System] --> B[Step 2: Extract Physics System];
    B --> C[Step 3: Unify World Data Registry];
    C --> D[Step 4: Decouple Persistence];
    D --> E[Step 5: Central Game Loop Engine];
    E --> F[Step 6: Network Interpolation & Server Auth];
```

**Step 1: Abstract Input System**
- *Files Affected*: `PlayerAvatar.jsx`
- *Action*: Create `InputManager.js`. Remove `useEffect` key listeners from `PlayerAvatar`.

**Step 2: Extract Physics System (P0 Fix)**
- *Files Affected*: `PlayerAvatar.jsx`
- *Action*: Move `checkAllObstacles`, `checkBuildingCollision` to `PhysicsManager.js`.

**Step 3: Unify World Data Registry (P1 Fix)**
- *Files Affected*: `PhysicsManager.js`, `StaticWorldData.js`, `PlayerAvatar.jsx`
- *Action*: Remove `STATIC_STRUCTURES` from `PlayerAvatar`. Parse `StaticWorldData` into bounding boxes during startup for the Physics system.

**Step 4: Decouple Persistence (P0 Fix)**
- *Files Affected*: `PlayerAvatar.jsx`
- *Action*: Remove `localStorage.setItem` from `useFrame`. Move to a `SaveManager.js` using `requestIdleCallback` or a debounced background save.

**Step 5: Central Game Loop Engine**
- *Files Affected*: `App.jsx`, `PlayerAvatar.jsx`, Singletons.
- *Action*: Create `GameEngine.js` with `update(deltaTime)`. Move kinematics and Singleton updates (`CentralizedWorldStreamingManager.setPlayerPosition`) here. React `useFrame` merely interpolates visuals to the Engine state.

**Step 6: Network Interpolation & Server Auth (P1 Fix)**
- *Files Affected*: `MultiplayerContext.jsx`, `PlayerAvatar.jsx`, `Backend/socketHandler.js`
- *Action*: Implement jitter buffers for remote players. Add basic server-side bounds checking.
