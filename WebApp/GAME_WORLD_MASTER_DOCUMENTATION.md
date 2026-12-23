# GAME WORLD MASTER DOCUMENTATION FOR JERRY

> **Authoritative Technical & Gameplay Master Audit**  
> **Project**: Open-World Social Sandbox & Exploration Game  
> **Target Reader**: Jerry (AI Engine & Core System Developer)  
> **Generated Timestamp**: 2026-08-16  
> **Workspace Root**: `d:\RollDiceWall\WebApp`  
> **Frontend**: `d:\RollDiceWall\WebApp\Frontend`  
> **Backend**: `d:\RollDiceWall\WebApp\Backend`  

---

# 1. GAME OVERVIEW

### One-Paragraph Game Description
This project is an open-world multi-region social exploration and sandbox game built using Vite, React 18, Three.js, React Three Fiber (R3F), and a Node.js Socket.IO real-time multiplayer backend. Set in an expansive continuous world, players seamlessly explore western frontier towns (Valentine, Rhodes, Cumberland Falls), vibrant southern cities (Saint Denis), Japanese suburban neighborhoods (Nerima) and island sanctuaries (Ghost of Tsushima), alongside tactical outposts (Free Fire Battleground). The game features real-time 3D avatar navigation, horse mounting, dynamic region detection, lightweight vector-backed RDR2 circular radar HUD visualization, real-time multiplayer position synchronization, an interactive real-time map editor (Edit Mode), and a 2D spatial partition world streaming pipeline designed to prevent memory bloat and frame hitching.

### One-Sentence Game Vision
To deliver a seamless, high-performance open-world sandbox experience that combines rich western frontier and modern Japanese exploration with real-time multiplayer interaction, player-driven map editing, and intelligent data-driven streaming.

* **Game Concept**: Seamless multi-biome open-world sandbox combining historical western frontier regions, modern Japanese suburban districts, feudal Asian sanctuaries, and tactical outposts into one continuous environment.
* **Genre**: Open-World Social Sandbox / Exploration / Real-Time Map Editor.
* **Core Gameplay Idea**: Explore interconnected biomes on foot or horseback, interact with shops/landmarks, meet other players live via WebSocket networking, and modify the world using an in-game Edit Mode.
* **World Concept**: A seamless spatial coordinate space centered around an isolated Valentine hero settlement (X: -500, Z: 350) surrounded by countryside, connected by bridges and highways to Rhodes, Saint Denis, Nerima, Tsushima, and Free Fire outposts.
* **Main Player Experience**: High-framerate 60+ FPS navigation, context-aware RDR2 circular radar HUD, dynamic region banners, building doorway entry, and real-time multiplayer co-op exploration.
* **Multiplayer Concept**: Authoritative Node.js Socket.IO server handling rooms/lobbies, player joins/leaves, position broadcasting, and multi-source streaming cell unions.
* **Map/Editor Concept**: Dual-mode operational paradigm switching between live 3D gameplay and a real-time object placement/editing system (`EditorCanvas.jsx`) with LocalStorage persistence.
* **What Makes This Game Different**: Intelligent separation of 2D vector radar metadata from high-detail 3D mesh streaming, hysteresis-backed spatial partition grid loading, and integrated real-time map editing within a web-based R3F engine.
* **Current Development Stage**: Approximately **25–30% Implemented**. Core streaming infrastructure, radar HUD, region awareness, ground surface physics, player movement/horse mounting, basic multiplayer sockets, and object editor are fully functional; deep quest logic, advanced NPC AI routines, and full world asset coverage are under active development.

---

# 2. CURRENT PROJECT STATUS

