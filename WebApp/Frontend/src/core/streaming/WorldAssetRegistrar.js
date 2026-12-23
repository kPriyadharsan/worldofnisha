/**
 * WorldAssetRegistrar.js
 * Requirements 2 & 14:
 * Automated World Asset Ingestion & Spatial Partitioning.
 * Parses world locations, landmarks, roads, vegetation, props, shops, and NPCs
 * into spatial cells in the WorldPartitionGrid.
 */

import { CONTENT_TYPES } from './WorldStreamingTypes.js';
import WorldPartitionGrid from './WorldPartitionGrid.js';
import { STATIC_LANDMARKS, STATIC_ROADS } from '../map/StaticWorldData.js';

/**
 * Maps landmark category or icon type to content type enum
 */
export function mapCategoryToContentType(category, type) {
  const cat = (category || '').toUpperCase();
  const t = (type || '').toLowerCase();

  if (t.includes('road') || t.includes('path') || t.includes('track') || t.includes('bridge') || cat.includes('ROAD')) {
    return CONTENT_TYPES.ROADS;
  }
  if (t.includes('water') || t.includes('lake') || t.includes('creek') || t.includes('river') || t.includes('falls') || t.includes('rapids')) {
    return CONTENT_TYPES.DISTANT_ENV;
  }
  if (t.includes('terrain') || cat.includes('TERRAIN')) {
    return CONTENT_TYPES.TERRAIN;
  }
  if (t.includes('shop') || t.includes('store') || t.includes('saloon') || t.includes('gunsmith') || t.includes('butcher') || t.includes('doctor') || t.includes('bank') || cat.includes('SHOP')) {
    return CONTENT_TYPES.SHOPS;
  }
  if (t.includes('interior') || cat.includes('INTERIOR')) {
    return CONTENT_TYPES.INTERIORS;
  }
  if (t.includes('npc') || t.includes('pedestrian') || cat.includes('NPC')) {
    return CONTENT_TYPES.NPCS;
  }
  if (t.includes('horse') || t.includes('cow') || t.includes('fox') || t.includes('animal') || cat.includes('ANIMAL')) {
    return CONTENT_TYPES.ANIMALS;
  }
  if (t.includes('vehicle') || t.includes('wagon') || t.includes('tram') || t.includes('cart') || t.includes('train') || cat.includes('VEHICLE')) {
    return CONTENT_TYPES.VEHICLES;
  }
  if (t.includes('effect') || t.includes('fire') || t.includes('smoke') || cat.includes('EFFECT')) {
    return CONTENT_TYPES.EFFECTS;
  }
  if (t.includes('tree') || t.includes('pine') || t.includes('sakura') || t.includes('bush') || t.includes('fern') || cat.includes('NATURE') || cat.includes('VEGETATION')) {
    return CONTENT_TYPES.VEGETATION;
  }
  if (t.includes('house') || t.includes('hotel') || t.includes('church') || t.includes('station') || t.includes('barn') || t.includes('building') || cat.includes('BUILDINGS')) {
    return CONTENT_TYPES.BUILDINGS;
  }
  if (t.includes('quest') || t.includes('waypoint') || t.includes('event') || cat.includes('GAMEPLAY')) {
    return CONTENT_TYPES.GAMEPLAY_OBJECTS;
  }

  return CONTENT_TYPES.PROPS;
}

export function initializeWorldPartitionDatabase() {
  WorldPartitionGrid.clear();

  let count = 0;

  // 1. Ingest Static World Landmarks (Requirement 2 & 14)
  if (Array.isArray(STATIC_LANDMARKS)) {
    for (const lm of STATIC_LANDMARKS) {
      const contentType = mapCategoryToContentType(lm.category, lm.type);
      WorldPartitionGrid.registerObject({
        id: lm.id,
        name: lm.name,
        type: lm.type,
        contentType: contentType,
        position: [lm.x, lm.y ?? 0, lm.z],
        rawLandmark: lm,
      });
      count++;
    }
  }

  // 2. Ingest Static Roads
  if (Array.isArray(STATIC_ROADS)) {
    for (const rd of STATIC_ROADS) {
      WorldPartitionGrid.registerObject({
        id: rd.id || `road_${count}`,
        name: rd.name || 'World Road Segment',
        type: rd.type || 'road',
        contentType: CONTENT_TYPES.ROADS,
        position: [rd.x || rd.start?.[0] || 0, 0, rd.z || rd.start?.[1] || 0],
        rawRoad: rd,
      });
      count++;
    }
  }

  // 3. Generate Procedural Spatial Grid Coverage across World Map Bounds (-800 to +800)
  // Ensures every region (Valentine, Rhodes, Saint Denis, Tsushima, Japanese Suburbs, FreeFire, Cumberland)
  // has spatial cell representation in the 2D grid database.
  const step = 100;
  for (let x = -800; x <= 800; x += step) {
    for (let z = -800; z <= 800; z += step) {
      WorldPartitionGrid.getCellAtWorld(x, z);
    }
  }

  console.log(`[WorldAssetRegistrar] Ingested ${count} world objects across spatial partition grid.`);
  return count;
}

// Auto initialize database
initializeWorldPartitionDatabase();

export default {
  mapCategoryToContentType,
  initializeWorldPartitionDatabase,
};
