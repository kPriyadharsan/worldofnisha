/**
 * StaticWorldData.js
 * Hardcoded dataset of the static world locations for the World Map System.
 * Contains landmarks and simplified regional connector roads.
 */

import { WORLD_COORDINATES } from './WorldCoordinateConfig.js';

export const STATIC_LANDMARKS = [
  // --- VALENTINE HERO REGION (ISOLATED HEARTLANDS SANCTUARY) ---
  { id: 'val_hotel', name: 'Valentine Hotel', type: 'ws_hotel', iconType: 'HOUSE', category: 'BUILDINGS', x: -538.0, z: 359.0 },
  { id: 'val_saloon', name: 'Smithfield Saloon', type: 'ws_saloon', iconType: 'SALOON', category: 'BUILDINGS', x: -515.0, z: 359.0 },
  { id: 'val_store', name: 'General Store', type: 'ws_store', iconType: 'SHOP', category: 'BUILDINGS', x: -490.0, z: 359.8 },
  { id: 'val_sheriff', name: 'Sheriff Office', type: 'ws_sheriff', iconType: 'SHERIFF', category: 'BUILDINGS', x: -470.0, z: 359.2 },
  { id: 'val_gunsmith', name: 'Gunsmith', type: 'ws_gunsmith', iconType: 'GUNSMITH', category: 'BUILDINGS', x: -452.0, z: 359.5 },
  { id: 'val_bank', name: 'Bank of Valentine', type: 'ws_bank', iconType: 'BANK', category: 'BUILDINGS', x: -525.0, z: 341.0 },
  { id: 'val_doctor', name: 'Doctor Office', type: 'ws_doctor', iconType: 'DOCTOR', category: 'BUILDINGS', x: -498.0, z: 341.0 },
  { id: 'val_law', name: 'Law Office', type: 'ws_law', iconType: 'SHERIFF', category: 'BUILDINGS', x: -478.0, z: 340.8 },
  { id: 'val_keanes', name: 'Keanes Saloon', type: 'ws_keanes_saloon', iconType: 'SALOON', category: 'BUILDINGS', x: -455.0, z: 341.2 },
  { id: 'val_church', name: 'Valentine Church', type: 'ws_church', iconType: 'CHURCH', category: 'BUILDINGS', x: -405.0, z: 350.0 },
  { id: 'val_station', name: 'Train Station', type: 'ws_station', iconType: 'STATION', category: 'BUILDINGS', x: -420.0, z: 282.0 },
  { id: 'val_stable', name: 'Livery Stable', type: 'ws_stable', iconType: 'HOUSE', category: 'BUILDINGS', x: -475.0, z: 300.0 },
  { id: 'val_auction', name: 'Livestock Auction Yard', type: 'ws_auction', iconType: 'PROP', category: 'PROPS', x: -508.0, z: 300.0 },
  { id: 'val_pen_1', name: 'Cattle Pen North', type: 'ws_pen', iconType: 'PROP', category: 'PROPS', x: -490.0, z: 312.0 },
  { id: 'val_pen_2', name: 'Cattle Pen South', type: 'ws_pen', iconType: 'PROP', category: 'PROPS', x: -482.0, z: 295.0 },
  { id: 'val_water_tower', name: 'Town Water Tower', type: 'ws_watertower', iconType: 'PROP', category: 'PROPS', x: -540.0, z: 375.0 },
  { id: 'val_windmill', name: 'Valentine Windmill', type: 'ws_windmill', iconType: 'PROP', category: 'PROPS', x: -530.0, z: 375.0 },
  { id: 'val_gallows', name: 'Town Gallows', type: 'ws_gallows', iconType: 'PROP', category: 'PROPS', x: -485.0, z: 340.0 },
  { id: 'val_event_plaza', name: 'Valentine Public Event Plaza', type: 'ws_event_plaza', iconType: 'WAYPOINT', category: 'SERVICES', x: -465.0, z: 330.0 },
  { id: 'val_theater', name: 'Vaudeville Theater Tent', type: 'ws_theater_tent', iconType: 'HOUSE', category: 'BUILDINGS', x: -465.0, z: 320.0 },
  { id: 'val_butcher_market', name: 'Valentine Butcher Market', type: 'ws_butcher_stall', iconType: 'BUTCHER', category: 'BUILDINGS', x: -445.0, z: 335.0 },
  { id: 'val_travel_camp', name: 'Travelers Outpost Camp', type: 'ws_camp', iconType: 'WAYPOINT', category: 'SERVICES', x: -435.0, z: 315.0 },
  
  // Heartlands Ranches & Natural Landmarks
  { id: 'val_ranch_house', name: 'Chadwick Ranch House', type: 'ws_hotel', iconType: 'HOUSE', category: 'BUILDINGS', x: -580.0, z: 390.0 },
  { id: 'val_ranch_barn', name: 'Heartlands Dairy Barn', type: 'ws_stable', iconType: 'HOUSE', category: 'BUILDINGS', x: -600.0, z: 400.0 },
  { id: 'val_ranch_windmill', name: 'Farm Windmill', type: 'ws_windmill', iconType: 'PROP', category: 'PROPS', x: -610.0, z: 380.0 },
  { id: 'val_dakota_creek', name: 'Dakota Creek Crossing', type: 'ws_river_water', iconType: 'LAKE', category: 'NATURE', x: -500.0, z: 245.0 },
  { id: 'val_heartlands_ridge', name: 'Heartlands Ridge Lookout', type: 'ws_rocky_path', iconType: 'WAYPOINT', category: 'NATURE', x: -590.0, z: 300.0 },
  { id: 'val_downes_homestead', name: 'Downes Crop Farm & Homestead', type: 'ws_cabin', iconType: 'HOUSE', category: 'BUILDINGS', x: -650.0, z: 260.0 },
  { id: 'val_horse_corral', name: 'Heartlands Horse Breeding Corral', type: 'ws_corral', iconType: 'HOUSE', category: 'BUILDINGS', x: -360.0, z: 440.0 },
  { id: 'val_sawmill', name: 'Timber Sawmill & Woodcutter Cabin', type: 'ws_sawmill', iconType: 'SHOP', category: 'BUILDINGS', x: -350.0, z: 180.0 },
  { id: 'val_ridge_outpost', name: 'Travelers Ridge Outlook Camp', type: 'ws_camp', iconType: 'WAYPOINT', category: 'SERVICES', x: -620.0, z: 490.0 },
  { id: 'val_calibans_seat', name: 'Calibans Seat Sandstone Ridge', type: 'ws_rocky_path', iconType: 'WAYPOINT', category: 'NATURE', x: -620.0, z: 200.0 },

  // Cumberland Wilderness (reconciled to rendered CumberlandFallsLayout X[-165..-85], Z[5..33])
  { id: 'cum_waterfall', name: 'Cumberland Falls', type: 'ws_waterfall_mesh', iconType: 'WATERFALL', category: 'NATURE', x: -120.0, z: 18.0 },
  { id: 'cum_river', name: 'Dakota Riverbed', type: 'ws_river_water', iconType: 'LAKE', category: 'NATURE', x: -100.0, z: 19.0 },
  { id: 'cum_rapids', name: 'River Rapids', type: 'ws_rapids', iconType: 'WATERFALL', category: 'NATURE', x: -123.5, z: 18.0 },

  // --- RHODES TOWN & FARMS ---
  { id: 'rho_saloon', name: 'Rhodes Parlour House', type: 'rhodes_saloon', iconType: 'SALOON', category: 'BUILDINGS', x: -110.0, z: -60.0 },
  { id: 'rho_bank', name: 'Bank of Rhodes', type: 'rhodes_bank', iconType: 'BANK', category: 'BUILDINGS', x: -110.0, z: -48.0 },
  { id: 'rho_store', name: 'Rhodes General Store', type: 'rhodes_store', iconType: 'SHOP', category: 'BUILDINGS', x: -125.0, z: -60.0 },
  { id: 'rho_gunsmith', name: 'Rhodes Gunsmith', type: 'rhodes_gunsmith', iconType: 'GUNSMITH', category: 'BUILDINGS', x: -95.0, z: -60.0 },
  { id: 'rho_sheriff', name: 'Rhodes Sheriff', type: 'rhodes_sheriff', iconType: 'SHERIFF', category: 'BUILDINGS', x: -125.0, z: -48.0 },
  { id: 'rho_church', name: 'Rhodes Church', type: 'rhodes_church', iconType: 'CHURCH', category: 'BUILDINGS', x: -60.0, z: -58.0 },
  { id: 'rho_station', name: 'Rhodes Train Station', type: 'rhodes_station', iconType: 'STATION', category: 'BUILDINGS', x: -145.0, z: -60.0 },
  { id: 'rho_butcher', name: 'Rhodes Butcher', type: 'rhodes_butcher', iconType: 'BUTCHER', category: 'BUILDINGS', x: -95.0, z: -48.0 },
  { id: 'rho_barn', name: 'Scarlett Red Barn', type: 'rhodes_barn', iconType: 'HOUSE', category: 'BUILDINGS', x: -110.0, z: -135.0 },

  // --- JAPANESE SUBURBS (NERIMA) ---
  { id: 'jp_school', name: 'High School Gymnasium', type: 'jp_school_gym', iconType: 'SCHOOL', category: 'BUILDINGS', x: 120.0, z: 105.0 },
  { id: 'jp_shop1', name: 'Conbini Convenience Store', type: 'jp_conbini', iconType: 'SHOP', category: 'BUILDINGS', x: 42.0, z: 78.0 },
  { id: 'jp_shop2', name: 'Ramen Shop', type: 'jp_ramen_shop', iconType: 'SHOP', category: 'BUILDINGS', x: 118.0, z: 82.0 },
  { id: 'jp_bakery', name: 'Bakery Shop', type: 'jp_bakery', iconType: 'SHOP', category: 'BUILDINGS', x: 125.0, z: 82.0 },
  { id: 'jp_park', name: 'Neighborhood Park', type: 'jp_swing', iconType: 'PARK', category: 'EXPLORATION', x: 85.0, z: 76.0 },
  { id: 'jp_slide', name: 'Playground Slide', type: 'jp_slide', iconType: 'PLAYGROUND', category: 'EXPLORATION', x: 83.5, z: 76.0 },
  { id: 'jp_nobi', name: 'Nobi Family House', type: 'jp_nobi_house', iconType: 'HOUSE', category: 'BUILDINGS', x: 55.0, z: 78.0 },
  { id: 'jp_corner_house', name: 'Corner House', type: 'jp_corner_house', iconType: 'HOUSE', category: 'BUILDINGS', x: 95.0, z: 110.0 },
  { id: 'jp_narrow_house', name: 'Narrow Urban House', type: 'jp_narrow_house', iconType: 'HOUSE', category: 'BUILDINGS', x: 105.0, z: 110.0 },
  { id: 'jp_traditional', name: 'Traditional Wood House', type: 'jp_traditional_house', iconType: 'HOUSE', category: 'BUILDINGS', x: 115.0, z: 110.0 },
  { id: 'jp_sakura1', name: 'Sakura Cherry Blossom', type: 'jp_sakura', iconType: 'TREE', category: 'NATURE', x: 98.0, z: 85.0 },
  { id: 'jp_mailbox', name: 'Red Japanese Mailbox', type: 'jp_mailbox', iconType: 'MAILBOX', category: 'PROPS', x: 108.0, z: 82.0 },
  { id: 'jp_mirror', name: 'Road Convex Mirror', type: 'jp_street_mirror', iconType: 'MIRROR', category: 'PROPS', x: 112.0, z: 85.0 },

  // --- SAINT DENIS CITY ---
  { id: 'sd_townhall', name: 'Saint Denis Town Hall', type: 'sd_townhall', iconType: 'SHERIFF', category: 'BUILDINGS', x: 50.0, z: 310.0 },
  { id: 'sd_cathedral', name: 'Saint Denis Cathedral', type: 'sd_cathedral', iconType: 'CHURCH', category: 'BUILDINGS', x: 90.0, z: 350.0 },
  { id: 'sd_market', name: 'Saint Denis Market', type: 'sd_market', iconType: 'SHOP', category: 'BUILDINGS', x: 110.0, z: 350.0 },
  { id: 'sd_mansion_dist', name: 'Mansion District', type: 'sd_mansion', iconType: 'MANSION', category: 'BUILDINGS', x: -30.0, z: 300.0 },
  { id: 'sd_slums', name: 'Saint Francis Slums', type: 'sd_slums', iconType: 'HOUSE', category: 'BUILDINGS', x: -20.0, z: 400.0 },
  { id: 'sd_industrial', name: 'Industrial District & Factory', type: 'sd_factory', iconType: 'FACTORY', category: 'BUILDINGS', x: 50.0, z: 430.0 },
  { id: 'sd_docks', name: 'Lannahechee Docks', type: 'sd_dock', iconType: 'DOCK', category: 'BUILDINGS', x: 50.0, z: 500.0 },
  { id: 'sd_tram', name: 'Saint Denis City Tram', type: 'sd_tram', iconType: 'VEHICLE', category: 'PROPS', x: 35.0, z: 345.0 },

  // --- GHOST OF TSUSHIMA REGION ---
  { id: 'tsu_omi_village', name: 'Omi Village Center', type: 'tsu_village', iconType: 'HOUSE', category: 'BUILDINGS', x: 350.0, z: 100.0 },
  { id: 'tsu_sakai_estate', name: 'Sakai Estate', type: 'tsu_estate', iconType: 'MANSION', category: 'BUILDINGS', x: 360.0, z: 20.0 },
  { id: 'tsu_dojo', name: 'Training Dojo', type: 'tsu_dojo', iconType: 'SCHOOL', category: 'BUILDINGS', x: 380.0, z: 20.0 },
  { id: 'tsu_hot_spring', name: 'Omi Hot Spring', type: 'tsu_hot_spring', iconType: 'HOT_SPRING', category: 'EXPLORATION', x: 330.0, z: 160.0 },
  { id: 'tsu_bamboo_strike', name: 'Bamboo Strike Stand', type: 'tsu_bamboo_strike', iconType: 'BAMBOO_STRIKE', category: 'EXPLORATION', x: 310.0, z: 130.0 },
  { id: 'tsu_haiku', name: 'Haiku Viewpoint', type: 'tsu_haiku', iconType: 'HAIKU', category: 'EXPLORATION', x: 360.0, z: 170.0 },
  { id: 'tsu_lake_omi', name: 'Lake Omi Pier', type: 'tsu_lake', iconType: 'LAKE', category: 'NATURE', x: 380.0, z: 140.0 },
  { id: 'tsu_mountain_shrine', name: 'Mountain Shrine', type: 'tsu_shrine', iconType: 'SHRINE', category: 'EXPLORATION', x: 430.0, z: 70.0 },
  { id: 'tsu_inari_shrine', name: 'Inari Shrine Altar', type: 'tsu_shrine', iconType: 'SHRINE', category: 'EXPLORATION', x: 270.0, z: 130.0 },
  { id: 'tsu_fox_den', name: 'Guiding Fox Den', type: 'tsu_fox', iconType: 'ANIMAL', category: 'NATURE', x: 255.0, z: 112.0 },
  { id: 'tsu_coastal_cliffs', name: 'Coastal Cliffs Overlook', type: 'tsu_coast', iconType: 'VIEWPOINT', category: 'EXPLORATION', x: 460.0, z: 140.0 },
  { id: 'tsu_bandit_camp', name: 'Bandit Outpost Camp', type: 'tsu_camp', iconType: 'CAMP', category: 'EXPLORATION', x: 410.0, z: 160.0 },
  { id: 'tsu_torii_1', name: 'Forest Torii Gate', type: 'tsu_torii', iconType: 'SHRINE', category: 'EXPLORATION', x: 245.0, z: 97.0 },

  // --- FREE FIRE OUTPOST ---
  { id: 'ff_watchtower', name: 'Peak Watchtower', type: 'ff_watchtower', iconType: 'VIEWPOINT', category: 'EXPLORATION', x: 85.0, z: 52.0 },
  { id: 'ff_hangar', name: 'Outpost Hangar', type: 'ff_hangar', iconType: 'FACTORY', category: 'BUILDINGS', x: 50.0, z: -40.0 },
  { id: 'ff_factory', name: 'Factory Depot', type: 'ff_factory', iconType: 'FACTORY', category: 'BUILDINGS', x: 70.0, z: 40.0 },
  // Note: ff_bunker and ff_clocktower have no matching rendered mesh in FreeFireLayout; preserved pending M07 audit.
  { id: 'ff_bunker', name: 'Command Bunker', type: 'ff_bunker', iconType: 'HOUSE', category: 'BUILDINGS', x: 55.0, z: -60.0 },
  { id: 'ff_clocktower', name: 'Clocktower Spire', type: 'ff_clock', iconType: 'STATION', category: 'BUILDINGS', x: 30.0, z: -70.0 },

  // --- CENTRAL VILLAGE ---
  { id: 'vil_house1', name: 'Village Residence A', type: 'house', iconType: 'HOUSE', category: 'BUILDINGS', x: -10.0, z: 10.0 },
  { id: 'vil_house2', name: 'Village Residence B', type: 'house', iconType: 'HOUSE', category: 'BUILDINGS', x: 10.0, z: 10.0 },
  { id: 'vil_shop', name: 'Village Craft Shop', type: 'village_shop', iconType: 'SHOP', category: 'BUILDINGS', x: -20.0, z: -10.0 },
  { id: 'vil_hall', name: 'Village Central Hall', type: 'central_building', iconType: 'HOUSE', category: 'BUILDINGS', x: 0.0, z: 0.0 },
  { id: 'vil_well', name: 'Decorative Water Well', type: 'decorative_well', iconType: 'WELL', category: 'PROPS', x: 12.0, z: -12.0 },

  // --- BRIDGES OF THE WORLD ---
  { id: 'bridge_rhodes_sd', name: 'Rhodes to Saint Denis Highway Bridge', type: 'bridge_rhodes_sd', iconType: 'BRIDGE', category: 'BRIDGES', x: -30.0, z: 57.5 },
  { id: 'bridge_village', name: 'Village Arch Bridge', type: 'bridge_village', iconType: 'BRIDGE', category: 'BRIDGES', x: -22.9, z: -22.9 },
  { id: 'bridge_tsushima', name: 'Tsushima River Bridge', type: 'bridge_tsushima', iconType: 'BRIDGE', category: 'BRIDGES', x: 365.0, z: 120.0 },
  { id: 'bridge_cumberland', name: 'Dakota Creek Log Bridge', type: 'bridge_cumberland', iconType: 'BRIDGE', category: 'BRIDGES', x: -500.0, z: 245.0 },
  { id: 'bridge_nerima_1', name: 'Nerima West Canal Bridge', type: 'bridge_nerima_1', iconType: 'BRIDGE', category: 'BRIDGES', x: 90.0, z: 70.0 },
  { id: 'bridge_nerima_2', name: 'Nerima East Canal Bridge', type: 'bridge_nerima_2', iconType: 'BRIDGE', category: 'BRIDGES', x: 125.0, z: 70.0 }
];

