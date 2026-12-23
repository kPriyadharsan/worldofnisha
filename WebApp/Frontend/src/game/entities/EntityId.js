import { ENTITY_TYPES } from './EntityTypes';

/**
 * EntityId - Generates stable, deterministic entity IDs.
 * Rules:
 * 1. Do not use timestamps or Math.random().
 * 2. Static world entities get IDs based on their type and spatial coordinates.
 * 3. Network entities get IDs based on their account/player ID, not socket ID.
 */

export const generateStaticEntityId = (type, x, y, z) => {
  // Round to prevent floating point inaccuracies from creating different IDs
  const rx = Math.round(x);
  const ry = Math.round(y);
  const rz = Math.round(z);
  return `ent_${type}_${rx}_${ry}_${rz}`;
};

export const generatePlayerEntityId = (accountId, playerId) => {
  if (!accountId || !playerId) {
    throw new Error('generatePlayerEntityId requires both accountId and playerId');
  }
  return `ent_player_${accountId}_${playerId}`;
};

export const generateEditorObjectId = (assetType, x, z) => {
  const rx = Math.round(x * 10) / 10;
  const rz = Math.round(z * 10) / 10;
  return `ent_editor_${assetType}_${rx}_${rz}`;
};
