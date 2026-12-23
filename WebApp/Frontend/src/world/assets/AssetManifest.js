import { AssetTypes, AssetSourceTypes } from './AssetTypes.js';

export const AssetManifest = [
  // --- Valentine / Western ---
  {
    assetId: 'ws_saloon',
    type: AssetTypes.BUILDING,
    source: { type: AssetSourceTypes.PROCEDURAL, componentId: 'ws_saloon' },
    collision: { type: 'hollow_box', width: 5.4, depth: 4.8, doorGapWidth: 2.2 },
    bounds: { radius: 6.0 },
    tags: ['interior', 'interactable', 'town'],
    biome: 'heartlands'
  },
  {
    assetId: 'ws_hotel',
    type: AssetTypes.BUILDING,
    source: { type: AssetSourceTypes.PROCEDURAL, componentId: 'ws_hotel' },
    collision: { type: 'hollow_box', width: 5.2, depth: 4.8, doorGapWidth: 2.0 },
    bounds: { radius: 6.0 },
    tags: ['interior', 'interactable', 'town'],
    biome: 'heartlands'
  },
  {
    assetId: 'ws_store',
    type: AssetTypes.BUILDING,
    source: { type: AssetSourceTypes.PROCEDURAL, componentId: 'ws_store' },
    collision: { type: 'hollow_box', width: 4.6, depth: 4.0, doorGapWidth: 1.8 },
    bounds: { radius: 5.0 },
    tags: ['interior', 'town'],
    biome: 'heartlands'
  },
  {
    assetId: 'ws_bank',
    type: AssetTypes.BUILDING,
    source: { type: AssetSourceTypes.PROCEDURAL, componentId: 'ws_bank' },
    collision: { type: 'hollow_box', width: 4.6, depth: 4.2, doorGapWidth: 1.8 },
    bounds: { radius: 5.0 },
    tags: ['interior', 'town'],
    biome: 'heartlands'
  },
  {
    assetId: 'ws_sheriff',
    type: AssetTypes.BUILDING,
    source: { type: AssetSourceTypes.PROCEDURAL, componentId: 'ws_sheriff' },
    collision: { type: 'hollow_box', width: 3.8, depth: 3.8, doorGapWidth: 1.6 },
    bounds: { radius: 4.0 },
    tags: ['interior', 'town'],
    biome: 'heartlands'
  },
  {
    assetId: 'ws_doctor',
    type: AssetTypes.BUILDING,
    source: { type: AssetSourceTypes.PROCEDURAL, componentId: 'ws_doctor' },
    collision: { type: 'hollow_box', width: 3.8, depth: 3.8, doorGapWidth: 1.6 },
    bounds: { radius: 4.0 },
    tags: ['interior', 'town'],
    biome: 'heartlands'
  },
  {
    assetId: 'ws_gunsmith',
    type: AssetTypes.BUILDING,
    source: { type: AssetSourceTypes.PROCEDURAL, componentId: 'ws_gunsmith' },
    collision: { type: 'hollow_box', width: 3.8, depth: 3.8, doorGapWidth: 1.6 },
    bounds: { radius: 4.0 },
    tags: ['interior', 'town'],
    biome: 'heartlands'
  },
  {
    assetId: 'ws_law',
    type: AssetTypes.BUILDING,
    source: { type: AssetSourceTypes.PROCEDURAL, componentId: 'ws_law' },
    collision: { type: 'hollow_box', width: 3.6, depth: 3.4, doorGapWidth: 1.6 },
    bounds: { radius: 4.0 },
    tags: ['interior', 'town'],
    biome: 'heartlands'
  },
  {
    assetId: 'ws_keanes_saloon',
    type: AssetTypes.BUILDING,
    source: { type: AssetSourceTypes.PROCEDURAL, componentId: 'ws_keanes_saloon' },
    collision: { type: 'hollow_box', width: 4.8, depth: 4.4, doorGapWidth: 1.8 },
    bounds: { radius: 5.0 },
    tags: ['interior', 'town'],
    biome: 'heartlands'
  },
  {
    assetId: 'ws_church',
    type: AssetTypes.BUILDING,
    source: { type: AssetSourceTypes.PROCEDURAL, componentId: 'ws_church' },
    collision: { type: 'hollow_box', width: 5.2, depth: 6.8, doorGapWidth: 2.0 },
    bounds: { radius: 6.0 },
    tags: ['interior', 'town'],
    biome: 'heartlands'
  },
  {
    assetId: 'ws_stable',
    type: AssetTypes.BUILDING,
    source: { type: AssetSourceTypes.PROCEDURAL, componentId: 'ws_stable' },
    collision: { type: 'hollow_box', width: 7.5, depth: 8.5, doorGapWidth: 3.2 },
    bounds: { radius: 8.0 },
    tags: ['interior', 'town'],
    biome: 'heartlands'
  },
  {
    assetId: 'ws_station',
    type: AssetTypes.BUILDING,
    source: { type: AssetSourceTypes.PROCEDURAL, componentId: 'ws_station' },
    collision: { type: 'hollow_box', width: 5.5, depth: 6.5, doorGapWidth: 2.0 },
    bounds: { radius: 6.0 },
    tags: ['interior', 'town'],
    biome: 'heartlands'
  },
  // --- Japanese ---
  {
    assetId: 'jp_house',
    type: AssetTypes.BUILDING,
    source: { type: AssetSourceTypes.PROCEDURAL, componentId: 'jp_house' },
    collision: { type: 'box', width: 6.5, depth: 5.5 },
    bounds: { radius: 5.0 },
    tags: ['town'],
    biome: 'suburbs'
  },
  {
    assetId: 'jp_school',
    type: AssetTypes.BUILDING,
    source: { type: AssetSourceTypes.PROCEDURAL, componentId: 'jp_school' },
    collision: { type: 'box', width: 28.5, depth: 12.5 },
    bounds: { radius: 18.0 },
    tags: ['town', 'landmark'],
    biome: 'suburbs'
  }
];
