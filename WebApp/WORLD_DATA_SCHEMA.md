# World Data Schema

This document defines the strict JSON schema required for the `WorldManifest` architecture.

## 1. Region Schema (`regions/*.json`)

Every region must conform to the following schema to ensure spatial integrity.

```json
{
  "id": "valentine",
  "name": "Valentine",
  "biome": "heartlands",
  "bounds": {
    "minX": -700,
    "maxX": -300,
    "minZ": 200,
    "maxZ": 500
  },
  "center": {
    "x": -500,
    "y": 0.5,
    "z": 350
  },
  "neighbors": ["cumberland_falls"],
  "landmarks": ["lm_ws_saloon_01", "lm_ws_station_01"],
  "gameplayProfile": {
    "combatAllowed": true,
    "musicTrack": "valentine_theme",
    "weatherWeight": "clear"
  }
}
```

## 2. Cell Schema (`cells/*.json`)

Cells define the spatial partitioning grid used by the streaming system.

```json
{
  "cellId": "cell_-2_1",
  "gridX": -2,
  "gridZ": 1,
  "bounds": {
    "minX": -600,
    "maxX": -300,
    "minZ": 300,
    "maxZ": 600
  },
  "assets": ["asset_ws_saloon", "asset_ws_hotel"],
  "entities": ["ent_building_-515_359"],
  "hlod": {
    "mesh": "hlod_cell_-2_1.glb",
    "distance": 800
  }
}
```

## 3. Landmark Schema (`landmarks/*.json`)

Static structural points of interest.

```json
{
  "id": "lm_ws_saloon_01",
  "type": "ws_saloon",
  "position": { "x": -515.0, "y": 0.16, "z": 359.0 },
  "rotation": { "x": 0, "y": 3.14159, "z": 0 },
  "regionId": "valentine"
}
```

## 4. Road Schema (`roads/*.json`)

Spline paths for navigation and rendering.

```json
{
  "id": "road_valentine_main",
  "type": "dirt",
  "width": 4.5,
  "points": [
    { "x": -550, "y": 0.1, "z": 350 },
    { "x": -450, "y": 0.1, "z": 350 }
  ]
}
```

## 5. Validation Rules
- **No Duplicate IDs**: Across regions, landmarks, or roads.
- **Center Bounds Check**: A region's `center` coordinate MUST fall within its `bounds`.
- **Reference Integrity**: A landmark's `regionId` MUST map to an existing region ID. A region's `neighbors` MUST map to existing region IDs.
