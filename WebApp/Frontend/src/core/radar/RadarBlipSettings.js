/**
 * RadarBlipSettings.js
 * Requirements 1, 7, 8, 11, 12, 13, 18:
 * Centralized Settings for RDR2 Priority-Based Blip & Icon System.
 * Defines 17 blip categories, 3 priority tiers, distance thresholds, colors, and fading curves.
 */

export const BLIP_CATEGORIES = Object.freeze({
  PLAYER: 'PLAYER',                       // Priority 100
  MISSION_OBJECTIVE: 'MISSION_OBJECTIVE', // Priority 95
  WAYPOINT: 'WAYPOINT',                   // Priority 90
  MULTIPLAYER_PLAYER: 'MULTIPLAYER_PLAYER', // Priority 88
  CUSTOM_MARKER: 'CUSTOM_MARKER',         // Priority 85
  CRITICAL_THREAT: 'CRITICAL_THREAT',     // Priority 84
  IMPORTANT_NPC: 'IMPORTANT_NPC',         // Priority 75
  HORSE_VEHICLE: 'HORSE_VEHICLE',         // Priority 70
  ENEMY: 'ENEMY',                         // Priority 65
  FRIENDLY_NPC: 'FRIENDLY_NPC',           // Priority 55
  SEARCH_AREA: 'SEARCH_AREA',             // Priority 50
  RANDOM_ENCOUNTER: 'RANDOM_ENCOUNTER',   // Priority 45
  SHOP: 'SHOP',                           // Priority 35
  BUILDING: 'BUILDING',                   // Priority 30
  LANDMARK: 'LANDMARK',                   // Priority 25
  ANIMAL: 'ANIMAL',                       // Priority 20
  REGION: 'REGION',                       // Priority 15
  POI: 'POI',                             // Priority 10
});

export const BLIP_CONFIGS = Object.freeze({
  [BLIP_CATEGORIES.PLAYER]: {
    priority: 100,
    maxDistance: 500,
    fadeDistance: 450,
    color: '#ef4444',
    size: 10,
    allowEdgeClamping: false,
  },
  [BLIP_CATEGORIES.MISSION_OBJECTIVE]: {
    priority: 95,
    maxDistance: 600,
    fadeDistance: 500,
    color: '#eab308',
    size: 9,
    allowEdgeClamping: true,
  },
  [BLIP_CATEGORIES.WAYPOINT]: {
    priority: 90,
    maxDistance: 800,
    fadeDistance: 700,
    color: '#38bdf8',
    size: 9,
    allowEdgeClamping: true,
  },
  [BLIP_CATEGORIES.MULTIPLAYER_PLAYER]: {
    priority: 88,
    maxDistance: 400,
    fadeDistance: 320,
    color: '#a855f7',
    size: 8,
    allowEdgeClamping: true,
  },
  [BLIP_CATEGORIES.CUSTOM_MARKER]: {
    priority: 85,
    maxDistance: 500,
    fadeDistance: 420,
    color: '#f59e0b',
    size: 8,
    allowEdgeClamping: true,
  },
  [BLIP_CATEGORIES.CRITICAL_THREAT]: {
    priority: 84,
    maxDistance: 300,
    fadeDistance: 240,
    color: '#dc2626',
    size: 8,
    allowEdgeClamping: true,
  },
  [BLIP_CATEGORIES.IMPORTANT_NPC]: {
    priority: 75,
    maxDistance: 200,
    fadeDistance: 150,
    color: '#22c55e',
    size: 7,
    allowEdgeClamping: false,
  },
  [BLIP_CATEGORIES.HORSE_VEHICLE]: {
    priority: 70,
    maxDistance: 180,
    fadeDistance: 130,
    color: '#b45309',
    size: 7,
    allowEdgeClamping: false,
  },
  [BLIP_CATEGORIES.ENEMY]: {
    priority: 65,
    maxDistance: 160,
    fadeDistance: 120,
    color: '#ef4444',
    size: 7,
    allowEdgeClamping: false,
  },
  [BLIP_CATEGORIES.FRIENDLY_NPC]: {
    priority: 55,
    maxDistance: 120,
    fadeDistance: 90,
    color: '#4ade80',
    size: 6,
    allowEdgeClamping: false,
  },
  [BLIP_CATEGORIES.SEARCH_AREA]: {
    priority: 50,
    maxDistance: 400,
    fadeDistance: 300,
    color: 'rgba(234, 179, 8, 0.35)',
    size: 40,
    allowEdgeClamping: false,
  },
  [BLIP_CATEGORIES.RANDOM_ENCOUNTER]: {
    priority: 45,
    maxDistance: 220,
    fadeDistance: 160,
    color: '#ec4899',
    size: 7,
    allowEdgeClamping: false,
  },
  [BLIP_CATEGORIES.SHOP]: {
    priority: 35,
    maxDistance: 150,
    fadeDistance: 100,
    color: '#f59e0b',
    size: 6,
    allowEdgeClamping: false,
  },
  [BLIP_CATEGORIES.BUILDING]: {
    priority: 30,
    maxDistance: 120,
    fadeDistance: 80,
    color: '#475569',
    size: 5,
    allowEdgeClamping: false,
  },
  [BLIP_CATEGORIES.LANDMARK]: {
    priority: 25,
    maxDistance: 200,
    fadeDistance: 140,
    color: '#94a3b8',
    size: 6,
    allowEdgeClamping: false,
  },
  [BLIP_CATEGORIES.ANIMAL]: {
    priority: 20,
    maxDistance: 90,
    fadeDistance: 60,
    color: '#10b981',
    size: 5,
    allowEdgeClamping: false,
  },
  [BLIP_CATEGORIES.REGION]: {
    priority: 15,
    maxDistance: 1200,
    fadeDistance: 1000,
    color: '#38bdf8',
    size: 4,
    allowEdgeClamping: true,
  },
  [BLIP_CATEGORIES.POI]: {
    priority: 10,
    maxDistance: 100,
    fadeDistance: 70,
    color: '#64748b',
    size: 5,
    allowEdgeClamping: false,
  },
});

class RadarBlipSettingsSystem {
  constructor() {
    this.clusterThresholdPx = 12; // Overlap clustering radius in pixels (Requirement 10)
    this.enableClustering = true;
    this.enableDistanceFading = true;
    this.enableEdgeClamping = true;
  }
}

export const RadarBlipSettings = new RadarBlipSettingsSystem();
export default RadarBlipSettings;
