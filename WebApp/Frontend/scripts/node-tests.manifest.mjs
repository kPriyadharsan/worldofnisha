// Single source of truth for standalone Node.js assertion scripts.
// Excluded from Vitest discovery in vitest.config.js and executed by
// scripts/run-node-tests.mjs via `npm run test:node`.
export const STANDALONE_NODE_TESTS = [
  // Custom inline assertion scripts (15)
  'src/core/ground/GroundSurfaceSystem.test.js',
  'src/core/lod/HLODSystem.test.js',
  'src/core/radar/AutoRadarZoom.test.js',
  'src/core/radar/MultiplayerRegionRadar.test.js',
  'src/core/radar/RadarAdjustment.test.js',
  'src/core/radar/RadarBlipSystem.test.js',
  'src/core/radar/RadarOrientation.test.js',
  'src/core/radar/RadarStreamingIntegration.test.js',
  'src/core/radar/RadarSystem.test.js',
  'src/core/radar/RegionAwareness.test.js',
  'src/core/streaming/CentralizedWorldStreamingManager.test.js',
  'src/core/streaming/MultiplayerStreaming.test.js',
  'src/core/streaming/PredictiveStreaming.test.js',
  'src/core/streaming/TextureAssetStreaming.test.js',
  'src/core/streaming/WorldStreamingManager.test.js',

  // Node `assert` module scripts (8)
  'src/game/entities/EntityRegistry.test.js',
  'src/game/events/CommandBus.test.js',
  'src/game/events/EventBus.test.js',
  'src/game/player/PlayerSimulation.test.js',
  'src/game/streaming/StreamingSystem.test.js',
  'src/rendering/LODSystem.test.js',
  'src/world/WorldRegistry.test.js',
  'src/world/assets/AssetRegistry.test.js',
];
