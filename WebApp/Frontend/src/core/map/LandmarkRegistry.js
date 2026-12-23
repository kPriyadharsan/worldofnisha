/**
 * LandmarkRegistry.js
 * Scans the placed objects to extract significant map landmarks.
 */

export class LandmarkRegistry {
  constructor() {
    this.landmarks = [];
  }

  /**
   * Initializes the registry from raw world objects.
   * @param {Array} placedObjects 
   */
  initialize(placedObjects) {
    if (!placedObjects) return;
    this.landmarks = [];

    placedObjects.forEach(obj => {
      // Only register root-level objects (ignore child pieces of prefabs)
      if (obj.parentId) return;

      const iconType = obj.iconType || this._determineIconType(obj.type, obj.name);
      const category = this._determineCategory(iconType);

      this.landmarks.push({
        id: obj.id,
        name: obj.name || this._formatName(obj.type || 'Object'),
        type: obj.type || 'unknown',
        iconType: iconType,
        category: category,
        x: obj.position ? obj.position[0] : (obj.x !== undefined ? obj.x : 0),
        y: obj.position ? obj.position[1] : (obj.y || 0),
        z: obj.position ? obj.position[2] : (obj.z !== undefined ? obj.z : 0)
      });
    });
  }

  _determineIconType(typeStr, nameStr) {
    const t = (typeStr || '').toLowerCase();
    const n = (nameStr || '').toLowerCase();
    const combined = t + ' ' + n;

    // Bridges & Crossings
    if (combined.includes('bridge') || combined.includes('deck') || combined.includes('viaduct') || combined.includes('crossing')) return 'BRIDGE';

    // Exploration & Tsushima Spots
    if (combined.includes('spring') || combined.includes('onsen')) return 'HOT_SPRING';
    if (combined.includes('bamboo_strike') || combined.includes('bamboostrike')) return 'BAMBOO_STRIKE';
    if (combined.includes('haiku')) return 'HAIKU';
    if (combined.includes('shrine') || combined.includes('altar') || combined.includes('torii')) return 'SHRINE';
    if (combined.includes('viewpoint') || combined.includes('lookout') || combined.includes('watchtower') || combined.includes('peak')) return 'VIEWPOINT';
    
    // Buildings & Infrastructure
    if (combined.includes('bank')) return 'BANK';
    if (combined.includes('saloon') || combined.includes('bar')) return 'SALOON';
    if (combined.includes('store') || combined.includes('shop') || combined.includes('conbini') || combined.includes('bakery') || combined.includes('market')) return 'SHOP';
    if (combined.includes('gunsmith')) return 'GUNSMITH';
    if (combined.includes('sheriff') || combined.includes('police')) return 'SHERIFF';
    if (combined.includes('doctor') || combined.includes('hospital')) return 'DOCTOR';
    if (combined.includes('station') || combined.includes('train')) return 'STATION';
    if (combined.includes('church') || combined.includes('cathedral')) return 'CHURCH';
    if (combined.includes('butcher')) return 'BUTCHER';
    if (combined.includes('school') || combined.includes('gym')) return 'SCHOOL';
    if (combined.includes('camp') || combined.includes('tent')) return 'CAMP';
    if (combined.includes('mansion') || combined.includes('estate')) return 'MANSION';
    if (combined.includes('factory') || combined.includes('mill') || combined.includes('depot') || combined.includes('hangar')) return 'FACTORY';
    if (combined.includes('dock') || combined.includes('pier')) return 'DOCK';
    if (combined.includes('house') || combined.includes('home') || combined.includes('apartment') || combined.includes('bungalow') || combined.includes('residence')) return 'HOUSE';
    
    // Playgrounds & Parks
    if (combined.includes('slide') || combined.includes('swing') || combined.includes('playground')) return 'PLAYGROUND';
    if (combined.includes('park')) return 'PARK';

    // Nature, Water, Rocks & Vegetation
    if (combined.includes('waterfall') || combined.includes('rapids') || combined.includes('foam')) return 'WATERFALL';
    if (combined.includes('lake') || combined.includes('river') || combined.includes('pool')) return 'LAKE';
    if (combined.includes('tree') || combined.includes('bamboo') || combined.includes('sakura') || combined.includes('palm') || combined.includes('pine') || combined.includes('maple')) return 'TREE';
    if (combined.includes('rock') || combined.includes('boulder') || combined.includes('cliff') || combined.includes('pebble')) return 'ROCK';
    if (combined.includes('bush') || combined.includes('grass') || combined.includes('fern') || combined.includes('flower') || combined.includes('leaf') || combined.includes('leaves') || combined.includes('paddy')) return 'VEGETATION';

    // Transport & Vehicles
    if (combined.includes('boat') || combined.includes('ship')) return 'BOAT';
    if (combined.includes('tram') || combined.includes('car') || combined.includes('wagon') || combined.includes('cart')) return 'VEHICLE';

    // Animals & Creatures
    if (combined.includes('horse') || combined.includes('cow') || combined.includes('deer') || combined.includes('fox') || combined.includes('cattle')) return 'ANIMAL';

    // Props, Utilities & Furnishings
    if (combined.includes('lamp') || combined.includes('lantern') || combined.includes('light')) return 'LANTERN';
    if (combined.includes('bench') || combined.includes('chair') || combined.includes('seat')) return 'BENCH';
    if (combined.includes('fence') || combined.includes('gate') || combined.includes('wall')) return 'FENCE';
    if (combined.includes('mailbox') || combined.includes('post')) return 'MAILBOX';
    if (combined.includes('mirror')) return 'MIRROR';
    if (combined.includes('garbage') || combined.includes('trash') || combined.includes('crate') || combined.includes('barrel') || combined.includes('box') || combined.includes('hay') || combined.includes('sack') || combined.includes('trough')) return 'PROP';
    if (combined.includes('well')) return 'WELL';

    // Default landmark type for any remaining object
    return 'LANDMARK';
  }

  _determineCategory(iconType) {
    switch (iconType) {
      case 'BANK':
      case 'SALOON':
      case 'SHOP':
      case 'GUNSMITH':
      case 'SHERIFF':
      case 'DOCTOR':
      case 'STATION':
      case 'CHURCH':
      case 'BUTCHER':
      case 'SCHOOL':
      case 'HOUSE':
      case 'MANSION':
      case 'FACTORY':
      case 'DOCK':
        return 'BUILDINGS';

      case 'HOT_SPRING':
      case 'BAMBOO_STRIKE':
      case 'HAIKU':
      case 'SHRINE':
      case 'VIEWPOINT':
      case 'CAMP':
      case 'PLAYGROUND':
      case 'PARK':
        return 'EXPLORATION';

      case 'WATERFALL':
      case 'LAKE':
      case 'TREE':
      case 'ROCK':
      case 'VEGETATION':
      case 'ANIMAL':
        return 'NATURE';

      case 'LANTERN':
      case 'BENCH':
      case 'FENCE':
      case 'MAILBOX':
      case 'MIRROR':
      case 'PROP':
      case 'WELL':
      case 'BOAT':
      case 'VEHICLE':
        return 'PROPS';

      default:
        return 'LANDMARKS';
    }
  }

  _formatName(typeStr) {
    return typeStr
      .split('_')
      .map(word => word.charAt(0).toUpperCase() + word.slice(1))
      .join(' ');
  }

  getAllLandmarks() {
    return this.landmarks;
  }
}
