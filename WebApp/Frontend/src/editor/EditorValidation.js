/**
 * EditorValidation.js
 * Validates correctness of placed assets, dimensions, and unique non-random entity identifiers.
 */

export class EditorValidation {
  /**
   * Verifies if asset exists in registry definitions.
   * @param {string} assetId 
   * @param {object} assetRegistry 
   */
  static validateAsset(assetId, assetRegistry) {
    if (!assetId || typeof assetId !== 'string') return false;
    const def = assetRegistry.get(assetId);
    return !!def;
  }

  /**
   * Verifies transform components are finite, valid numbers.
   */
  static validateTransform(position, rotation, scale) {
    if (!Array.isArray(position) || position.length !== 3) return false;
    if (!Array.isArray(rotation) || rotation.length !== 3) return false;
    if (!Array.isArray(scale) || scale.length !== 3) return false;

    return [...position, ...rotation, ...scale].every(
      (n) => typeof n === 'number' && Number.isFinite(n) && !Number.isNaN(n)
    );
  }

  /**
   * Verifies format of the cell identification string.
   * Format: cell_<x>_<z>
   */
  static validateCell(cellId) {
    if (!cellId || typeof cellId !== 'string') return false;
    return /^cell_-?\d+_-?\d+$/.test(cellId);
  }

  /**
   * Validates that the entity ID is stable and authoritative,
   * avoiding timestamps (Unix millis) or random sequence strings.
   */
  static validateEntityId(id) {
    if (!id || typeof id !== 'string') return false;

    // Reject Unix timestamp patterns (13 digits)
    if (/\d{13}/.test(id)) return false;

    // Must be structured prefix format: starts with entity_ or road_
    return id.startsWith('entity_') || id.startsWith('road_');
  }
}

export default EditorValidation;