| Area | Status | Completion % | Evidence / Location |
| :--- | :--- | :---: | :--- |
| **Core Game Engine & R3F Scene** | `CURRENT IMPLEMENTATION` | 85% | [GameCanvas.jsx](file:///d:/RollDiceWall/WebApp/Frontend/src/components/game/GameCanvas.jsx), [App.jsx](file:///d:/RollDiceWall/WebApp/Frontend/src/App.jsx) |
| **Player Controller & Kinematics** | `CURRENT IMPLEMENTATION` | 80% | [PlayerAvatar.jsx](file:///d:/RollDiceWall/WebApp/Frontend/src/components/player/PlayerAvatar.jsx), [WSHorseMount.jsx](file:///d:/RollDiceWall/WebApp/Frontend/src/components/world/WSHorseMount.jsx) |
| **Map & Region Architecture** | `PARTIALLY IMPLEMENTED` | 30% | [StaticWorldData.js](file:///d:/RollDiceWall/WebApp/Frontend/src/core/map/StaticWorldData.js), [RegionMetadataRegistry.js](file:///d:/RollDiceWall/WebApp/Frontend/src/core/radar/RegionMetadataRegistry.js) |
| **RDR2 Circular Radar HUD** | `CURRENT IMPLEMENTATION` | 95% | [RDR2RadarHUD.jsx](file:///d:/RollDiceWall/WebApp/Frontend/src/components/hud/RDR2RadarHUD.jsx), [RadarManager.js](file:///d:/RollDiceWall/WebApp/Frontend/src/core/radar/RadarManager.js) |
| **Multiplayer Socket Server** | `PARTIALLY IMPLEMENTED` | 50% | [server.js](file:///d:/RollDiceWall/WebApp/Backend/server.js), [MultiplayerContext.jsx](file:///d:/RollDiceWall/WebApp/Frontend/src/components/multiplayer/MultiplayerContext.jsx) |
| **World Partition Streaming** | `CURRENT IMPLEMENTATION` | 85% | [CentralizedWorldStreamingManager.js](file:///d:/RollDiceWall/WebApp/Frontend/src/core/streaming/CentralizedWorldStreamingManager.js) |
| **Edit Mode / Map Editor** | `PARTIALLY IMPLEMENTED` | 60% | [EditorCanvas.jsx](file:///d:/RollDiceWall/WebApp/Frontend/src/scene/EditorCanvas.jsx), [AssetPanel.jsx](file:///d:/RollDiceWall/WebApp/Frontend/src/editor/AssetPanel.jsx) |
| **Events & Missions** | `PLANNED / NOT IMPLEMENTED` | 15% | Basic event plaza marker in [StaticWorldData.js](file:///d:/RollDiceWall/WebApp/Frontend/src/core/map/StaticWorldData.js#L27) |
| **UI & Telemetry Overlays** | `CURRENT IMPLEMENTATION` | 90% | [FullWorldMapModal.jsx](file:///d:/RollDiceWall/WebApp/Frontend/src/components/ui/FullWorldMapModal.jsx), [LocationNotifier.jsx](file:///d:/RollDiceWall/WebApp/Frontend/src/components/ui/LocationNotifier.jsx) |
| **Save / Persistence System** | `PARTIALLY IMPLEMENTED` | 40% | LocalStorage persistence in [PlayerAvatar.jsx](file:///d:/RollDiceWall/WebApp/Frontend/src/components/player/PlayerAvatar.jsx#L449) and [GameCanvas.jsx](file:///d:/RollDiceWall/WebApp/Frontend/src/components/game/GameCanvas.jsx#L200) |
| **Optimization & HLOD** | `CURRENT IMPLEMENTATION` | 80% | [GroundSurfaceSystem.js](file:///d:/RollDiceWall/WebApp/Frontend/src/core/ground/GroundSurfaceSystem.js), [LODManager.js](file:///d:/RollDiceWall/WebApp/Frontend/src/core/lod/LODManager.js) |

---

# 3. COMPLETE PROJECT STRUCTURE

```text
d:\RollDiceWall\WebApp\
├── Backend\
│   ├── node_modules\
│   ├── package.json
│   ├── package-lock.json
│   ├── server.js                          # Express + Socket.IO Server Entry Point
│   └── src\
│       └── sockets\
│           └── socketHandler.js           # Room management, join/leave, position broadcast
└── Frontend\
    ├── index.html                         # Entry HTML Document
    ├── package.json                       # Dependencies (React 18, Three, R3F, Socket.IO Client)
    ├── vite.config.js                     # Vite Build Config
    └── src\
        ├── App.jsx                        # Master Application Container
        ├── main.jsx                       # React DOM Root Hydration
        ├── index.css                      # Global Styles & Typography
        ├── assets\                        # Static Graphics & Audio Assets
        ├── components\
        │   ├── bridges\                   # Regional Bridge Models (Rhodes-SD, Nerima, Tsushima)
        │   ├── game\
        │   │   └── GameCanvas.jsx         # Core R3F 3D Canvas, Lights, Sky, World Assets
        │   ├── hud\
        │   │   └── RDR2RadarHUD.jsx       # Top-Left Master RDR2 Circular Canvas Radar HUD
        │   ├── multiplayer\
        │   │   └── MultiplayerContext.jsx # Socket.IO Client State Provider
        │   ├── player\
        │   │   └── PlayerAvatar.jsx       # 3D Avatar Controller, Movement, Collision, Camera
        │   ├── streaming\
        │   │   ├── StreamingDebugOverlay.jsx   # F3 Detailed Telemetry Panel
        │   │   └── WorldStreamingContainer.jsx # Dynamic Spatial Cell Loader
        │   ├── ui\
        │   │   ├── FullWorldMapModal.jsx       # M-Key Fullscreen World Map Viewport
        │   │   ├── HUD.jsx                     # Health / Stamina Action Bars
        │   │   └── LocationNotifier.jsx        # RDR2 Region Entry Banner Notification
        │   └── world\
        │       ├── Buildings.jsx               # Modular Town Buildings
        │       ├── Environment.jsx             # Sun, Sky, Fog, Ambient Lighting
        │       ├── FreeFireAssets.jsx          # Tactical Watchtowers, Hangars, Factories
        │       ├── GlobalMasterAssets.jsx      # Multi-Biome Asset Aggregator
        │       ├── JapaneseAssets.jsx          # Nerima Suburban Houses, Schools, Conbini
        │       ├── Props.jsx                   # Fences, Barrels, Benches, Streetlights
        │       ├── RDR2WaterSystem.jsx         # Shader Water Surfaces & Lakes
        │       ├── RhodesAssets.jsx            # Red Clay Countryside & Scarlett Barns
        │       ├── RoadAssets.jsx              # Extruded Road & Dirt Path Meshes
        │       ├── Rocks.jsx                   # Boulders & Sandstone Ridges
        │       ├── SaintDenisBuildings.jsx     # Urban City Mansions & Cathedrals
        │       ├── SaintDenisCity.jsx          # Saint Denis City Grid
        │       ├── SaintDenisProps.jsx         # Gas Lamps, Cobblestones, Trams
        │       ├── TerrainUtils.js             # Mathematical Multi-Biome Heightmap
        │       ├── TsushimaAssets.jsx          # Shrines, Torii Gates, Pagodas
        │       ├── TsushimaExplorationSpots.jsx# Haiku Viewpoints & Bamboo Strikes
        │       ├── TsushimaGrassland.jsx       # Instanced Grass Blade Field
        │       ├── TsushimaLife.jsx            # Wildlife, Foxes & Birds
        │       ├── TsushimaProps.jsx           # Lanterns & Stone Altars
        │       ├── TsushimaRegion.jsx          # Omi Village & Sakai Estate
        │       ├── TsushimaWindSystem.js       # Atmospheric Leaf & Wind Shader Vectors
        │       ├── ValentineHeroRegion.jsx     # High-Detail Valentine Frontier Town
        │       ├── Vegetation.jsx              # Trees, Shrubs, Pines, Cherry Blossoms
        │       ├── VillageTerrain.jsx          # Cozy Village Ground & Hills
        │       ├── WSHorseMount.jsx            # Horse Mount Entity & R3F Animation
        │       └── WesternAssets.jsx           # Saloons, Sheriffs, Banks, Water Towers
        ├── core\
        │   ├── ground\                     # Ground Surface & Audio Surface Material System
        │   ├── lod\                        # Hierarchical Level of Detail (HLOD) Factory
        │   ├── map\                        # Static Landmarks, Road Networks, Map Manager
        │   ├── radar\                      # Radar Manager, Blip Systems, Auto-Zoom
        │   └── streaming\                  # Master Centralized World Partition Streaming
        ├── editor\                         # Edit Mode UI Layout & Asset Selection Palette
        ├── scene\                          # Edit Mode Interactive Canvas Container
        └── utils\                          # System Constants
```

### Architecture Overview
The application uses a **decoupled, modular micro-architecture**:
1. **Presentation Layer**: React 18 UI components (`App.jsx`, `RDR2RadarHUD.jsx`, `FullWorldMapModal.jsx`) render 2D overlays via CSS/Canvas 2D without blocking the 3D WebGL thread.
2. **WebGL Scene Layer**: React Three Fiber (`GameCanvas.jsx`) manages camera controls, directional lighting, fog, and spatial partition rendering.
3. **Core Engine Managers**: Decoupled JavaScript singletons (`RadarManager.js`, `CentralizedWorldStreamingManager.js`, `RegionAwarenessManager.js`, `WorldMapManager.js`) execute high-performance math outside React state loops.
4. **Networking Layer**: Socket.IO client (`MultiplayerContext.jsx`) syncs position updates with `Backend/server.js` using lightweight JSON payloads throttled to 350ms tick intervals.

---

# 4. COMPLETE MAP / WORLD OVERVIEW

### Hierarchy of Implemented World Regions

```text
WORLD SPATIAL COORDINATE SPACE
│
├── Western Region (New Hanover / Lemoyne)
│   ├── Valentine Hero Region (X: -500, Z: 350) ── CURRENT IMPLEMENTATION
│   ├── Cumberland Wilderness & Falls (X: -120, Z: -150) ── CURRENT IMPLEMENTATION
│   ├── Rhodes Town & Scarlett Meadows (X: -110, Z: -60) ── CURRENT IMPLEMENTATION
│   └── Saint Denis City & Docks (X: 50, Z: 350) ── PARTIALLY IMPLEMENTED
│
├── Japanese Suburban & Feudal Region
│   ├── Nerima Suburban District (X: 100, Z: 95) ── CURRENT IMPLEMENTATION
│   └── Ghost of Tsushima Sanctuary (X: 350, Z: 80) ── CURRENT IMPLEMENTATION
│
├── Outpost & Village Region
│   ├── Free Fire Battleground Outpost (X: 60, Z: -70) ── CURRENT IMPLEMENTATION
│   ├── Cozy Village 1 (X: 0, Z: -7) ── CURRENT IMPLEMENTATION
│   └── Cozy Village 2 (X: -33, Z: -33) ── CURRENT IMPLEMENTATION
│
└── Planned Regions (PLANNED / NOT IMPLEMENTED)
    ├── Modern City Center (High-Rise Skyscraper District)
    ├── Shopping Town Commercial Arcade
    └── Coal Mining Mountain Outpost
```

* **Map Boundaries**: Defined world spatial bounds span $(X: -2000 \dots +2000, Z: -2000 \dots +2000)$.
* **Terrain Biomes**:
  - `TOWN`: Valentine, Rhodes, Saint Denis (Flat ground, red dirt, cobblestones).
  - `MOUNTAIN`: Cumberland Wilderness, Tsushima Heights (Hills, cliffs, switchbacks).
  - `SUBURBS`: Nerima District (Asphalt streets, residential lots).
  - `SWAMP`: Bayou Nwa outskirts near Saint Denis.
  - `OUTPOST`: Free Fire Peak (Industrial concrete pads, watchtowers).

---

# 5. LOCATION-BY-LOCATION DOCUMENTATION

## 1. Valentine Hero Region
* **Status**: `CURRENT IMPLEMENTATION` (High-Detail Hero Settlement)
* **Type**: Western Frontier Town
* **Position**: $X: -480.0, Z: 340.0$ (Bounds: $X: -800 \dots -200, Z: 100 \dots 600$)
* **Approximate Size**: $600\text{m} \times 500\text{m}$
* **Connected Locations**: Connected via Dakota Creek Bridge to Cumberland Wilderness; connected via South Trail to New Hanover Countryside.
* **Terrain**: Flat central main street with elevated rocky ridges to the north and sloping pastures to the south. Ground surface: `MUD`, `DIRT`, `WOOD_PLANK`.
* **Roads**: Wide unpaved dirt main street, livestock alley, saw mill timber path.
* **Buildings**: Smithfield Saloon, Valentine Hotel, General Store, Sheriff Office, Gunsmith, Bank of Valentine, Doctor Office, Law Office, Keane's Saloon, Church, Train Station, Livery Stable, Vaudeville Theater Tent, Butcher Market.
* **Props**: Water tower, windmill, gallows, cattle pens, hitching posts, wooden fences, lanterns.
* **Gameplay Purpose**: Central hub for trading, bank exploration, saloon interactions, horse mounting, and event gatherings.
* **Edit Mode Support**: Fully editable prop placement.
* **Evidence**: [ValentineHeroRegion.jsx](file:///d:/RollDiceWall/WebApp/Frontend/src/components/world/ValentineHeroRegion.jsx), [StaticWorldData.js:L8-L43](file:///d:/RollDiceWall/WebApp/Frontend/src/core/map/StaticWorldData.js#L8-L43)

## 2. Cumberland Wilderness & Falls
* **Status**: `CURRENT IMPLEMENTATION`
* **Type**: Mountain Wilderness & River Rapids
* **Position**: $X: -120.0, Z: -150.0$ (Bounds: $X: -300 \dots 0, Z: -300 \dots -105$)
* **Approximate Size**: $300\text{m} \times 200\text{m}$
* **Connected Locations**: Connected to Valentine via Dakota Creek Log Bridge.
* **Terrain**: Steep pine-covered mountain cliffs, rocky riverbed, roaring waterfall basin.
* **Roads**: Narrow dirt switchback trails and log river crossing.
* **Buildings**: Hidden woodcutter cabin.
* **Props**: Fallen pine logs, sandstone boulders, river rapids shader plane, log bridge.
* **Evidence**: [CumberlandFallsLogBridge.jsx](file:///d:/RollDiceWall/WebApp/Frontend/src/components/bridges/CumberlandFallsLogBridge.jsx), [StaticWorldData.js:L44-L48](file:///d:/RollDiceWall/WebApp/Frontend/src/core/map/StaticWorldData.js#L44-L48)

## 3. Rhodes Town & Scarlett Meadows
* **Status**: `CURRENT IMPLEMENTATION`
* **Type**: Southern Plantation Town
* **Position**: $X: -110.0, Z: -60.0$ (Bounds: $X: -300 \dots 80, Z: -100 \dots 50$)
* **Approximate Size**: $380\text{m} \times 150\text{m}$
* **Connected Locations**: Connected to Saint Denis via Rhodes-to-Saint-Denis Expressway Bridge.
* **Terrain**: Rolling hills with characteristic deep-red clay dirt (`RED_DIRT` surface type).
* **Roads**: Red clay thoroughfare, Scarlett barn lanes.
* **Buildings**: Rhodes Parlour House Saloon, Bank of Rhodes, General Store, Gunsmith, Sheriff Office, Church, Train Station, Scarlett Red Barn.
* **Props**: Fences, cotton crates, red dirt mounds.
* **Evidence**: [RhodesAssets.jsx](file:///d:/RollDiceWall/WebApp/Frontend/src/components/world/RhodesAssets.jsx), [RhodesToSaintDenisBridge.jsx](file:///d:/RollDiceWall/WebApp/Frontend/src/components/bridges/RhodesToSaintDenisBridge.jsx)

## 4. Saint Denis City & Docks
* **Status**: `PARTIALLY IMPLEMENTED`
* **Type**: Southern Urban Industrial City & Port
* **Position**: $X: 50.0, Z: 350.0$ (Bounds: $X: -100 \dots 370, Z: 200 \dots 670$)
* **Approximate Size**: $470\text{m} \times 470\text{m}$
* **Connected Locations**: Connected to Rhodes via Highway 2.
* **Terrain**: Flat cobblestone streets (`COBBLESTONE` surface type) and iron tram tracks.
* **Roads**: Grid avenues, alleyways, dock frontage road.
* **Buildings**: Town Hall, Cathedral, Covered Market, Mansion District residences, Industrial Factory, Harbor Docks.
* **Props**: Iron gas lamps, city tram car, dock crates, stone plazas.
* **Evidence**: [SaintDenisCity.jsx](file:///d:/RollDiceWall/WebApp/Frontend/src/components/world/SaintDenisCity.jsx), [SaintDenisBuildings.jsx](file:///d:/RollDiceWall/WebApp/Frontend/src/components/world/SaintDenisBuildings.jsx)

## 5. Nerima Japanese Suburban District
* **Status**: `CURRENT IMPLEMENTATION`
* **Type**: Modern Japanese Residential Suburb
* **Position**: $X: 100.0, Z: 95.0$ (Bounds: $X: -100 \dots 300, Z: -105 \dots 295$)
* **Approximate Size**: $400\text{m} \times 400\text{m}$
* **Connected Locations**: Connected to Tsushima Sanctuary via Nerima-to-Tsushima Bridge.
* **Terrain**: Flat asphalt streets (`ASPHALT` surface type) with concrete sidewalks and canal embankments.
* **Roads**: Narrow two-lane asphalt streets, residential alleys, canal bridges.
* **Buildings**: High School Gymnasium, Conbini convenience store, Ramen shop, Bakery, Nobi family residence, traditional wood houses, narrow urban houses.
* **Props**: Red mailboxes, convex road mirrors, utility poles, playground swings, slides, cherry blossom (sakura) trees.
* **Evidence**: [JapaneseAssets.jsx](file:///d:/RollDiceWall/WebApp/Frontend/src/components/world/JapaneseAssets.jsx), [NerimaCanalBridge.jsx](file:///d:/RollDiceWall/WebApp/Frontend/src/components/bridges/NerimaCanalBridge.jsx)

## 6. Ghost of Tsushima Sanctuary
* **Status**: `CURRENT IMPLEMENTATION`
* **Type**: Feudal Japanese Island & Sanctuary
* **Position**: $X: 350.0, Z: 80.0$ (Bounds: $X: 50 \dots 650, Z: -220 \dots 380$)
* **Approximate Size**: $600\text{m} \times 600\text{m}$
* **Connected Locations**: Connected to Nerima Suburbs via Tsushima River Bridge.
* **Terrain**: Instanced golden pampas grass fields, bamboo groves, coastal cliffs, hot springs.
* **Roads**: Winding dirt trails, bamboo forest paths.
* **Buildings**: Omi Village houses, Sakai Estate manor, Training Dojo, Pagoda Temple, Bandit Outpost.
* **Props**: Torii gates, stone Inari shrines, fox dens, bamboo strikes, haiku mat viewpoints, stone lanterns.
* **Evidence**: [TsushimaRegion.jsx](file:///d:/RollDiceWall/WebApp/Frontend/src/components/world/TsushimaRegion.jsx), [TsushimaAssets.jsx](file:///d:/RollDiceWall/WebApp/Frontend/src/components/world/TsushimaAssets.jsx)

## 7. Free Fire Battleground Outpost
* **Status**: `CURRENT IMPLEMENTATION`
* **Type**: Military & Industrial Outpost
* **Position**: $X: 60.0, Z: -70.0$ (Bounds: $X: -50 \dots 50, Z: -50 \dots 50$)
* **Approximate Size**: $100\text{m} \times 100\text{m}$
* **Connected Locations**: Adjacent to central village roads.
* **Terrain**: Concrete industrial pads and gravel perimeter.
* **Buildings**: Peak Watchtower, Outpost Hangar, Factory Depot, Command Bunker, Clocktower Spire.
* **Props**: Military crates, sandbags, radio towers.
* **Evidence**: [FreeFireAssets.jsx](file:///d:/RollDiceWall/WebApp/Frontend/src/components/world/FreeFireAssets.jsx)

---

# 6. SPECIAL LOCATIONS

1. **Valentine Hero Region**: Designed as the flagship, high-detail hero location. Features 25+ distinct buildings, full interior hollow collision models with passable doorways, live event plaza, cattle auction pens, and active horse spawns.
2. **Cumberland Falls**: Features dynamic R3F water shader planes, foam particles, pine forests, and a log bridge designed for wilderness traversal and river rapids exploration.
3. **Rhodes Town**: Highlighting southern plantation architecture with signature red clay dirt terrain (`#8b0000` tinting) and historical railway infrastructure.
4. **Saint Denis City**: Represents the largest urban area with multi-story cathedrals, dock yards, tram tracks, and cobblestone streets.
5. **Nerima Japanese District**: Provides modern Asian suburban aesthetics including a high school gym, conbini, ramen shop, utility poles, and red mailboxes.
6. **Ghost of Tsushima Sanctuary**: An immersive feudal Asian sanctuary with animated wind particle systems (`TsushimaWindSystem.js`), instanced grass fields (`TsushimaGrassland.jsx`), haiku mats, and Inari shrines.

---

# 7. VALENTINE — DETAILED DOCUMENTATION

* **Terrain & Ground**: Flat central road bed at elevation $Y: 0.16$, surrounded by grassy knolls ($Y: 0.35 \dots 1.2$). Ground surface: `MUD` on main street, `WOOD_PLANK` inside saloons/hotels, `DIRT` in livestock pens.
* **Road Network**: Main street extends along $Z: 340 \dots 360$ between $X: -550$ and $X: -440$.
* **Buildings Implemented**:
  - *Smithfield Saloon* ($X: -515, Z: 359$): Playable interior, wooden bar, swinging doors.
  - *Valentine Hotel* ($X: -538, Z: 359$): Multi-room lodgings.
  - *General Store* ($X: -490, Z: 359.8$): Counter and shelf props.
  - *Sheriff Office* ($X: -470, Z: 359.2$): Jail cell mesh.
  - *Gunsmith* ($X: -452, Z: 359.5$): Weapon rack display.
  - *Bank of Valentine* ($X: -525, Z: 341$): Vault door and teller counter.
  - *Doctor Office* ($X: -498, Z: 341$): Medical desk.
  - *Keane's Saloon* ($X: -455, Z: 341.2$): Secondary tavern.
  - *Valentine Church* ($X: -405, Z: 350$): Steeple, pews, churchyard fence.
  - *Train Station* ($X: -420, Z: 282$): Platform and ticket booth.
  - *Livery Stable* ($X: -475, Z: 300$): Horse stalls and hay bales.
* **Props**: Gallows, water tower, windmill, 4 cattle pens, vaudeville theater tent, butcher market stall.
* **NPCs & Animals**: Interactive horse mount entity (`WSHorseMount.jsx`) at $X: -480, Z: 338$.
* **Evidence**: [ValentineHeroRegion.jsx](file:///d:/RollDiceWall/WebApp/Frontend/src/components/world/ValentineHeroRegion.jsx)

---

# 8. MODERN CITY

* **Status**: `PLANNED / NOT IMPLEMENTED` (High-Rise Skyscraper District)
* **Current State**: Initial modern elements are represented in the Nerima Japanese Suburban District ([JapaneseAssets.jsx](file:///d:/RollDiceWall/WebApp/Frontend/src/components/world/JapaneseAssets.jsx)) and Saint Denis City grid ([SaintDenisCity.jsx](file:///d:/RollDiceWall/WebApp/Frontend/src/components/world/SaintDenisCity.jsx)). High-rise skyscrapers and multi-lane vehicular expressways remain planned for future map expansion iterations.

---

# 9. SHOPPING TOWN

* **Status**: `PARTIALLY IMPLEMENTED`
* **Current State**: Commercial shopping streets exist within Nerima Suburbs (Conbini, Ramen Shop, Bakery in [JapaneseAssets.jsx](file:///d:/RollDiceWall/WebApp/Frontend/src/components/world/JapaneseAssets.jsx)) and Saint Denis Covered Market ([SaintDenisBuildings.jsx](file:///d:/RollDiceWall/WebApp/Frontend/src/components/world/SaintDenisBuildings.jsx)). A dedicated indoor shopping arcade remains planned.

---

# 10. JAPANESE RESIDENTIAL DISTRICT

* **Status**: `CURRENT IMPLEMENTATION` (Nerima Suburbs + Tsushima Sanctuary)
* **Implemented Assets**:
  - High School Gym, Conbini, Ramen Shop, Bakery.
  - Nobi Residence, Corner House, Narrow House, Traditional Wood House.
  - Neighborhood Park with Swings, Playground Slide.
  - Utility poles, red mailboxes, road convex mirrors, sakura cherry trees.
  - Canal embankments and bridges ([NerimaCanalBridge.jsx](file:///d:/RollDiceWall/WebApp/Frontend/src/components/bridges/NerimaCanalBridge.jsx)).
* **Planned Assets**: Expansion to 8 interconnected streets and 15–20 house variants (`PLANNED / NOT IMPLEMENTED`).

---

# 11. COMPLETE ASSET INVENTORY

### Environment Assets
- Terrain heightmap system: [TerrainUtils.js](file:///d:/RollDiceWall/WebApp/Frontend/src/components/world/TerrainUtils.js)
- R3F Shader Water: [RDR2WaterSystem.jsx](file:///d:/RollDiceWall/WebApp/Frontend/src/components/world/RDR2WaterSystem.jsx)
- Instanced Grass: [TsushimaGrassland.jsx](file:///d:/RollDiceWall/WebApp/Frontend/src/components/world/TsushimaGrassland.jsx)
- Pine & Oak Trees, Shrubs: [Vegetation.jsx](file:///d:/RollDiceWall/WebApp/Frontend/src/components/world/Vegetation.jsx)
- Boulders & Ridges: [Rocks.jsx](file:///d:/RollDiceWall/WebApp/Frontend/src/components/world/Rocks.jsx)

### Building Assets
- Western Frontier Buildings: [WesternAssets.jsx](file:///d:/RollDiceWall/WebApp/Frontend/src/components/world/WesternAssets.jsx)
- Rhodes Buildings: [RhodesAssets.jsx](file:///d:/RollDiceWall/WebApp/Frontend/src/components/world/RhodesAssets.jsx)
- Saint Denis Buildings: [SaintDenisBuildings.jsx](file:///d:/RollDiceWall/WebApp/Frontend/src/components/world/SaintDenisBuildings.jsx)
- Japanese Buildings: [JapaneseAssets.jsx](file:///d:/RollDiceWall/WebApp/Frontend/src/components/world/JapaneseAssets.jsx)
- Tsushima Structures: [TsushimaAssets.jsx](file:///d:/RollDiceWall/WebApp/Frontend/src/components/world/TsushimaAssets.jsx)
- Free Fire Outpost Assets: [FreeFireAssets.jsx](file:///d:/RollDiceWall/WebApp/Frontend/src/components/world/FreeFireAssets.jsx)

### Road & Bridge Assets
- Extruded Roads: [RoadAssets.jsx](file:///d:/RollDiceWall/WebApp/Frontend/src/components/world/RoadAssets.jsx)
- Bridges: [index.js](file:///d:/RollDiceWall/WebApp/Frontend/src/components/bridges/index.js) (Rhodes-SD, Nerima, Tsushima, Cumberland, Village)

### Props & Interactive Objects
- Props Catalog: [Props.jsx](file:///d:/RollDiceWall/WebApp/Frontend/src/components/world/Props.jsx)
- Horse Mount: [WSHorseMount.jsx](file:///d:/RollDiceWall/WebApp/Frontend/src/components/world/WSHorseMount.jsx)

---

# 12. PREFAB / MODULAR ASSET SYSTEM

The project employs a **Component-Based Modular Asset Paradigm**:
- Pre-built reusable 3D components (`ws_hotel`, `ws_saloon`, `jp_house`, `rhodes_store`) are defined as functional React Three Fiber components.
- In Edit Mode (`EditorCanvas.jsx`), the `AssetPanel.jsx` palette exposes these modular prefabs for real-time placement, rotation, scaling, and LocalStorage persistence.

---

# 13. PLAYER SYSTEM

* **Avatar Controller**: [PlayerAvatar.jsx](file:///d:/RollDiceWall/WebApp/Frontend/src/components/player/PlayerAvatar.jsx)
* **Kinematics & Speeds**:
  - On Foot Walking: $6.0\text{ m/s}$
  - On Foot Sprinting: $8.5\text{ m/s}$
  - Mounted Horse Trotting: $7.5\text{ m/s}$
  - Mounted Horse Galloping: $12.0\text{ m/s}$
* **Collision Detection**: Hollow building doorway gap checking (`checkHollowBuildingCollision` in `PlayerAvatar.jsx:L92`) allows smooth indoor traversal without clipping.
* **Horse Mounting**: Press `'E'` key near horse mount ([WSHorseMount.jsx](file:///d:/RollDiceWall/WebApp/Frontend/src/components/world/WSHorseMount.jsx)) to toggle mounting/dismounting.
* **Camera System**: Follow camera calculating camera forward/right vectors projected onto the flat XZ ground plane.

---

# 14. GAMEPLAY LOOP

### Current Gameplay Flow

```text
Launch App (index.html)
    ↓
Initialize React 18 & MultiplayerProvider
    ↓
Render GameCanvas (R3F WebGL Scene) & Top-Left RDR2 Radar HUD
    ↓
Spawn Player Avatar at Last Saved Coordinates (or default -480, 0, 340)
    ↓
Explore Biomes (Foot / Horseback Navigation)
    ↓
Real-Time Region Awareness & Dynamic Region Banners (LocationNotifier)
    ↓
Socket.IO Broadcast Player Position to Room
    ↓
Open Full World Map (M-Key) / Toggle Orientation (O-Key) / F3 Telemetry Overlay
    ↓
Open Edit Mode (Toggle Edit Canvas) & Place / Save Custom Objects
```

### Planned Gameplay Flow

```text
Launch App → Login / Auth → Lobby Selection → Character Customization
    ↓
Spawn in Selected Region → Quest / Mission Assignment → Co-Op Exploration
    ↓
Dynamic World Events → Combat / Economy Interactions → Save Progress to MongoDB
```

---

# 15. MULTIPLAYER SYSTEM

* **Backend Technology**: Node.js + Express + Socket.IO Server ([server.js](file:///d:/RollDiceWall/WebApp/Backend/server.js)).
* **Socket Event Handler**: [socketHandler.js](file:///d:/RollDiceWall/WebApp/Backend/src/sockets/socketHandler.js).
* **Supported Events**:
  - `joinRoom`: Assigns socket to lobby room, computes initial position, broadcasts `playerJoined`.
  - `move`: Broadcasts updated 3D position vector (`[x, y, z]`) to room members via `playersUpdate`.
  - `disconnect`: Broadcasts `playerLeft` and cleans up player entry.
* **Frontend Provider**: [MultiplayerContext.jsx](file:///d:/RollDiceWall/WebApp/Frontend/src/components/multiplayer/MultiplayerContext.jsx).
* **Current State**: Position and avatar color synchronization functional (`CURRENT IMPLEMENTATION`). Quest/inventory sync (`PLANNED / NOT IMPLEMENTED`).

---

# 16. MULTIPLAYER WORLD STREAMING

* **Multi-Source Master Manager**: [CentralizedWorldStreamingManager.js](file:///d:/RollDiceWall/WebApp/Frontend/src/core/streaming/CentralizedWorldStreamingManager.js).
* **Multiplayer Streaming Bridge**: [MultiplayerStreamingBridge.js](file:///d:/RollDiceWall/WebApp/Frontend/src/core/streaming/MultiplayerStreamingBridge.js).
* **Architecture**:
  - Each connected player registers as a `StreamingSource` with position and loading radius ($150\text{m}$).
  - `CentralizedWorldStreamingManager` computes the mathematical **UNION** of required spatial cells across all connected sources.
  - Shared cells are loaded **ONCE** into memory with reference counting.
  - Remote players moving away reduce cell reference counts; cells unload only when reference count drops to zero after a grace period.

---

# 17. WORLD STREAMING / CHUNK SYSTEM

* **Spatial Grid**: [WorldPartitionGrid.js](file:///d:/RollDiceWall/WebApp/Frontend/src/core/streaming/WorldPartitionGrid.js) divides the world into 2D spatial cells ($100\text{m} \times 100\text{m}$).
* **8-Stage Cell State Machine**:
  `UNLOADED` $\rightarrow$ `PRELOADING` $\rightarrow$ `LOADING` $\rightarrow$ `LOADED` $\rightarrow$ `ACTIVE` $\rightarrow$ `DEACTIVATING` $\rightarrow$ `UNLOADING` $\rightarrow$ `UNLOADED`.
* **Throttled Update Cycle**: 350ms tick interval or $15\text{m}$ movement hysteresis threshold (`MIN_EVAL_DIST_SQ = 225`).
* **Frame Budget**: Strictly 1 async item processed per frame step (`processAsyncQueues()`) to eliminate frame spikes.
* **LRU Cache Eviction**: Asset cache eviction enforced when memory budget exceeds limits ([AssetCacheManager.js](file:///d:/RollDiceWall/WebApp/Frontend/src/core/streaming/AssetCacheManager.js)).

---

# 18. EDIT MODE / MAP EDITOR

* **Editor Layout**: [EditorLayout.jsx](file:///d:/RollDiceWall/WebApp/Frontend/src/editor/EditorLayout.jsx).
* **Interactive Editor Canvas**: [EditorCanvas.jsx](file:///d:/RollDiceWall/WebApp/Frontend/src/scene/EditorCanvas.jsx).
* **Asset Panel**: [AssetPanel.jsx](file:///d:/RollDiceWall/WebApp/Frontend/src/editor/AssetPanel.jsx).
* **Features**:
  - Select object from catalog (Buildings, Fences, Trees, Props).
  - Raycast ground placement.
  - Translation ($X, Y, Z$), Rotation ($Y$-axis), Scaling.
  - LocalStorage persistence (`rdr_placed_objects`).
  - Delete / Clear placed objects.

---

# 19. EDITABLE EVENT SYSTEM

* **Status**: `PARTIALLY IMPLEMENTED`
* **Current State**: Event locations (e.g. Valentine Public Event Plaza at $X: -465, Z: 330$) are defined in [StaticWorldData.js:L27](file:///d:/RollDiceWall/WebApp/Frontend/src/core/map/StaticWorldData.js#L27). Dynamic event trigger condition editing via Edit Mode is (`PLANNED / NOT IMPLEMENTED`).

---

# 20. INTERACTION SYSTEM

* **Implemented Interactions**:
  - **Horse Mounting**: Press `'E'` key near horse entity ([WSHorseMount.jsx](file:///d:/RollDiceWall/WebApp/Frontend/src/components/world/WSHorseMount.jsx)).
  - **Doorway Traversal**: Passable doorway gap collision check allows entering saloon/hotel interiors.
  - **Full World Map Modal**: Press `'M'` to toggle full map modal view.
  - **F3 Telemetry Overlay**: Press `F3` to toggle debug panel.
  - **Radar Physical Resizing**: Press `'M'` key in radar adjust mode to alter physical HUD diameter.

---

# 21. NPC SYSTEM

* **NPC Simulation Manager**: [NPCSimulationManager.js](file:///d:/RollDiceWall/WebApp/Frontend/src/core/streaming/NPCSimulationManager.js).
* **Tiered Simulation Levels**:
  - `Tier 1 (FULL_3D)`: Active 3D mesh rendering, animations, collision within $50\text{m}$.
  - `Tier 2 (SIMPLIFIED)`: Simplified pathfinding math within $150\text{m}$.
  - `Tier 3 (MATH_ONLY)`: Off-screen math simulation for background schedules beyond $150\text{m}$.

---

# 22. VEHICLE SYSTEM

* **Horse Mount System**: [WSHorseMount.jsx](file:///d:/RollDiceWall/WebApp/Frontend/src/components/world/WSHorseMount.jsx).
* **Train / Tram Props**: Saint Denis City Tram car ([SaintDenisProps.jsx](file:///d:/RollDiceWall/WebApp/Frontend/src/components/world/SaintDenisProps.jsx)) and Valentine Train Station ([ValentineHeroRegion.jsx](file:///d:/RollDiceWall/WebApp/Frontend/src/components/world/ValentineHeroRegion.jsx)). Driven motor vehicles are (`PLANNED / NOT IMPLEMENTED`).

---

# 23. EVENT / MISSION SYSTEM

* **Status**: `PLANNED / NOT IMPLEMENTED`
* **Planned Features**: Quest giver NPCs, objective markers, waypoint path highlights, co-op mission rewards.

---

# 24. SAVE / LOAD SYSTEM

* **Storage Mechanism**: Client-side `LocalStorage` persistence.
* **Saved Items**:
  - Player Transform: `rdr_last_player_transform` (`{ x, y, z, rotationY }`).
  - Radar HUD Diameter: `rdr2_radar_hud_size_px` (clamped $140\text{px} \dots 340\text{px}$).
  - Placed Editor Objects: `rdr_placed_objects` (JSON array of custom placed assets).
* **Restoration**: Automatically loaded on component mount in [PlayerAvatar.jsx](file:///d:/RollDiceWall/WebApp/Frontend/src/components/player/PlayerAvatar.jsx#L449) and [GameCanvas.jsx](file:///d:/RollDiceWall/WebApp/Frontend/src/components/game/GameCanvas.jsx#L200).

---

# 25. DATABASE / BACKEND

* **Framework**: Node.js + Express + Socket.IO ([server.js](file:///d:/RollDiceWall/WebApp/Backend/server.js)).
* **Port**: Default `5000` (`http://localhost:5000`).
* **Endpoints**:
  - `GET /`: Health check JSON (`{ status: 'online', message: 'RollDice Social Server is running!' }`).
* **WebSocket Sockets**: Connected via `handleSockets(io)` ([socketHandler.js](file:///d:/RollDiceWall/WebApp/Backend/src/sockets/socketHandler.js)).
* **Database Roadmap**: MongoDB / Redis persistence planned for future user accounts and persistent server-side world edits.

---

# 26. FRONTEND / UI

* **Master Application**: [App.jsx](file:///d:/RollDiceWall/WebApp/Frontend/src/App.jsx)
* **Master 3D Canvas**: [GameCanvas.jsx](file:///d:/RollDiceWall/WebApp/Frontend/src/components/game/GameCanvas.jsx)
* **RDR2 Circular Radar HUD**: [RDR2RadarHUD.jsx](file:///d:/RollDiceWall/WebApp/Frontend/src/components/hud/RDR2RadarHUD.jsx) (Top-Left position, 2D Canvas viewport, brass border, rotating player arrow cone, region location banner).
* **Full World Map Modal**: [FullWorldMapModal.jsx](file:///d:/RollDiceWall/WebApp/Frontend/src/components/ui/FullWorldMapModal.jsx) (M-Key map view with pan, zoom, waypoint placement).
* **Location Notifier**: [LocationNotifier.jsx](file:///d:/RollDiceWall/WebApp/Frontend/src/components/ui/LocationNotifier.jsx) (RDR2 region entry banner notification).
* **HUD Action Bars**: [HUD.jsx](file:///d:/RollDiceWall/WebApp/Frontend/src/components/ui/HUD.jsx) (Health & stamina bars).
* **Editor UI**: [EditorLayout.jsx](file:///d:/RollDiceWall/WebApp/Frontend/src/editor/EditorLayout.jsx), [AssetPanel.jsx](file:///d:/RollDiceWall/WebApp/Frontend/src/editor/AssetPanel.jsx).
* **Streaming Debug Overlay**: [StreamingDebugOverlay.jsx](file:///d:/RollDiceWall/WebApp/Frontend/src/components/streaming/StreamingDebugOverlay.jsx).

---

# 27. MAP DATA STRUCTURE

Map features are represented in data-driven JSON structures:
- **Landmarks**: `STATIC_LANDMARKS` array in [StaticWorldData.js:L7](file:///d:/RollDiceWall/WebApp/Frontend/src/core/map/StaticWorldData.js#L7) (`{ id, name, type, iconType, category, x, z }`).
- **Road Segments**: `STATIC_ROADS` array in [StaticWorldData.js:L123](file:///d:/RollDiceWall/WebApp/Frontend/src/core/map/StaticWorldData.js#L123) (`{ id, type, width, points: [{x, z}] }`).
- **Regions**: `RegionMetadataRegistry.js` (`{ id, name, biome, center, bounds, radius, majorRoads, landmarks, shops, neighboringRegions }`).

---

# 28. WORLD OBJECT IDENTIFICATION

* **Spatial Cell IDs**: `cell_${X}_${Z}` (e.g. `cell_-500_300`).
* **Landmark IDs**: Unique string identifiers (e.g. `val_saloon`, `rho_store`, `jp_school`).
* **Region IDs**: String identifiers (e.g. `valentine_region`, `cumberland_falls`, `japanese_suburbs`).
* **Socket Player IDs**: Auto-generated Socket.IO socket IDs (`socket.id`).
* **Editor Asset IDs**: `obj_${timestamp}_${random}`.

---

# 29. PERFORMANCE / OPTIMIZATION

### Current Implemented Optimizations
1. **Lightweight Vector Radar**: Radar HUD uses vector metadata (`WorldMapManager`) without instantiating 3D meshes for distant regions.
2. **Hysteresis Movement Threshold**: World streaming updates evaluate position changes only when player moves $> 15\text{m}$ (`MIN_EVAL_DIST_SQ = 225`).
3. **Throttled Tick Rate**: Streaming evaluation runs at 350ms intervals.
4. **Async Frame Budget**: 1 cell state transition processed per frame step to eliminate frame hitching.
5. **Memory Object Pooling**: `BlipPoolManager.js` pre-allocates blip objects to prevent Garbage Collection pauses.
6. **Ground Surface Texture Pooling**: Canvas 2D procedurally generated ground textures cached in memory ([GroundSurfaceSystem.js](file:///d:/RollDiceWall/WebApp/Frontend/src/core/ground/GroundSurfaceSystem.js)).
7. **HLOD Generation**: Proxy meshes generated for distant cells ([HLODGenerator.js](file:///d:/RollDiceWall/WebApp/Frontend/src/core/lod/HLODGenerator.js)).

---

# 30. LOADING FLOW

### Step-by-Step System Flow Diagrams

```text
[GAME START]
Index.html → Main.jsx → App.jsx → MultiplayerProvider → GameCanvas & RDR2RadarHUD
    ↓
[PLAYER ENTER WORLD]
Read LocalStorage ('rdr_last_player_transform') → Position Player Avatar at (X, Y, Z)
    ↓
[REGION DETECTION & STREAMING]
RegionAwarenessManager evaluates current region → CentralizedWorldStreamingManager evaluates spatial cells
    ↓
[STREAMING CELL MATRIX]
Cells within 150m radius set to LOADED/ACTIVE → Async queue loads 1 item per frame
    ↓
[MULTIPLAYER CONNECTION]
Socket.IO connects to http://localhost:5000 → Emits 'joinRoom' → Server broadcasts position
    ↓
[GAMEPLAY & EDITING]
Player moves / mounts horse → Radar updates top-left HUD → Press Edit Mode to place custom props → Save to LocalStorage
```

---

# 31. COMPLETE SYSTEM DEPENDENCY MAP

```text
Player Avatar (PlayerAvatar.jsx)
  │
  ├──► CentralizedWorldStreamingManager (Spatial Cell Evaluation)
  │      └──► WorldPartitionGrid & AssetCacheManager
  │
  ├──► RegionAwarenessManager (Region Detection & Telemetry)
  │      └──► RegionMetadataRegistry
  │
  ├──► RadarManager (World-to-Radar Math & Blip Sorting)
  │      ├──► AutoRadarZoomManager
  │      ├──► RadarBlipSystem & BlipPoolManager
  │      └──► RDR2RadarHUD (2D Canvas Display)
  │
  └──► MultiplayerContext (Socket.IO Real-Time Sync)
         └──► Backend server.js (Node.js Express Server)
```

---

# 32. GAMEPLAY SYSTEM RELATIONSHIPS

* **Player ↔ World**: Player avatar queries `TerrainUtils.js` for heightmap elevation and `GroundSurfaceSystem.js` for footstep surface audio.
* **Player ↔ Radar**: Player avatar updates `RadarManager.updatePlayerState(pos, heading)` every frame; radar HUD renders updated player position and rotation cone.
* **Player ↔ Streaming**: Player movement triggers `CentralizedWorldStreamingManager` when moving $> 15\text{m}$, loading/unloading 3D spatial cells.
* **Multiplayer ↔ Streaming**: Multiple players in a room register as streaming sources; `CentralizedWorldStreamingManager` computes the mathematical union of required cells.
* **Edit Mode ↔ Save System**: Editor canvas object placement writes to `rdr_placed_objects` in LocalStorage; reloaded on application startup.

---

# 33. CURRENT IMPLEMENTATION MAP

| Feature | Exists? | Partial? | Planned? | Important Files |
| :--- | :---: | :---: | :---: | :--- |
| **R3F WebGL Scene Engine** | Yes | No | No | [GameCanvas.jsx](file:///d:/RollDiceWall/WebApp/Frontend/src/components/game/GameCanvas.jsx) |
| **Player Controller & Kinematics** | Yes | No | No | [PlayerAvatar.jsx](file:///d:/RollDiceWall/WebApp/Frontend/src/components/player/PlayerAvatar.jsx) |
| **Horse Mounting System** | Yes | No | No | [WSHorseMount.jsx](file:///d:/RollDiceWall/WebApp/Frontend/src/components/world/WSHorseMount.jsx) |
| **Top-Left RDR2 Circular Radar HUD** | Yes | No | No | [RDR2RadarHUD.jsx](file:///d:/RollDiceWall/WebApp/Frontend/src/components/hud/RDR2RadarHUD.jsx) |
| **Region Awareness System** | Yes | No | No | [RegionAwarenessManager.js](file:///d:/RollDiceWall/WebApp/Frontend/src/core/radar/RegionAwarenessManager.js) |
| **World Partition Cell Streaming** | Yes | No | No | [CentralizedWorldStreamingManager.js](file:///d:/RollDiceWall/WebApp/Frontend/src/core/streaming/CentralizedWorldStreamingManager.js) |
| **Multiplayer Socket Sync** | Yes | Yes | No | [server.js](file:///d:/RollDiceWall/WebApp/Backend/server.js), [MultiplayerContext.jsx](file:///d:/RollDiceWall/WebApp/Frontend/src/components/multiplayer/MultiplayerContext.jsx) |
| **Edit Mode Map Editor** | Yes | Yes | No | [EditorCanvas.jsx](file:///d:/RollDiceWall/WebApp/Frontend/src/scene/EditorCanvas.jsx), [AssetPanel.jsx](file:///d:/RollDiceWall/WebApp/Frontend/src/editor/AssetPanel.jsx) |
| **Full World Map Modal** | Yes | No | No | [FullWorldMapModal.jsx](file:///d:/RollDiceWall/WebApp/Frontend/src/components/ui/FullWorldMapModal.jsx) |
| **Ground Surface & Audio System** | Yes | No | No | [GroundSurfaceSystem.js](file:///d:/RollDiceWall/WebApp/Frontend/src/core/ground/GroundSurfaceSystem.js) |
| **Modern High-Rise City** | No | No | Yes | Planned for future map expansions |
| **Quest & Mission Engine** | No | Yes | Yes | Basic event plaza marker in [StaticWorldData.js](file:///d:/RollDiceWall/WebApp/Frontend/src/core/map/StaticWorldData.js#L27) |

---

# 34. MISSING / INCOMPLETE SYSTEMS

1. **MongoDB / Redis Persistent Database**:
   - *Status*: `PARTIALLY IMPLEMENTED` (Backend currently uses in-memory JS storage in [socketHandler.js](file:///d:/RollDiceWall/WebApp/Backend/src/sockets/socketHandler.js#L2)).
   - *Missing*: MongoDB schema integration for user accounts, persistent room states, and server-side saved world objects.
   - *Priority*: `HIGH`.
2. **Deep Quest / Mission Condition Engine**:
   - *Status*: `PLANNED / NOT IMPLEMENTED`.
   - *Missing*: Task objectives, dialogue triggers, inventory rewards, quest tracker UI.
   - *Priority*: `MEDIUM`.
3. **Vehicle System (Cars / Trains / Trams)**:
   - *Status*: `PARTIALLY IMPLEMENTED` (Horse mounting functional; static tram/train props present).
   - *Missing*: Driveable wheeled vehicles, train physics paths.
   - *Priority*: `LOW`.

---

# 35. IMPLEMENTATION RISKS

1. **VRAM Memory Pressure on Dense Biomes**: Rendering Valentine, Saint Denis, and Tsushima simultaneously without spatial partition streaming would cause WebGL context loss. *Mitigated by `CentralizedWorldStreamingManager.js`.*
2. **Socket.IO Network Bandwidth**: High-frequency unthrottled position broadcasts would saturate client bandwidth. *Mitigated by 350ms throttled update intervals.*
3. **Coordinate Floating Point Precision**: Large world coordinates ($X > 10000$) cause matrix jitter in WebGL. *Mitigated by localized spatial partition coordinates.*

---

# 36. CURRENT GAME FLOW

```text
Player launches game in browser (http://localhost:5173)
        ↓
Vite loads index.html → main.jsx → App.jsx
        ↓
App mounts MultiplayerProvider & connects to Socket.IO backend (port 5000)
        ↓
GameCanvas initializes Three.js WebGL scene, lighting, fog, and terrain
        ↓
PlayerAvatar restores last position from LocalStorage or spawns at Valentine (-480, 0, 340)
        ↓
RDR2RadarHUD mounts in top-left corner, displaying 2D canvas map & region location banner
        ↓
Player explores biomes on foot (W/A/S/D) or mounts horse ('E' key near horse entity)
        ↓
RegionAwarenessManager updates region telemetry → LocationNotifier displays entry banner
        ↓
Press 'M' to open Full World Map Modal / Press 'O' to toggle radar orientation / Press 'F3' for telemetry
        ↓
Toggle Edit Mode → Place/transform modular props → Save custom map objects to LocalStorage
```

---

# 37. FUTURE GAME FLOW

```text
Player launches application → User authentication / Account login via REST API
        ↓
Select Character Avatar & Spawn Region → Join Multiplayer World Instance / Server Channel
        ↓
Explore Seamless World → Trigger Dynamic Regional Quests & Co-Op Missions
        ↓
Participate in Economy / Trading / Horse Breeding / Building Custom Settlements
        ↓
Server persists player progress, inventory, and custom map builds to MongoDB
```

---

# 38. JERRY HANDOFF — WHAT YOU NEED TO KNOW

### What the Game Currently Is
A high-performance open-world multi-region sandbox and social exploration game built with React 18, Three.js, React Three Fiber (R3F), and a Node.js Socket.IO backend.

### What Has Already Been Implemented
- Master R3F WebGL 3D Canvas with multi-biome terrain, sky, fog, lighting, and water shaders.
- High-detail **Valentine Hero Region** ($X: -500, Z: 350$), **Cumberland Wilderness & Falls** ($X: -120, Z: -150$), **Rhodes Town** ($X: -110, Z: -60$), **Saint Denis City** ($X: 50, Z: 350$), **Nerima Japanese District** ($X: 100, Z: 95$), **Ghost of Tsushima Sanctuary** ($X: 350, Z: 80$), and **Free Fire Outpost** ($X: 60, Z: -70$).
- Master **Top-Left RDR2 Circular Radar HUD** ([RDR2RadarHUD.jsx](file:///d:/RollDiceWall/WebApp/Frontend/src/components/hud/RDR2RadarHUD.jsx)) with 2D vector map rendering, dynamic auto-zoom, rotating player arrow cone, and region location banner.
- **Centralized World Partition Streaming** ([CentralizedWorldStreamingManager.js](file:///d:/RollDiceWall/WebApp/Frontend/src/core/streaming/CentralizedWorldStreamingManager.js)) managing 2D spatial cells ($100\text{m} \times 100\text{m}$) with hysteresis movement thresholds, reference counting, and multi-source multiplayer cell union.
- **Player Controller & Kinematics** ([PlayerAvatar.jsx](file:///d:/RollDiceWall/WebApp/Frontend/src/components/player/PlayerAvatar.jsx)) with foot movement ($6.0 \dots 8.5\text{ m/s}$), horse mounting ($7.5 \dots 12.0\text{ m/s}$), and hollow building doorway collision.
- **Real-Time Multiplayer Socket Server** ([server.js](file:///d:/RollDiceWall/WebApp/Backend/server.js), [socketHandler.js](file:///d:/RollDiceWall/WebApp/Backend/src/sockets/socketHandler.js)) broadcasting 3D positions across connected client rooms.
- **Edit Mode Map Editor** ([EditorCanvas.jsx](file:///d:/RollDiceWall/WebApp/Frontend/src/scene/EditorCanvas.jsx), [AssetPanel.jsx](file:///d:/RollDiceWall/WebApp/Frontend/src/editor/AssetPanel.jsx)) with object placement, rotation, scaling, and LocalStorage persistence.

### Important Dependencies
- `react`: `^18.3.1`
- `three`: `^0.174.0`
- `@react-three/fiber`: `^8.18.0`
- `@react-three/drei`: `^9.122.0`
- `socket.io-client`: `^4.8.1`
- `express`: `^4.21.2` (Backend)
- `socket.io`: `^4.8.1` (Backend)

### Recommended Next Implementation Order
1. **Backend Database Integration**: Connect `Backend/server.js` to MongoDB for persistent user profiles and server-side saved world objects.
2. **Quest & Mission State Machine**: Build a data-driven quest manager for regional NPC dialogues, objectives, and rewards.
3. **Modern City Region Expansion**: Implement high-rise skyscraper models and multi-lane vehicular road assets.

---

# 39. DO NOT LOSE THESE DESIGN PRINCIPLES

1. **Seamless Connected World**: All biomes exist in one continuous spatial coordinate space without artificial loading screens between regions.
2. **Lightweight Vector Radar Decoupling**: The RDR2 radar HUD MUST use lightweight vector metadata (`WorldMapManager`) independently from 3D mesh geometry, ensuring zero extra 3D asset loading during radar zoom out.
3. **Valentine Hero Quality**: Valentine remains the primary flagship frontier town with maximum building detail and passable doorway interiors.
4. **Intelligent Spatial Streaming**: World streaming MUST enforce hysteresis movement thresholds ($15\text{m}$) and 1-item per frame async budgets to guarantee 60+ FPS performance.
5. **Multi-Source Cell Union**: Multiplayer streaming MUST compute the mathematical union of required cell radii across all connected players, preventing duplicate asset loads.
6. **Reusable Modular Prefabs**: All environment structures must remain editable and placeable in Edit Mode.

---

# 40. FINAL MASTER SUMMARY

### Current World
An expansive multi-biome environment featuring Valentine Frontier Settlement, Cumberland Falls, Rhodes Plantation Town, Saint Denis Port City, Nerima Japanese District, Ghost of Tsushima Sanctuary, and Free Fire Outpost.

### Current Systems
- Master R3F WebGL 3D Canvas Engine
- Player Kinematics & Horse Mount System
- Top-Left RDR2 Circular Canvas Radar HUD
- Data-Driven Region Awareness & Telemetry System
- Centralized World Partition Cell Streaming Infrastructure
- Node.js Express & Socket.IO Multiplayer Backend
- In-Game Edit Mode Map Editor with LocalStorage Persistence

### Current Map
- Valentine Hero Settlement ($X: -500, Z: 350$)
- Cumberland Falls Wilderness ($X: -120, Z: -150$)
- Rhodes Town & Scarlett Meadows ($X: -110, Z: -60$)
- Saint Denis City & Port ($X: 50, Z: 350$)
- Nerima Japanese Suburbs ($X: 100, Z: 95$)
- Ghost of Tsushima Sanctuary ($X: 350, Z: 80$)
- Free Fire Outpost ($X: 60, Z: -70$)

### Planned World
- High-Rise Modern Skyscraper City
- Indoor Commercial Shopping Arcade
- Coal Mining Mountain Outpost

### Planned Systems
- MongoDB / Redis Database Backend Persistence
- Data-Driven Quest & Mission Dialogue Engine
- Driveable Wheeled Vehicle Physics

### Current Blockers
- In-memory socket room storage requiring transition to MongoDB / Redis for multi-server scalability.

### Recommended Next Steps
1. Integrate MongoDB database persistence into `Backend/server.js`.
2. Expand quest condition evaluation engine in `src/core/map`.
3. Add high-rise modern city assets to `src/components/world`.