export const STATIC_ROADS = [
  // 1. Valentine to Rhodes (Main Connection)
  {
    id: 'road_val_to_rho',
    type: 'main',
    width: 6,
    points: [
      { x: WORLD_COORDINATES.VALENTINE.CENTER.x, z: WORLD_COORDINATES.VALENTINE.CENTER.z },
      { x: -300, z: 140 },
      { x: WORLD_COORDINATES.RHODES.CENTER.x, z: WORLD_COORDINATES.RHODES.CENTER.z }
    ]
  },
  // 2. Valentine to Cumberland Falls
  {
    id: 'road_val_to_cum',
    type: 'main',
    width: 6,
    points: [
      { x: WORLD_COORDINATES.VALENTINE.CENTER.x, z: WORLD_COORDINATES.VALENTINE.CENTER.z },
      { x: -310, z: 100 },
      { x: WORLD_COORDINATES.CUMBERLAND_FALLS.CENTER.x, z: WORLD_COORDINATES.CUMBERLAND_FALLS.CENTER.z }
    ]
  },
  // 3. Cumberland Falls to Rhodes
  {
    id: 'road_cum_to_rho',
    type: 'main',
    width: 6,
    points: [
      { x: WORLD_COORDINATES.CUMBERLAND_FALLS.CENTER.x, z: WORLD_COORDINATES.CUMBERLAND_FALLS.CENTER.z },
      { x: WORLD_COORDINATES.RHODES.CENTER.x, z: WORLD_COORDINATES.RHODES.CENTER.z }
    ]
  },
  // 4. Rhodes to FreeFire Outpost
  {
    id: 'road_rho_to_outpost',
    type: 'main',
    width: 6,
    points: [
      { x: WORLD_COORDINATES.RHODES.CENTER.x, z: WORLD_COORDINATES.RHODES.CENTER.z },
      { x: WORLD_COORDINATES.FREEFIRE_OUTPOST.CENTER.x, z: WORLD_COORDINATES.FREEFIRE_OUTPOST.CENTER.z }
    ]
  },
  // 5. FreeFire Outpost to Nerima Suburbs
  {
    id: 'road_outpost_to_nerima',
    type: 'main',
    width: 6,
    points: [
      { x: WORLD_COORDINATES.FREEFIRE_OUTPOST.CENTER.x, z: WORLD_COORDINATES.FREEFIRE_OUTPOST.CENTER.z },
      { x: WORLD_COORDINATES.JAPANESE_SUBURBS.CENTER.x, z: WORLD_COORDINATES.JAPANESE_SUBURBS.CENTER.z }
    ]
  },
  // 6. Nerima to Tsushima
  {
    id: 'road_nerima_to_tsu',
    type: 'main',
    width: 6,
    points: [
      { x: WORLD_COORDINATES.JAPANESE_SUBURBS.CENTER.x, z: WORLD_COORDINATES.JAPANESE_SUBURBS.CENTER.z },
      { x: WORLD_COORDINATES.TSUSHIMA.CENTER.x, z: WORLD_COORDINATES.TSUSHIMA.CENTER.z }
    ]
  },
  // 7. Nerima to Saint Denis
  {
    id: 'road_nerima_to_sd',
    type: 'main',
    width: 6,
    points: [
      { x: WORLD_COORDINATES.JAPANESE_SUBURBS.CENTER.x, z: WORLD_COORDINATES.JAPANESE_SUBURBS.CENTER.z },
      { x: WORLD_COORDINATES.SAINT_DENIS.CENTER.x, z: WORLD_COORDINATES.SAINT_DENIS.CENTER.z }
    ]
  },
  // 8. Saint Denis to Rhodes
  {
    id: 'road_sd_to_rho',
    type: 'main',
    width: 6,
    points: [
      { x: WORLD_COORDINATES.SAINT_DENIS.CENTER.x, z: WORLD_COORDINATES.SAINT_DENIS.CENTER.z },
      { x: WORLD_COORDINATES.RHODES.CENTER.x, z: WORLD_COORDINATES.RHODES.CENTER.z }
    ]
  }
];
