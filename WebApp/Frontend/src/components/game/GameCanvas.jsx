import React, { useState, useRef, useEffect } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { Grid, OrbitControls, TransformControls } from '@react-three/drei';
import * as THREE from 'three';
import Environment from '../world/Environment';
import PlayerAvatarView from '../../rendering/player/PlayerAvatarView';
import { GameCommands } from '../../game/events/GameCommands';
import { useMultiplayer } from '../multiplayer/MultiplayerContext';
import { getTerrainHeight } from '../world/TerrainUtils';
import { WorldMapManager } from '../../core/map/WorldMapManager';
import { STATIC_LANDMARKS, STATIC_ROADS } from '../../core/map/StaticWorldData';
import LocationNotifier from '../ui/LocationNotifier';
import FullWorldMapModal from '../ui/FullWorldMapModal';
import StreamingDebugOverlay from '../streaming/StreamingDebugOverlay';
import RemotePlayersLayer from '../../rendering/RemotePlayersLayer';
import { EditorState } from '../../editor/EditorState';
import { EditorSelection } from '../../editor/EditorSelection';
import { EditorRuntime } from '../../editor/EditorRuntime';
import { useGameRuntime } from '../../game/GameRuntimeAdapter';
import { WORLD_COORDINATES, clampToPlayableBounds } from '../../core/map/WorldCoordinateConfig';
import { TransformEntityCommand } from '../../editor/EditorCommands';
import { PlaceEntityCommand } from '../../editor/EditorCommands';
import F3TelemetryOverlay from '../hud/F3TelemetryOverlay';
import { RenderProfilerComponent } from '../../performance/RenderProfiler';

const IS_DEV_MODE = false; // Set to true to re-enable the editor UI for development

// Import our beautiful stylized 3D low-poly components
import { House, VillageShop, CentralBuilding, DecorativeWell } from '../world/Buildings';
import { Tree, PineTree, PalmTree, Bush, DetailPatch, FallenLeaves, Pebbles, BroadleafFern, Mushrooms } from '../world/Vegetation';
import { WoodenFence, Lantern, Bench, Signpost, TrimmedHedge } from '../world/Props';
import { Rock } from '../world/Rocks';
import { WSSaloon, WSSheriff, WSStable, WSChurch, WSTrainStation, WSTrainTracks, WSTrainCar, WSWoodenSidewalk, WSLivestockPen, WSWindmill, WSHitchingPost, WSHotel, WSStore, WSBank, WSDoctor, WSGunsmith, WSLawOffice, WSKeanesSaloon, WSAuctionYard, WSTrough, WSHayStack, WSBarrel, WSCrate, WSWagon, WSLantern, WSBench, WSCart, WSHorse, WSCow, WSWaterfallMesh, WSRiverWater, WSRapids, WSWaterFoam, WSWetRocks, WSCliffPiece, WSLargeRock, WSMediumRock, WSSmallRock, WSRockShelf, WSDeadTree, WSFallenTree, WSRiverBush, WSDirtPath, WSRockyPath, WSTrailCrossing, WSCamp, WSTent, WSCampfire, WSTelegraphPole } from '../world/WesternAssets';
import { NobiHouse, CornerHouse, NarrowUrbanHouse, TraditionalWoodHouse, CarportHouse, SlopeHouse, OneStoryHouse, ModernHouse, RamenShop, ConbiniStore, BakeryShop, StreetMirror, JapaneseMailbox, GarbageStation, PlaygroundSlide, SwingSet, SakuraTree, SchoolGym, JapaneseStreetBlock, JapaneseCrosswalk, JapaneseCorner, JapaneseSidewalkTile } from '../world/JapaneseAssets';
import { MainRoadBlock, TJunctionBlock, FourWayIntersection, YJunctionBlock, DirtTrailBlock, ValentineMudRoad } from '../world/RoadAssets';
import { RhodesGeneralStore, RhodesGunsmith, RhodesBank, RhodesSaloon, RhodesButcher, RhodesSheriff, RhodesChurch, RhodesStation, RhodesHouse1, RhodesBarn } from '../world/RhodesAssets';

const AVAILABLE_ASSETS = [
  // --- JAPANESE HOUSES ---
  { id: 'jp_nobi_house', name: 'Nobi Family House', icon: '🏠', color: '#fef3c7', category: 'JAPANESE HOUSES' },
  { id: 'jp_corner_house', name: 'Corner House', icon: '🏡', color: '#b45309', category: 'JAPANESE HOUSES' },
  { id: 'jp_narrow_house', name: 'Narrow Urban House', icon: '🏬', color: '#e2e8f0', category: 'JAPANESE HOUSES' },
  { id: 'jp_traditional_house', name: 'Traditional Wood House', icon: '⛩️', color: '#451a03', category: 'JAPANESE HOUSES' },
  { id: 'jp_carport_house', name: 'Carport House', icon: '🚘', color: '#0f766e', category: 'JAPANESE HOUSES' },
  { id: 'jp_slope_house', name: 'Slope House', icon: '⛰️', color: '#fae8ff', category: 'JAPANESE HOUSES' },
  { id: 'jp_one_story_house', name: 'One Story Bungalow', icon: '🏡', color: '#0284c7', category: 'JAPANESE HOUSES' },
  { id: 'jp_modern_house', name: 'Modern Box House', icon: '🏢', color: '#334155', category: 'JAPANESE HOUSES' },

  // --- JAPANESE SHOPS ---
  { id: 'jp_ramen_shop', name: 'Ramen Shop', icon: '🍜', color: '#b91c1c', category: 'JAPANESE SHOPS' },
  { id: 'jp_conbini', name: 'Conbini Store', icon: '🏪', color: '#0284c7', category: 'JAPANESE SHOPS' },
  { id: 'jp_bakery', name: 'Bakery Shop', icon: '🍞', color: '#d97706', category: 'JAPANESE SHOPS' },

  // --- JAPANESE PROPS ---
  { id: 'jp_street_mirror', name: 'Road Convex Mirror', icon: '🪞', color: '#eab308', category: 'JAPANESE PROPS' },
  { id: 'jp_mailbox', name: 'Red Post Box', icon: '📮', color: '#dc2626', category: 'JAPANESE PROPS' },
  { id: 'jp_garbage', name: 'Garbage Net Spot', icon: '🗑️', color: '#0284c7', category: 'JAPANESE PROPS' },

  // --- JAPANESE PARK ---
  { id: 'jp_slide', name: 'Playground Slide', icon: '🛝', color: '#dc2626', category: 'JAPANESE PARK' },
  { id: 'jp_swing', name: 'Swing Set', icon: '🛞', color: '#0284c7', category: 'JAPANESE PARK' },
  { id: 'jp_sakura', name: 'Sakura Cherry Tree', icon: '🌸', color: '#f472b6', category: 'JAPANESE PARK' },
  { id: 'jp_school_gym', name: 'School Gymnasium', icon: '🏫', color: '#e2e8f0', category: 'JAPANESE PARK' },

  // --- MAIN ROADS ---
  { id: 'main_road', name: 'Wide Asphalt Road', icon: '🛣️', color: '#2d3748', category: 'MAIN ROADS' },
  { id: 't_junction', name: 'T-Junction Road', icon: '┳', color: '#2d3748', category: 'MAIN ROADS' },
  { id: 'four_way', name: '4-Way Intersection', icon: '╋', color: '#2d3748', category: 'MAIN ROADS' },
  { id: 'y_junction', name: 'Y-Junction Road', icon: '丫', color: '#2d3748', category: 'MAIN ROADS' },

  // --- RESIDENTIAL ROADS ---
  { id: 'jp_road', name: 'Suburban Lane', icon: '🛣️', color: '#334155', category: 'RESIDENTIAL ROADS' },
  { id: 'jp_corner', name: '90° Suburban Corner', icon: '┗', color: '#334155', category: 'RESIDENTIAL ROADS' },

  // --- NATURAL ROADS ---
  { id: 'dirt_trail', name: 'Countryside Dirt Trail', icon: '👣', color: '#9c8065', category: 'NATURAL ROADS' },

  // --- JAPANESE ROADS ---
  { id: 'jp_crosswalk', name: 'Japanese Crosswalk', icon: '🚸', color: '#1e293b', category: 'JAPANESE ROADS' },
  { id: 'jp_sidewalk', name: 'Sidewalk Segment', icon: '🧱', color: '#cbd5e1', category: 'JAPANESE ROADS' },

  // --- VALENTINE ROADS ---
  { id: 'val_mud_road', name: 'Valentine Mud Road', icon: '🐎', color: '#4c3228', category: 'VALENTINE ROADS' },

  // --- RHODES BUILDINGS ---
  { id: 'rhodes_store', name: 'Rhodes Parlor Store', icon: '🏪', color: '#881337', category: 'RHODES BUILDINGS' },
  { id: 'rhodes_gunsmith', name: 'Rhodes Gunsmith', icon: '🔫', color: '#3f2f25', category: 'RHODES BUILDINGS' },
  { id: 'rhodes_bank', name: 'Rhodes Bank', icon: '🏦', color: '#f1f5f9', category: 'RHODES BUILDINGS' },
  { id: 'rhodes_saloon', name: 'Rhodes Saloon', icon: '🍷', color: '#7c2d12', category: 'RHODES BUILDINGS' },
  { id: 'rhodes_butcher', name: 'Rhodes Butcher', icon: '🍖', color: '#d97706', category: 'RHODES BUILDINGS' },
  { id: 'rhodes_sheriff', name: 'Rhodes Sheriff Office', icon: '🤠', color: '#451a03', category: 'RHODES BUILDINGS' },
  { id: 'rhodes_church', name: 'Rhodes Church', icon: '⛪', color: '#f8fafc', category: 'RHODES BUILDINGS' },
  { id: 'rhodes_house', name: 'Rhodes Residence', icon: '🏠', color: '#b45309', category: 'RHODES BUILDINGS' },

  // --- RAILROAD ---
  { id: 'rhodes_station', name: 'Rhodes Train Station', icon: '🚉', color: '#7c2d12', category: 'RAILROAD' },

  // --- FARMS ---
  { id: 'rhodes_barn', name: 'Scarlett Red Barn', icon: '🛖', color: '#991b1b', category: 'FARMS' },

  // --- WESTERN BUILDINGS ---
  { id: 'ws_hotel', name: 'Saints Hotel', icon: '🏨', color: '#d6c6b0', category: 'WESTERN BUILDINGS' },
  { id: 'ws_saloon', name: 'Smithfields Saloon', icon: '🍻', color: '#5c3d2e', category: 'WESTERN BUILDINGS' },
  { id: 'ws_store', name: 'Worths Store', icon: '🛍️', color: '#3f6212', category: 'WESTERN BUILDINGS' },
  { id: 'ws_bank', name: 'Savings Bank', icon: '🏦', color: '#7f5a43', category: 'WESTERN BUILDINGS' },
  { id: 'ws_sheriff', name: 'Sheriff Office', icon: '🤠', color: '#7c2d12', category: 'WESTERN BUILDINGS' },
  { id: 'ws_doctor', name: 'Doctor Office', icon: '🏥', color: '#0f766e', category: 'WESTERN BUILDINGS' },
  { id: 'ws_gunsmith', name: 'Gunsmith Shop', icon: '🔫', color: '#451a03', category: 'WESTERN BUILDINGS' },
  { id: 'ws_law', name: 'Law Office', icon: '⚖️', color: '#334155', category: 'WESTERN BUILDINGS' },
  { id: 'ws_keanes_saloon', name: 'Keanes Saloon', icon: '🍷', color: '#7f1d1d', category: 'WESTERN BUILDINGS' },
  { id: 'ws_church', name: 'Valentine Church', icon: '⛪', color: '#f8fafc', category: 'WESTERN BUILDINGS' },
  { id: 'ws_stable', name: 'Livery Stable', icon: '🐴', color: '#7f1d1d', category: 'WESTERN BUILDINGS' },
  { id: 'ws_station', name: 'Train Station', icon: '🚉', color: '#b45309', category: 'WESTERN BUILDINGS' },

  // --- LIVESTOCK ---
  { id: 'ws_pen', name: 'Cattle Pen', icon: '🐂', color: '#3b2b1e', category: 'LIVESTOCK' },
  { id: 'ws_pen_horse', name: 'Horse Pen', icon: '🐎', color: '#3b2b1e', category: 'LIVESTOCK' },
  { id: 'ws_auction', name: 'Auction Yard', icon: '📢', color: '#78350f', category: 'LIVESTOCK' },
  { id: 'ws_hay', name: 'Hay Bale', icon: '🌾', color: '#eab308', category: 'LIVESTOCK' },
  { id: 'ws_trough', name: 'Water Trough', icon: '🪵', color: '#78350f', category: 'LIVESTOCK' },
  { id: 'ws_horse', name: 'Frontier Horse', icon: '🐴', color: '#512207', category: 'LIVESTOCK' },
  { id: 'ws_cow', name: 'Heartlands Cow', icon: '🐄', color: '#cbd5e1', category: 'LIVESTOCK' },

  // --- CUMBERLAND FALLS ---
  { id: 'ws_waterfall_mesh', name: 'Waterfall Shelf', icon: '🌊', color: '#e0f2fe', category: 'CUMBERLAND FALLS' },
  { id: 'ws_river_water', name: 'Dakota Riverbed', icon: '💧', color: '#0e7490', category: 'CUMBERLAND FALLS' },
  { id: 'ws_rapids', name: 'River Rapids', icon: '🫧', color: '#f8fafc', category: 'CUMBERLAND FALLS' },
  { id: 'ws_water_foam', name: 'Cascading Foam', icon: '☁️', color: '#ffffff', category: 'CUMBERLAND FALLS' },
  { id: 'ws_wet_rocks', name: 'Wet Cave Rocks', icon: '🪨', color: '#27272a', category: 'CUMBERLAND FALLS' },

  // --- ROCKS ---
  { id: 'ws_cliff_piece', name: 'Vertical Cliff', icon: '⛰️', color: '#3f4854', category: 'ROCKS' },
  { id: 'ws_large_rock', name: 'Large Boulder', icon: '🪨', color: '#525d6b', category: 'ROCKS' },
  { id: 'ws_medium_rock', name: 'Angular Rock', icon: '🪨', color: '#475569', category: 'ROCKS' },
  { id: 'ws_small_rock', name: 'River Gravel', icon: '🥚', color: '#64748b', category: 'ROCKS' },
  { id: 'ws_rock_shelf', name: 'Flat Rock Shelf', icon: '🧱', color: '#cbd5e1', category: 'ROCKS' },

  // --- NATURE ---
  { id: 'nature_tree', name: 'Pine Tree', icon: '🌲', color: '#165b33', category: 'NATURE' },
  { id: 'nature_bush', name: 'Wild Shrub', icon: '🌿', color: '#1b4332', category: 'NATURE' },
  { id: 'nature_grass', name: 'Prairie Grass', icon: '🌱', color: '#556b2f', category: 'NATURE' },
  { id: 'nature_rock', name: 'Heartlands Rock', icon: '🪨', color: '#475569', category: 'NATURE' },
  { id: 'nature_dead_tree', name: 'Dead Trunk', icon: '🪵', color: '#451a03', category: 'NATURE' },
  { id: 'nature_fallen_tree', name: 'Fallen Log', icon: '🪵', color: '#78350f', category: 'NATURE' },
  { id: 'nature_river_bush', name: 'Riverbank Bush', icon: '🌿', color: '#1b4332', category: 'NATURE' },

  // --- TRAIL ---
  { id: 'ws_dirt_path', name: 'Dirt Trail', icon: '🪵', color: '#d4b28c', category: 'TRAIL' },
  { id: 'ws_rocky_path', name: 'Rocky Path', icon: '🪨', color: '#9c8065', category: 'TRAIL' },
  { id: 'ws_trail_crossing', name: 'Trail Crossing', icon: '❌', color: '#8b7355', category: 'TRAIL' },

  // --- WILDERNESS ---
  { id: 'ws_camp', name: 'Campsite', icon: '⛺', color: '#7c2d12', category: 'WILDERNESS' },
  { id: 'ws_tent', name: 'Canvas Tent', icon: '🎪', color: '#cbd5e1', category: 'WILDERNESS' },
  { id: 'ws_campfire', name: 'Glowing Fire', icon: '🔥', color: '#f97316', category: 'WILDERNESS' },
  { id: 'ws_barrel', name: 'Wooden Barrel', icon: '🛢️', color: '#78350f', category: 'WILDERNESS' },
  { id: 'ws_crate', name: 'Wooden Crate', icon: '📦', color: '#b45309', category: 'WILDERNESS' },
  { id: 'ws_lantern', name: 'Glowing Lantern', icon: '💡', color: '#fef08a', category: 'WILDERNESS' },
  { id: 'ws_hitching', name: 'Hitching Post', icon: '💈', color: '#451a03', category: 'WILDERNESS' }
];

const ROAD_COLORS = [
  { hex: '#8B7355', name: 'Brown Dirt' },
  { hex: '#5c6370', name: 'Stone Grey' },
  { hex: '#edd6a6', name: 'Beach Sand' },
  { hex: '#1e3a1e', name: 'Forest Trail' }
];

// Selection Bounding Box Outline for custom placed objects
function SelectionOutline({ type }) {
  let size = [1.2, 1.2, 1.2];
  
  if (type === 'building' || type === 'small_mall') {
    size = [3.2, 3.2, 3.2];
  } else if (type === 'large_rock' || type === 'large_tree') {
    size = [2.0, 2.5, 2.0];
  } else if (type === 'bench' || type === 'fence' || type === 'modern_bench' || type === 'trimmed_hedge') {
    size = [1.7, 0.7, 0.55];
  } else if (type === 'lamp' || type === 'modern_street_lamp') {
    size = [0.4, 2.3, 0.4];
  } else if (type === 'flower' || type === 'bush' || type === 'broadleaf_fern') {
    size = [0.8, 0.6, 0.8];
  } else if (type === 'ground' || type === 'sand') {
    size = [2.2, 0.05, 2.2];
  } else if (type === 'house' || type === 'restaurant' || type === 'modern_shop' || type === 'modern_cafe_body') {
    size = [2.4, 1.8, 2.0];
  } else if (type === 'small_house' || type === 'modern_house') {
    size = [1.6, 1.3, 1.4];
  } else if (type === 'office_tower') {
    size = [2.4, 5.2, 2.4];
  } else if (type === 'apartment_body') {
    size = [2.2, 2.6, 2.0];
  } else if (type === 'fallen_leaves' || type === 'manhole_cover') {
    size = [0.6, 0.05, 0.6];
  } else if (type === 'pebbles' || type === 'mushrooms') {
    size = [0.35, 0.35, 0.35];
  } else if (type === 'sidewalk_segment') {
    size = [1.6, 0.1, 1.6];
  } else if (type === 'crosswalk_segment') {
    size = [2.3, 0.1, 1.9];
  } else if (type === 'parking_slot') {
    size = [1.6, 0.1, 2.3];
  } else if (type === 'drainage_grate') {
    size = [0.6, 0.05, 0.4];
  } else if (type === 'speed_breaker') {
    size = [1.9, 0.15, 0.45];
  }

  const offset = size[1] / 2;
  
  return (
    <mesh position={[0, offset - 0.02, 0]}>
      <boxGeometry args={size} />
      <meshBasicMaterial color="#a855f7" wireframe={true} transparent opacity={0.8} depthTest={true} />
    </mesh>
  );
}

// Low-poly model selector (renders both Village & Modern City assets)
function renderMesh(type, scale, color, id) {
  switch (type) {
    // --- VILLAGE ASSETS ---
    case 'tree':
      return <Tree id={id} position={[0, 0, 0]} scale={scale} />;
    case 'large_tree':
      return <Tree id={id} position={[0, 0, 0]} scale={[1.4, 1.7, 1.4]} />;
    case 'palm_tree':
      return <PalmTree position={[0, 0, 0]} scale={scale} />;
    case 'rock':
      return <Rock position={[0, 0, 0]} rotation={[0, 0, 0]} scale={scale} seed={4} />;
    case 'large_rock':
      return <Rock position={[0, 0, 0]} rotation={[0, 0, 0]} scale={[1.8, 2.0, 1.8]} seed={12} />;
    // --- JAPANESE SUBURBAN ASSETS ---
    case 'jp_nobi_house':
      return <NobiHouse position={[0, 0, 0]} />;
    case 'jp_corner_house':
      return <CornerHouse position={[0, 0, 0]} />;
    case 'jp_narrow_house':
      return <NarrowUrbanHouse position={[0, 0, 0]} />;
    case 'jp_traditional_house':
      return <TraditionalWoodHouse position={[0, 0, 0]} />;
    case 'jp_carport_house':
      return <CarportHouse position={[0, 0, 0]} />;
    case 'jp_slope_house':
      return <SlopeHouse position={[0, 0, 0]} />;
    case 'jp_one_story_house':
      return <OneStoryHouse position={[0, 0, 0]} />;
    case 'jp_modern_house':
      return <ModernHouse position={[0, 0, 0]} />;
    case 'jp_ramen_shop':
      return <RamenShop position={[0, 0, 0]} />;
    case 'jp_conbini':
      return <ConbiniStore position={[0, 0, 0]} />;
    case 'jp_bakery':
      return <BakeryShop position={[0, 0, 0]} />;
    case 'jp_street_mirror':
      return <StreetMirror position={[0, 0, 0]} />;
    case 'jp_mailbox':
      return <JapaneseMailbox position={[0, 0, 0]} />;
    case 'jp_garbage':
      return <GarbageStation position={[0, 0, 0]} />;
    case 'jp_slide':
      return <PlaygroundSlide position={[0, 0, 0]} />;
    case 'jp_swing':
      return <SwingSet position={[0, 0, 0]} />;
    case 'jp_sakura':
      return <SakuraTree position={[0, 0, 0]} />;
    case 'jp_school_gym':
      return <SchoolGym position={[0, 0, 0]} />;

    case 'rhodes_store':
      return <RhodesGeneralStore position={[0, 0, 0]} />;
    case 'rhodes_gunsmith':
      return <RhodesGunsmith position={[0, 0, 0]} />;
    case 'rhodes_bank':
      return <RhodesBank position={[0, 0, 0]} />;
    case 'rhodes_saloon':
      return <RhodesSaloon position={[0, 0, 0]} />;
    case 'rhodes_butcher':
      return <RhodesButcher position={[0, 0, 0]} />;
    case 'rhodes_sheriff':
      return <RhodesSheriff position={[0, 0, 0]} />;
    case 'rhodes_church':
      return <RhodesChurch position={[0, 0, 0]} />;
    case 'rhodes_station':
      return <RhodesStation position={[0, 0, 0]} />;
    case 'rhodes_house':
      return <RhodesHouse1 position={[0, 0, 0]} />;
    case 'rhodes_barn':
      return <RhodesBarn position={[0, 0, 0]} />;

    case 'jp_road':
      return <JapaneseStreetBlock position={[0, 0, 0]} />;
    case 'jp_crosswalk':
      return <JapaneseCrosswalk position={[0, 0, 0]} />;
    case 'jp_corner':
      return <JapaneseCorner position={[0, 0, 0]} />;
    case 'jp_sidewalk':
      return <JapaneseSidewalkTile position={[0, 0, 0]} />;
    case 'main_road':
      return <MainRoadBlock position={[0, 0, 0]} />;
    case 't_junction':
      return <TJunctionBlock position={[0, 0, 0]} />;
    case 'four_way':
      return <FourWayIntersection position={[0, 0, 0]} />;
    case 'y_junction':
      return <YJunctionBlock position={[0, 0, 0]} />;
    case 'dirt_trail':
      return <DirtTrailBlock position={[0, 0, 0]} />;
    case 'val_mud_road':
      return <ValentineMudRoad position={[0, 0, 0]} />;

    case 'house':
      return <House position={[0, 0, 0]} rotation={[0, 0, 0]} scale={scale} />;
    case 'small_house':
      return <House position={[0, 0, 0]} rotation={[0, 0, 0]} scale={[0.7, 0.7, 0.7]} wallColor="#f87171" />;
    case 'building':
      return <CentralBuilding position={[0, 0, 0]} rotation={[0, 0, 0]} scale={scale} />;
    case 'bench':
      return <Bench position={[0, 0, 0]} rotation={[0, 0, 0]} />;
    case 'lamp':
      return <Lantern position={[0, 0, 0]} />;
    case 'fence':
      return <WoodenFence position={[0, 0, 0]} rotation={[0, 0, 0]} />;
    case 'bush':
      return <Bush position={[0, 0, 0]} scale={scale} />;
    case 'flower':
      return <DetailPatch position={[0, 0, 0]} hasFlowers={true} flowerColor="#ec4899" />;
    case 'fallen_leaves':
      return <FallenLeaves position={[0, 0, 0]} />;
    case 'pebbles':
      return <Pebbles position={[0, 0, 0]} />;
    case 'broadleaf_fern':
      return <BroadleafFern position={[0, 0, 0]} />;
    case 'mushrooms':
      return <Mushrooms position={[0, 0, 0]} />;
    case 'trimmed_hedge':
      return <TrimmedHedge position={[0, 0, 0]} color={color} />;
    case 'sidewalk_segment':
      return (
        <group>
          <mesh position={[0, 0.03, 0]} receiveShadow castShadow>
            <boxGeometry args={[1.5, 0.06, 1.5]} />
            <meshStandardMaterial color={color || '#94a3b8'} roughness={0.7} flatShading={true} />
          </mesh>
          <mesh position={[0, 0.04, 0.7]} castShadow>
            <boxGeometry args={[1.5, 0.08, 0.1]} />
            <meshStandardMaterial color="#cbd5e1" roughness={0.8} />
          </mesh>
        </group>
      );
    case 'crosswalk_segment':
      return (
        <group>
          <mesh position={[0, 0.01, 0]} receiveShadow>
            <boxGeometry args={[2.2, 0.02, 1.8]} />
            <meshStandardMaterial color="#1e293b" roughness={0.95} />
          </mesh>
          <mesh position={[-0.6, 0.015, 0]}>
            <boxGeometry args={[0.2, 0.005, 1.6]} />
            <meshStandardMaterial color="#ffffff" roughness={0.9} />
          </mesh>
          <mesh position={[0, 0.015, 0]}>
            <boxGeometry args={[0.2, 0.005, 1.6]} />
            <meshStandardMaterial color="#ffffff" roughness={0.9} />
          </mesh>
          <mesh position={[0.6, 0.015, 0]}>
            <boxGeometry args={[0.2, 0.005, 1.6]} />
            <meshStandardMaterial color="#ffffff" roughness={0.9} />
          </mesh>
        </group>
      );
    case 'parking_slot':
      return (
        <group>
          <mesh position={[0, 0.01, 0]} receiveShadow>
            <boxGeometry args={[1.5, 0.02, 2.2]} />
            <meshStandardMaterial color="#334155" roughness={0.9} />
          </mesh>
          <mesh position={[-0.7, 0.015, 0]}>
            <boxGeometry args={[0.06, 0.005, 2.0]} />
            <meshStandardMaterial color="#ffffff" roughness={0.9} />
          </mesh>
          <mesh position={[0.7, 0.015, 0]}>
            <boxGeometry args={[0.06, 0.005, 2.0]} />
            <meshStandardMaterial color="#ffffff" roughness={0.9} />
          </mesh>
        </group>
      );
    case 'manhole_cover':
      return (
        <mesh position={[0, 0.02, 0]} receiveShadow>
          <cylinderGeometry args={[0.25, 0.25, 0.01, 8]} />
          <meshStandardMaterial color="#0f172a" metalness={0.8} roughness={0.4} />
        </mesh>
      );
    case 'drainage_grate':
      return (
        <mesh position={[0, 0.02, 0]} receiveShadow>
          <boxGeometry args={[0.5, 0.01, 0.3]} />
          <meshStandardMaterial color="#0f172a" metalness={0.9} roughness={0.3} />
        </mesh>
      );
    case 'speed_breaker':
      return (
        <group>
          <mesh position={[0, 0.04, 0]} castShadow receiveShadow>
            <boxGeometry args={[1.8, 0.06, 0.35]} />
            <meshStandardMaterial color="#fbbf24" roughness={0.7} flatShading={true} />
          </mesh>
          <mesh position={[0, 0.045, 0]}>
            <boxGeometry args={[1.82, 0.055, 0.08]} />
            <meshStandardMaterial color="#0f172a" roughness={0.8} />
          </mesh>
        </group>
      );
    
    case 'ground':
      return (
        <mesh position={[0, 0.01, 0]} receiveShadow>
          <cylinderGeometry args={[1.0, 1.0, 0.02, 16]} />
          <meshStandardMaterial color={color || "#22c55e"} roughness={0.85} flatShading={true} />
        </mesh>
      );
    case 'sand':
      return (
        <mesh position={[0, 0.01, 0]} receiveShadow>
          <cylinderGeometry args={[1.0, 1.0, 0.02, 16]} />
          <meshStandardMaterial color={color || "#edd6a6"} roughness={0.95} flatShading={true} />
        </mesh>
      );

    // --- MODERN CITY PREFAB GEOMETRIES ---
    case 'apartment_body':
      return (
        <group>
          {/* Main concrete body */}
          <mesh position={[0, 1.2, 0]} castShadow receiveShadow>
            <boxGeometry args={[2.0, 2.4, 1.8]} />
            <meshStandardMaterial color={color || '#f8fafc'} roughness={0.6} flatShading={true} />
          </mesh>
          {/* Concrete Balconies */}
          <mesh position={[0, 1.3, 0.95]} castShadow>
            <boxGeometry args={[1.6, 0.06, 0.35]} />
            <meshStandardMaterial color="#94a3b8" roughness={0.7} />
          </mesh>
          {/* Glass Railing */}
          <mesh position={[0, 1.48, 1.11]} castShadow>
            <boxGeometry args={[1.6, 0.3, 0.02]} />
            <meshStandardMaterial color="#38bdf8" transparent opacity={0.5} roughness={0.1} />
          </mesh>
        </group>
      );
    case 'apartment_roof':
      return (
        <group>
          <mesh position={[0, 0.05, 0]} castShadow receiveShadow>
            <boxGeometry args={[2.2, 0.1, 2.0]} />
            <meshStandardMaterial color={color || '#334155'} roughness={0.8} flatShading={true} />
          </mesh>
          {/* HVAC Ventilation Box */}
          <mesh position={[-0.5, 0.25, -0.4]} castShadow>
            <boxGeometry args={[0.4, 0.3, 0.4]} />
            <meshStandardMaterial color="#475569" roughness={0.5} metalness={0.8} />
          </mesh>
          {/* HVAC Fan cylinder */}
          <mesh position={[-0.5, 0.42, -0.4]}>
            <cylinderGeometry args={[0.15, 0.15, 0.05, 6]} />
            <meshStandardMaterial color="#0f172a" />
          </mesh>
          {/* Exhaust Pipe */}
          <mesh position={[0.6, 0.2, 0.5]} rotation={[0, 0, Math.PI / 2]} castShadow>
            <cylinderGeometry args={[0.04, 0.04, 0.4, 5]} />
            <meshStandardMaterial color="#475569" metalness={0.7} />
          </mesh>
        </group>
      );
    case 'apartment_door':
      return (
        <group>
          <mesh position={[0, 0, 0]} castShadow>
            <boxGeometry args={[0.5, 0.9, 0.05]} />
            <meshStandardMaterial color={color || '#0f172a'} roughness={0.9} flatShading={true} />
          </mesh>
          {/* Metallic Door handle bar */}
          <mesh position={[0.18, 0, 0.04]}>
            <cylinderGeometry args={[0.015, 0.015, 0.3, 4]} />
            <meshStandardMaterial color="#94a3b8" metalness={0.8} />
          </mesh>
        </group>
      );
    case 'apartment_window_01':
    case 'apartment_window_02':
      return (
        <group>
          <mesh position={[0, 0, 0]} castShadow>
            <boxGeometry args={[0.45, 0.7, 0.05]} />
            <meshStandardMaterial color={color || '#38bdf8'} roughness={0.1} emissive={color || '#38bdf8'} emissiveIntensity={0.2} />
          </mesh>
          {/* Window Frame trim */}
          <mesh position={[0, 0, -0.01]}>
            <boxGeometry args={[0.5, 0.75, 0.03]} />
            <meshStandardMaterial color="#1e293b" roughness={0.7} />
          </mesh>
        </group>
      );
    case 'modern_cafe_body':
      return (
        <group>
          <mesh position={[0, 0.65, 0]} castShadow receiveShadow>
            <boxGeometry args={[2.2, 1.3, 1.7]} />
            <meshStandardMaterial color={color || '#cbd5e1'} roughness={0.5} flatShading={true} />
          </mesh>
          {/* Outdoor dining table and chairs setup next to cafe side */}
          <group position={[1.6, 0.01, 0.2]} scale={[0.8, 0.8, 0.8]}>
            {/* Table */}
            <mesh position={[0, 0.35, 0]} castShadow>
              <cylinderGeometry args={[0.35, 0.35, 0.04, 8]} />
              <meshStandardMaterial color="#334155" roughness={0.7} />
            </mesh>
            <mesh position={[0, 0.16, 0]} castShadow>
              <cylinderGeometry args={[0.04, 0.04, 0.32, 5]} />
              <meshStandardMaterial color="#0f172a" metalness={0.7} />
            </mesh>
            {/* Chair Left */}
            <mesh position={[-0.45, 0.22, 0]} castShadow>
              <boxGeometry args={[0.2, 0.45, 0.2]} />
              <meshStandardMaterial color="#a16207" roughness={0.8} />
            </mesh>
            {/* Chair Right */}
            <mesh position={[0.45, 0.22, 0]} castShadow>
              <boxGeometry args={[0.2, 0.45, 0.2]} />
              <meshStandardMaterial color="#a16207" roughness={0.8} />
            </mesh>
          </group>
        </group>
      );
    case 'modern_cafe_roof':
      return (
        <mesh position={[0, 0.05, 0]} castShadow receiveShadow>
          <boxGeometry args={[2.4, 0.1, 1.9]} />
          <meshStandardMaterial color={color || '#334155'} roughness={0.7} flatShading={true} />
        </mesh>
      );
    case 'modern_cafe_door':
      return (
        <mesh position={[0, 0, 0]} castShadow>
          <boxGeometry args={[0.5, 0.9, 0.05]} />
          <meshStandardMaterial color={color || '#1e293b'} roughness={0.9} flatShading={true} />
        </mesh>
      );
    case 'modern_cafe_window':
      return (
        <group>
          <mesh position={[0, 0, 0]} castShadow>
            <boxGeometry args={[0.8, 0.8, 0.05]} />
            <meshStandardMaterial color={color || '#38bdf8'} roughness={0.1} emissive={color || '#38bdf8'} emissiveIntensity={0.2} />
          </mesh>
          {/* Vertical glass mullion line */}
          <mesh position={[0, 0, 0.03]}>
            <boxGeometry args={[0.04, 0.8, 0.01]} />
            <meshStandardMaterial color="#0f172a" />
          </mesh>
        </group>
      );
    case 'modern_cafe_sign':
      return (
        <mesh position={[0, 0, 0]} castShadow>
          <boxGeometry args={[0.7, 0.2, 0.05]} />
          <meshStandardMaterial color={color || '#fbbf24'} roughness={0.3} emissive={color || '#fbbf24'} emissiveIntensity={1.2} />
        </mesh>
      );
    case 'office_body':
      return (
        <group>
          <mesh position={[0, 1.8, 0]} castShadow receiveShadow>
            <boxGeometry args={[2.5, 3.6, 2.0]} />
            <meshStandardMaterial color={color || '#cbd5e1'} roughness={0.5} flatShading={true} />
          </mesh>
          {/* Side AC wall condenser details */}
          <mesh position={[-1.28, 2.8, -0.4]} scale={[0.25, 0.25, 0.35]} castShadow>
            <boxGeometry args={[1, 1, 1]} />
            <meshStandardMaterial color="#cbd5e1" roughness={0.4} />
          </mesh>
          <mesh position={[-1.28, 1.6, 0.4]} scale={[0.25, 0.25, 0.35]} castShadow>
            <boxGeometry args={[1, 1, 1]} />
            <meshStandardMaterial color="#cbd5e1" roughness={0.4} />
          </mesh>
        </group>
      );
    case 'office_glass':
      return (
        <mesh position={[0, 0, 0]} castShadow>
          <boxGeometry args={[1.8, 2.2, 0.05]} />
          <meshStandardMaterial color={color || '#0ea5e9'} roughness={0.1} metalness={0.9} emissive={color || '#0ea5e9'} emissiveIntensity={0.2} />
        </mesh>
      );
    case 'office_door':
      return (
        <mesh position={[0, 0, 0]} castShadow>
          <boxGeometry args={[0.8, 0.9, 0.05]} />
          <meshStandardMaterial color={color || '#334155'} roughness={0.8} flatShading={true} />
        </mesh>
      );

    // --- SIMPLE MODERN CITY ASSETS ---
    case 'modern_house':
      return (
        // Upgraded contemporary split-level layout (cedar wood panels + grey concrete blocks)
        <group>
          {/* Main concrete box */}
          <mesh position={[-0.35, 0.5, 0]} castShadow receiveShadow>
            <boxGeometry args={[1.0, 1.0, 1.2]} />
            <meshStandardMaterial color="#cbd5e1" roughness={0.5} flatShading={true} />
          </mesh>
          {/* Cedar wood block */}
          <mesh position={[0.35, 0.4, 0.05]} castShadow receiveShadow>
            <boxGeometry args={[0.85, 0.8, 1.15]} />
            <meshStandardMaterial color="#a16207" roughness={0.7} flatShading={true} />
          </mesh>
          {/* Slanted architectural canopy roof */}
          <mesh position={[0, 0.95, 0]} rotation={[0, 0, -0.05]} castShadow>
            <boxGeometry args={[1.8, 0.08, 1.35]} />
            <meshStandardMaterial color="#1e293b" roughness={0.7} />
          </mesh>
          {/* Floor-to-ceiling glass panel */}
          <mesh position={[0.35, 0.4, 0.63]}>
            <boxGeometry args={[0.55, 0.6, 0.02]} />
            <meshStandardMaterial color="#38bdf8" roughness={0.1} transparent opacity={0.6} />
          </mesh>
          {/* Front door */}
          <mesh position={[-0.4, 0.4, 0.61]} castShadow>
            <boxGeometry args={[0.35, 0.75, 0.04]} />
            <meshStandardMaterial color="#1e293b" />
          </mesh>
        </group>
      );
    case 'office_tower':
      return (
        <group>
          <mesh position={[0, 2.5, 0]} castShadow receiveShadow>
            <boxGeometry args={[2.2, 5.0, 2.2]} />
            <meshStandardMaterial color={color || '#94a3b8'} roughness={0.3} metalness={0.7} flatShading={true} />
          </mesh>
          <mesh position={[0, 2.5, 1.11]}>
            <boxGeometry args={[1.8, 4.4, 0.02]} />
            <meshStandardMaterial color="#38bdf8" roughness={0.1} emissive="#0ea5e9" emissiveIntensity={0.2} />
          </mesh>
        </group>
      );
    case 'modern_shop':
      return (
        <group>
          <mesh position={[0, 0.6, 0]} castShadow receiveShadow>
            <boxGeometry args={[2.0, 1.2, 1.6]} />
            <meshStandardMaterial color={color || '#e2e8f0'} roughness={0.5} flatShading={true} />
          </mesh>
          <mesh position={[0, 1.1, 0.95]} rotation={[0.1, 0, 0]} castShadow>
            <boxGeometry args={[2.2, 0.08, 0.4]} />
            <meshStandardMaterial color="#ef4444" roughness={0.7} />
          </mesh>
          <mesh position={[0, 0.5, 0.81]} castShadow>
            <boxGeometry args={[0.6, 0.9, 0.05]} />
            <meshStandardMaterial color="#1e293b" />
          </mesh>
        </group>
      );
    case 'restaurant':
      return (
        <group>
          <mesh position={[0, 0.7, 0]} castShadow receiveShadow>
            <boxGeometry args={[2.4, 1.4, 1.8]} />
            <meshStandardMaterial color={color || '#cbd5e1'} roughness={0.4} flatShading={true} />
          </mesh>
          <mesh position={[0, 1.45, 0]} castShadow>
            <boxGeometry args={[2.5, 0.1, 1.9]} />
            <meshStandardMaterial color="#b91c1c" roughness={0.6} />
          </mesh>
        </group>
      );
    case 'small_mall':
      return (
        <group>
          <mesh position={[0, 1.0, 0]} castShadow receiveShadow>
            <boxGeometry args={[3.2, 2.0, 2.8]} />
            <meshStandardMaterial color={color || '#94a3b8'} roughness={0.5} flatShading={true} />
          </mesh>
          <mesh position={[0, 2.05, 0]} castShadow>
            <boxGeometry args={[3.4, 0.1, 3.0]} />
            <meshStandardMaterial color="#475569" roughness={0.7} />
          </mesh>
        </group>
      );
    case 'modern_street_lamp':
      return (
        <group>
          <mesh position={[0, 1.1, 0]} castShadow>
            <boxGeometry args={[0.08, 2.2, 0.08]} />
            <meshStandardMaterial color={color || '#334155'} metalness={0.8} roughness={0.2} />
          </mesh>
          <mesh position={[0.2, 2.15, 0]} castShadow>
            <boxGeometry args={[0.4, 0.08, 0.08]} />
            <meshStandardMaterial color={color || '#334155'} metalness={0.8} />
          </mesh>
          <mesh position={[0.36, 2.05, 0]}>
            <boxGeometry args={[0.15, 0.1, 0.15]} />
            <meshStandardMaterial color="#fef08a" emissive="#fbbf24" emissiveIntensity={3.0} />
          </mesh>
        </group>
      );
    case 'modern_bench':
      return (
        <group>
          <mesh position={[0, 0.25, 0]} castShadow>
            <boxGeometry args={[1.4, 0.1, 0.45]} />
            <meshStandardMaterial color={color || '#cbd5e1'} roughness={0.5} />
          </mesh>
          <mesh position={[-0.55, 0.1, 0]} castShadow>
            <boxGeometry args={[0.1, 0.2, 0.4]} />
            <meshStandardMaterial color="#1e293b" metalness={0.8} />
          </mesh>
          <mesh position={[0.55, 0.1, 0]} castShadow>
            <boxGeometry args={[0.1, 0.2, 0.4]} />
            <meshStandardMaterial color="#1e293b" metalness={0.8} />
          </mesh>
        </group>
      );
    case 'city_planter':
      return (
        <group>
          <mesh position={[0, 0.2, 0]} castShadow receiveShadow>
            <boxGeometry args={[0.9, 0.4, 0.9]} />
            <meshStandardMaterial color={color || '#475569'} roughness={0.85} flatShading={true} />
          </mesh>
          <mesh position={[0, 0.38, 0]}>
            <boxGeometry args={[0.8, 0.05, 0.8]} />
            <meshStandardMaterial color="#451a03" roughness={0.9} />
          </mesh>
          <mesh position={[0, 0.85, 0]} castShadow>
            <cylinderGeometry args={[0.04, 0.04, 0.9, 5]} />
            <meshStandardMaterial color="#5c3d2e" roughness={0.9} />
          </mesh>
          <mesh position={[0, 1.45, 0]} castShadow>
            <dodecahedronGeometry args={[0.45, 0]} />
            <meshStandardMaterial color="#10b981" roughness={0.8} flatShading={true} />
          </mesh>
        </group>
      );
    case 'traffic_light':
      return (
        <group>
          <mesh position={[0, 1.0, 0]} castShadow>
            <cylinderGeometry args={[0.05, 0.05, 2.0, 5]} />
            <meshStandardMaterial color="#1e293b" metalness={0.7} />
          </mesh>
          <mesh position={[0, 1.85, 0.15]} castShadow>
            <boxGeometry args={[0.2, 0.5, 0.2]} />
            <meshStandardMaterial color="#0f172a" />
          </mesh>
          <mesh position={[0, 2.0, 0.26]}>
            <sphereGeometry args={[0.05, 8, 8]} />
            <meshStandardMaterial color="#ef4444" emissive="#ef4444" emissiveIntensity={1.5} />
          </mesh>
          <mesh position={[0, 1.85, 0.26]}>
            <sphereGeometry args={[0.05, 8, 8]} />
            <meshStandardMaterial color="#f59e0b" emissive="#f59e0b" emissiveIntensity={0.2} />
          </mesh>
          <mesh position={[0, 1.7, 0.26]}>
            <sphereGeometry args={[0.05, 8, 8]} />
            <meshStandardMaterial color="#22c55e" emissive="#22c55e" emissiveIntensity={0.2} />
          </mesh>
        </group>
      );
    case 'traffic_sign':
      return (
        <group>
          <mesh position={[0, 0.9, 0]} castShadow>
            <cylinderGeometry args={[0.03, 0.03, 1.8, 5]} />
            <meshStandardMaterial color="#64748b" metalness={0.7} />
          </mesh>
          <mesh position={[0, 1.65, 0.04]} rotation={[0, 0, Math.PI / 8]} castShadow>
            <cylinderGeometry args={[0.22, 0.22, 0.02, 8]} />
            <meshStandardMaterial color="#b91c1c" roughness={0.5} />
          </mesh>
        </group>
      );
    case 'bus_stop':
      return (
        <group>
          <mesh position={[0, 0.8, -0.3]} castShadow>
            <boxGeometry args={[1.5, 1.4, 0.05]} />
            <meshStandardMaterial color="#38bdf8" transparent opacity={0.6} roughness={0.1} />
          </mesh>
          <mesh position={[-0.75, 0.7, -0.3]} castShadow>
            <boxGeometry args={[0.08, 1.4, 0.08]} />
            <meshStandardMaterial color="#1e293b" metalness={0.8} />
          </mesh>
          <mesh position={[0.75, 0.7, -0.3]} castShadow>
            <boxGeometry args={[0.08, 1.4, 0.08]} />
            <meshStandardMaterial color="#1e293b" metalness={0.8} />
          </mesh>
          <mesh position={[0, 1.42, 0]} castShadow>
            <boxGeometry args={[1.7, 0.05, 0.8]} />
            <meshStandardMaterial color="#334155" roughness={0.7} />
          </mesh>
        </group>
      );
    case 'parking_sign':
      return (
        <group>
          <mesh position={[0, 0.8, 0]} castShadow>
            <cylinderGeometry args={[0.03, 0.03, 1.6, 5]} />
            <meshStandardMaterial color="#64748b" metalness={0.7} />
          </mesh>
          <mesh position={[0, 1.5, 0.04]} castShadow>
            <boxGeometry args={[0.25, 0.25, 0.02]} />
            <meshStandardMaterial color="#1d4ed8" roughness={0.4} />
          </mesh>
        </group>
      );
    case 'trash_bin':
      return (
        <mesh position={[0, 0.25, 0]} castShadow>
          <cylinderGeometry args={[0.15, 0.15, 0.5, 8]} />
          <meshStandardMaterial color={color || '#334155'} roughness={0.7} />
        </mesh>
      );
    case 'bollard':
      return (
        <mesh position={[0, 0.25, 0]} castShadow>
          <cylinderGeometry args={[0.08, 0.08, 0.5, 6]} />
          <meshStandardMaterial color={color || '#f59e0b'} roughness={0.4} />
        </mesh>
      );
    case 'bike_stand':
      return (
        <group>
          <mesh position={[0, 0.3, 0]} rotation={[0, 0, Math.PI / 2]} castShadow>
            <torusGeometry args={[0.25, 0.03, 8, 24, Math.PI]} />
            <meshStandardMaterial color={color || '#cbd5e1'} metalness={0.8} roughness={0.2} />
          </mesh>
        </group>
      );
    case 'modern_tree':
      return (
        <group>
          <mesh position={[0, 0.7, 0]} castShadow>
            <cylinderGeometry args={[0.08, 0.12, 1.4, 5]} />
            <meshStandardMaterial color="#5c3d2e" roughness={0.9} />
          </mesh>
          <mesh position={[0, 1.7, 0]} castShadow>
            <boxGeometry args={[0.9, 0.9, 0.9]} />
            <meshStandardMaterial color="#10b981" roughness={0.85} flatShading={true} />
          </mesh>
        </group>
      );
    case 'decorative_tree':
      return (
        <group>
          <mesh position={[0, 0.5, 0]} castShadow>
            <cylinderGeometry args={[0.05, 0.08, 1.0, 5]} />
            <meshStandardMaterial color="#5c3d2e" roughness={0.9} />
          </mesh>
          <mesh position={[0, 1.2, 0]} castShadow>
            <sphereGeometry args={[0.42, 6, 6]} />
            <meshStandardMaterial color="#059669" roughness={0.7} flatShading={true} />
          </mesh>
        </group>
      );
    case 'flower_bed':
      return (
        <group>
          <mesh position={[0, 0.05, 0]} castShadow receiveShadow>
            <boxGeometry args={[1.4, 0.1, 0.8]} />
            <meshStandardMaterial color="#475569" roughness={0.9} />
          </mesh>
          <mesh position={[-0.4, 0.12, 0]}>
            <sphereGeometry args={[0.08, 4, 4]} />
            <meshStandardMaterial color="#ec4899" />
          </mesh>
          <mesh position={[0.4, 0.12, 0]}>
            <sphereGeometry args={[0.08, 4, 4]} />
            <meshStandardMaterial color="#fbbf24" />
          </mesh>
        </group>
      );
    case 'billboard':
      return (
        <group>
          <mesh position={[0, 0.7, 0]} castShadow>
            <boxGeometry args={[0.08, 1.4, 0.08]} />
            <meshStandardMaterial color="#334155" metalness={0.7} />
          </mesh>
          <mesh position={[0, 1.6, 0]} castShadow>
            <boxGeometry args={[0.05, 0.8, 1.4]} />
            <meshStandardMaterial color="#1e293b" roughness={0.4} />
          </mesh>
        </group>
      );
    case 'sign_board':
      return (
        <group>
          <mesh position={[0, 0.5, 0]} castShadow>
            <boxGeometry args={[0.06, 1.0, 0.06]} />
            <meshStandardMaterial color="#78350f" roughness={0.9} />
          </mesh>
          <mesh position={[0, 0.95, 0]} castShadow>
            <boxGeometry args={[0.04, 0.35, 0.7]} />
            <meshStandardMaterial color="#a16207" roughness={0.8} />
          </mesh>
        </group>
      );
    case 'fountain':
      return (
        <group>
          <mesh position={[0, 0.15, 0]} castShadow receiveShadow>
            <cylinderGeometry args={[1.0, 1.05, 0.3, 8]} />
            <meshStandardMaterial color="#94a3b8" roughness={0.95} flatShading={true} />
          </mesh>
          <mesh position={[0, 0.45, 0]} castShadow>
            <cylinderGeometry args={[0.5, 0.55, 0.3, 8]} />
            <meshStandardMaterial color="#64748b" roughness={0.95} flatShading={true} />
          </mesh>
          <mesh position={[0, 0.5, 0]}>
            <cylinderGeometry args={[0.42, 0.42, 0.05, 8]} />
            <meshStandardMaterial color="#38bdf8" metalness={0.9} roughness={0.1} />
          </mesh>
        </group>
      );

    // --- WESTERN BUILDINGS ---
    case 'ws_hotel':
      return <WSHotel position={[0, 0, 0]} scale={scale} />;
    case 'ws_saloon':
      return <WSSaloon position={[0, 0, 0]} scale={scale} />;
    case 'ws_store':
      return <WSStore position={[0, 0, 0]} scale={scale} />;
    case 'ws_bank':
      return <WSBank position={[0, 0, 0]} scale={scale} />;
    case 'ws_sheriff':
      return <WSSheriff position={[0, 0, 0]} scale={scale} />;
    case 'ws_doctor':
      return <WSDoctor position={[0, 0, 0]} scale={scale} />;
    case 'ws_gunsmith':
      return <WSGunsmith position={[0, 0, 0]} scale={scale} />;
    case 'ws_law':
      return <WSLawOffice position={[0, 0, 0]} scale={scale} />;
    case 'ws_keanes_saloon':
      return <WSKeanesSaloon position={[0, 0, 0]} scale={scale} />;
    case 'ws_church':
      return <WSChurch position={[0, 0, 0]} scale={scale} />;
    case 'ws_stable':
      return <WSStable position={[0, 0, 0]} scale={scale} />;
    case 'ws_station':
      return <WSTrainStation position={[0, 0, 0]} scale={scale} />;

    // --- LIVESTOCK ---
    case 'ws_pen':
    case 'ws_pen_horse':
      return <WSLivestockPen position={[0, 0, 0]} scale={scale} />;
    case 'ws_auction':
      return <WSAuctionYard position={[0, 0, 0]} scale={scale} />;
    case 'ws_hay':
      return <WSHayStack position={[0, 0, 0]} scale={scale} />;
    case 'ws_trough':
      return <WSTrough position={[0, 0, 0]} scale={scale} />;
    case 'ws_horse':
      return <WSHorse position={[0, 0, 0]} scale={scale} />;
    case 'ws_cow':
      return <WSCow position={[0, 0, 0]} scale={scale} />;

    // --- STREET PROPS ---
    case 'ws_barrel':
      return <WSBarrel position={[0, 0, 0]} scale={scale} />;
    case 'ws_crate':
      return <WSCrate position={[0, 0, 0]} scale={scale} />;
    case 'ws_wagon':
      return <WSWagon position={[0, 0, 0]} scale={scale} />;
    case 'ws_hitching':
      return <WSHitchingPost position={[0, 0, 0]} scale={scale} />;
    case 'ws_lantern':
      return <WSLantern position={[0, 0, 0]} scale={scale} />;
    case 'ws_telegraph':
      return <WSTelegraphPole position={[0, 0, 0]} scale={scale} />;
    case 'ws_bench':
      return <WSBench position={[0, 0, 0]} scale={scale} />;
    case 'ws_cart':
      return <WSCart position={[0, 0, 0]} scale={scale} />;
    case 'ws_sidewalk':
      return <WSWoodenSidewalk position={[0, 0, 0]} scale={scale} />;

    // --- NATURE ---
    case 'nature_tree':
      return <PineTree position={[0, 0, 0]} scale={scale} />;
    case 'nature_bush':
      return (
        <mesh position={[0, 0.2, 0]} castShadow>
          <dodecahedronGeometry args={[0.3, 0]} />
          <meshStandardMaterial color="#1b4332" roughness={0.9} flatShading={true} />
        </mesh>
      );
    case 'nature_grass':
      return (
        <mesh position={[0, 0.1, 0]}>
          <coneGeometry args={[0.08, 0.3, 3]} />
          <meshStandardMaterial color="#556b2f" roughness={0.9} />
        </mesh>
      );
    case 'nature_rock':
      return <Rock position={[0, 0, 0]} scale={scale} seed={404} />;

    // --- CUMBERLAND FALLS ---
    case 'ws_waterfall_mesh':
      return <WSWaterfallMesh position={[0, 0, 0]} scale={scale} />;
    case 'ws_river_water':
      return <WSRiverWater position={[0, 0, 0]} scale={scale} />;
    case 'ws_rapids':
      return <WSRapids position={[0, 0, 0]} scale={scale} />;
    case 'ws_water_foam':
      return <WSWaterFoam position={[0, 0, 0]} scale={scale} />;
    case 'ws_wet_rocks':
      return <WSWetRocks position={[0, 0, 0]} scale={scale} />;

    // --- ROCKS ---
    case 'ws_cliff_piece':
      return <WSCliffPiece position={[0, 0, 0]} scale={scale} />;
    case 'ws_large_rock':
      return <WSLargeRock position={[0, 0, 0]} scale={scale} />;
    case 'ws_medium_rock':
      return <WSMediumRock position={[0, 0, 0]} scale={scale} />;
    case 'ws_small_rock':
      return <WSSmallRock position={[0, 0, 0]} scale={scale} />;
    case 'ws_rock_shelf':
      return <WSRockShelf position={[0, 0, 0]} scale={scale} />;

    // --- NATURE EXPANSIONS ---
    case 'nature_dead_tree':
      return <WSDeadTree position={[0, 0, 0]} scale={scale} />;
    case 'nature_fallen_tree':
      return <WSFallenTree position={[0, 0, 0]} scale={scale} />;
    case 'nature_river_bush':
      return <WSRiverBush position={[0, 0, 0]} scale={scale} />;

    // --- TRAIL ---
    case 'ws_dirt_path':
      return <WSDirtPath position={[0, 0, 0]} scale={scale} />;
    case 'ws_rocky_path':
      return <WSRockyPath position={[0, 0, 0]} scale={scale} />;
    case 'ws_trail_crossing':
      return <WSTrailCrossing position={[0, 0, 0]} scale={scale} />;

    // --- WILDERNESS ---
    case 'ws_camp':
      return <WSCamp position={[0, 0, 0]} scale={scale} />;
    case 'ws_tent':
      return <WSTent position={[0, 0, 0]} scale={scale} />;
    case 'ws_campfire':
      return <WSCampfire position={[0, 0, 0]} scale={scale} />;

    default:
      return (
        <mesh position={[0, 0.25, 0]} castShadow>
          <boxGeometry args={[0.5, 0.5, 0.5]} />
          <meshStandardMaterial color={color || "#a855f7"} />
        </mesh>
      );
  }
}

// Grounding Y coordinate system relative to the heightmap
const getGroundedPosition = (pos, type, lockHeight) => {
  if (!pos) return [0, 0, 0];
  if (!lockHeight) return pos; // respect custom height if unlocked
  const [x, y, z] = pos;
  const terrainY = getTerrainHeight(x, z);
  let offset = 0;
  
  // Custom offsets to sit perfectly on/in terrain
  if (type.includes('rock') || type === 'nature_rock' || type === 'ws_wet_rocks' || type === 'ws_cliff_piece') {
    offset = -0.15; // rock embedding
  } else if (type === 'ws_waterfall_mesh' || type === 'ws_river_water') {
    return pos; // keep relative
  } else if (type === 'ws_rapids') {
    offset = 0.02;
  } else if (type === 'ws_water_foam') {
    offset = 0.03;
  } else if (type.includes('path') || type.includes('crossing') || type.includes('sidewalk') || type.includes('road') || type.includes('junction') || type.includes('four_way') || type.includes('crosswalk') || type.includes('corner') || type.includes('trail')) {
    offset = 0.025; // raise slightly to prevent z-fighting
  } else if (type === 'ws_camp' || type === 'ws_campfire') {
    offset = 0.02;
  }
  
  return [x, terrainY + offset, z];
};

// Nested hierarchical placed object rendering node
function PlacedNode({
  obj,
  allObjects,
  onSelect,
  selectedObjectId,
  transformMode,
  orbitControlsRef,
  onUpdateTransform,
  editorTool,
  transformRef,
  lockHeight
}) {
  const groupRef = useRef();
  const isSelected = selectedObjectId === obj.id;
  
  // Find all children recursively nested inside this node
  const children = allObjects.filter(o => o.parentId === obj.id);

  // Ground position for rendering parent nodes
  const groundedPos = !obj.parentId ? getGroundedPosition(obj.position, obj.type, lockHeight) : obj.position;

  useEffect(() => {
    if (!isSelected || !transformRef.current) return;

    const controls = transformRef.current;
    const handleGizmoChange = () => {
      const target = groupRef.current;
      if (!target) return;
      
      const posEl = document.getElementById('selected-pos');
      const rotEl = document.getElementById('selected-rot');
      const scaleEl = document.getElementById('selected-scale');
      
      if (posEl) {
        if (obj.parentId) {
          posEl.innerText = `Local X: ${target.position.x.toFixed(1)} | Y: ${target.position.y.toFixed(1)} | Z: ${target.position.z.toFixed(1)}`;
        } else {
          posEl.innerText = `X: ${target.position.x.toFixed(1)} | Y: ${target.position.y.toFixed(1)} | Z: ${target.position.z.toFixed(1)}`;
        }
      }
      if (rotEl) {
        const degY = Math.round(target.rotation.y * (180 / Math.PI));
        rotEl.innerText = `Y: ${degY}°`;
      }
      if (scaleEl) {
        scaleEl.innerText = `${target.scale.x.toFixed(2)}`;
      }
    };

    controls.addEventListener('change', handleGizmoChange);
    return () => controls.removeEventListener('change', handleGizmoChange);
  }, [isSelected, transformMode, transformRef, obj.parentId]);

  const handlePointerDown = (e) => {
    if (editorTool === 'add_road') return;
    e.stopPropagation();
    onSelect(obj.id);
  };

  return (
    <>
      <group
        ref={groupRef}
        position={groundedPos}
        rotation={obj.rotation}
        scale={obj.scale}
        onPointerDown={handlePointerDown}
      >
        {obj.type !== 'group' && renderMesh(obj.type, [1, 1, 1], obj.color, obj.id)}
        {isSelected && <SelectionOutline type={obj.type} />}

        {/* Nest children recursively inside the parent's group coordinate matrix */}
        {children.map((child) => (
          <PlacedNode
            key={child.id}
            obj={child}
            allObjects={allObjects}
            onSelect={onSelect}
            selectedObjectId={selectedObjectId}
            transformMode={transformMode}
            orbitControlsRef={orbitControlsRef}
            onUpdateTransform={onUpdateTransform}
            editorTool={editorTool}
            transformRef={transformRef}
            lockHeight={lockHeight}
          />
        ))}
      </group>

      {/* Attach transform controls directly in local coordinate frame */}
      {isSelected && editorTool === 'select' && (
        <TransformControls
          ref={transformRef}
          object={groupRef}
          mode={transformMode}
          showY={!lockHeight}
          onPointerDown={() => {
            if (orbitControlsRef.current) orbitControlsRef.current.enabled = false;
          }}
          onPointerUp={() => {
            if (orbitControlsRef.current) orbitControlsRef.current.enabled = true;
            const target = groupRef.current;
            if (target) {
              let targetY = target.position.y;
              if (lockHeight) {
                const grounded = getGroundedPosition([target.position.x, target.position.y, target.position.z], obj.type, true);
                targetY = grounded[1];
              }
              onUpdateTransform(
                obj.id,
                [target.position.x, targetY, target.position.z],
                [target.rotation.x, target.rotation.y, target.rotation.z],
                [target.scale.x, target.scale.y, target.scale.z]
              );
            }
          }}
        />
      )}
    </>
  );
}

// Visual Road/Path renderer built from point coordinates
function RoadRender({ id, points, width, color, isSelected, onSelectRoad, editorTool }) {
  if (!points || points.length === 0) return null;

  return (
    <group onClick={(e) => {
      if (editorTool === 'add_road') return;
      e.stopPropagation();
      onSelectRoad(id);
    }}>
      {/* 1. Rounded Corner Joints */}
      {points.map((p, idx) => (
        <group key={`joint-${idx}`} position={[p[0], 0.111, p[2]]}>
          {/* Main Asphalt joint */}
          <mesh receiveShadow>
            <cylinderGeometry args={[width / 2, width / 2, 0.02, 16]} />
            <meshStandardMaterial color={color} roughness={0.9} flatShading={true} />
          </mesh>
          {/* Concrete joint base overlay */}
          <mesh position={[0, -0.015, 0]} receiveShadow>
            <cylinderGeometry args={[width / 2 + 0.7, width / 2 + 0.7, 0.05, 16]} />
            <meshStandardMaterial color="#94a3b8" roughness={0.7} flatShading={true} />
          </mesh>
        </group>
      ))}

      {/* 2. Connected Segments */}
      {points.map((p, idx) => {
        if (idx === points.length - 1) return null;
        const next = points[idx + 1];
        
        const dx = next[0] - p[0];
        const dz = next[2] - p[2];
        const length = Math.sqrt(dx * dx + dz * dz);
        if (length < 0.05) return null;
        
        const theta = Math.atan2(dx, dz);
        const centerX = (p[0] + next[0]) / 2;
        const centerZ = (p[2] + next[2]) / 2;

        return (
          <group key={`seg-${idx}`} position={[centerX, 0.111, centerZ]} rotation={[0, theta, 0]}>
            {/* Main Asphalt lane */}
            <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
              <planeGeometry args={[width, length]} />
              <meshStandardMaterial color={color} roughness={0.9} flatShading={true} />
            </mesh>
            
            {/* Left Curb (raised stone) */}
            <mesh position={[-width/2 - 0.05, 0.04, 0]} receiveShadow castShadow>
              <boxGeometry args={[0.1, 0.08, length]} />
              <meshStandardMaterial color="#cbd5e1" roughness={0.8} />
            </mesh>
            {/* Right Curb */}
            <mesh position={[width/2 + 0.05, 0.04, 0]} receiveShadow castShadow>
              <boxGeometry args={[0.1, 0.08, length]} />
              <meshStandardMaterial color="#cbd5e1" roughness={0.8} />
            </mesh>

            {/* Left Sidewalk */}
            <mesh position={[-width/2 - 0.4, 0.03, 0]} receiveShadow>
              <boxGeometry args={[0.6, 0.06, length]} />
              <meshStandardMaterial color="#94a3b8" roughness={0.7} />
            </mesh>
            {/* Right Sidewalk */}
            <mesh position={[width/2 + 0.4, 0.03, 0]} receiveShadow>
              <boxGeometry args={[0.6, 0.06, length]} />
              <meshStandardMaterial color="#94a3b8" roughness={0.7} />
            </mesh>

            {/* Center Yellow Divider Line */}
            <mesh position={[0, 0.005, 0]} rotation={[-Math.PI / 2, 0, 0]}>
              <planeGeometry args={[0.08, length]} />
              <meshStandardMaterial color="#fbbf24" roughness={0.9} side={THREE.DoubleSide} />
            </mesh>
          </group>
        );
      })}

      {/* 3. Highlight Outline */}
      {isSelected && points.map((p, idx) => (
        <mesh key={`highlight-${idx}`} position={[p[0], 0.114, p[2]]}>
          <cylinderGeometry args={[width / 2 + 0.75, width / 2 + 0.75, 0.005, 16]} />
          <meshBasicMaterial color="#a855f7" wireframe={true} transparent opacity={0.65} />
        </mesh>
      ))}
    </group>
  );
}

// Click-to-drag coordinate handles for Edit Road mode
function RoadPointHandles({ road, selectedPointIndex, onSelectPoint, onUpdatePoint, orbitControlsRef, transformRef }) {
  return (
    <>
      {road.points.map((p, idx) => (
        <PointHandle
          key={`handle-${idx}`}
          index={idx}
          position={p}
          isSelected={selectedPointIndex === idx}
          onSelectPoint={onSelectPoint}
          onUpdatePoint={onUpdatePoint}
          orbitControlsRef={orbitControlsRef}
          transformRef={transformRef}
        />
      ))}
    </>
  );
}

function PointHandle({ index, position, isSelected, onSelectPoint, onUpdatePoint, orbitControlsRef, transformRef }) {
  const meshRef = useRef();

  const handlePointerDown = (e) => {
    e.stopPropagation();
    onSelectPoint(index);
  };

  const handleDrag = () => {
    const mesh = meshRef.current;
    if (mesh) {
      onUpdatePoint(index, [mesh.position.x, 0.12, mesh.position.z]);
    }
  };

  return (
    <>
      <mesh
        ref={meshRef}
        position={position}
        onPointerDown={handlePointerDown}
      >
        <sphereGeometry args={[0.3, 16, 16]} />
        <meshBasicMaterial color={isSelected ? '#c084fc' : '#ffffff'} depthTest={false} transparent opacity={0.8} />
      </mesh>
      
      {isSelected && (
        <TransformControls
          ref={transformRef}
          object={meshRef}
          mode="translate"
          showY={false}
          onPointerDown={() => {
            if (orbitControlsRef.current) orbitControlsRef.current.enabled = false;
          }}
          onPointerUp={() => {
            if (orbitControlsRef.current) orbitControlsRef.current.enabled = true;
            handleDrag();
          }}
        />
      )}
    </>
  );
}

// Subcomponent grouping editor canvas assets and controls
function EditorHelpers({ editorTool, selectedAsset, onPlaceObject, onAddRoadPoint, onSelect, onSelectRoad, transformRef }) {
  const handlePointerMove = (e) => {
    e.stopPropagation();
    const point = e.point;
    const el = document.getElementById('statusbar-coords');
    if (el) {
      const snapY = getTerrainHeight(point.x, point.z);
      el.innerText = `X: ${point.x.toFixed(1)} | Y: ${snapY.toFixed(1)} | Z: ${point.z.toFixed(1)}`;
    }
  };

  const handlePointerDown = (e) => {
    e.stopPropagation();
    if (e.button !== 0) return; // Left clicks only

    // Prevent deselecting if clicking/dragging transform controls axis handle
    if (transformRef.current && transformRef.current.axis) {
      return;
    }

    const point = e.point;
    const snap = 0.5;
    const snapX = Math.round(point.x / snap) * snap;
    const snapZ = Math.round(point.z / snap) * snap;
    const snapY = getTerrainHeight(snapX, snapZ);
    const clickedCoord = [snapX, snapY, snapZ];

    if (editorTool === 'place') {
      if (selectedAsset) {
        onPlaceObject({
          type: selectedAsset.id,
          position: clickedCoord,
          rotation: [0, 0, 0],
          scale: [1, 1, 1]
        });
      }
    } else if (editorTool === 'add_road') {
      onAddRoadPoint([snapX, snapY + 0.02, snapZ]);
    } else {
      // In select or edit_road modes, clicking grid deselects focus
      onSelect(null);
      onSelectRoad(null);
    }
  };

  return (
    <>
      <Grid
        position={[0, 0.11, 0]}
        args={[150, 150]}
        cellSize={1}
        cellThickness={0.5}
        cellColor="#334155"
        sectionSize={5}
        sectionThickness={1}
        sectionColor="#6366f1"
        fadeDistance={55}
      />

      <mesh
        rotation={[-Math.PI / 2, 0, 0]}
        position={[0, 0.11, 0]}
        onPointerMove={handlePointerMove}
        onPointerDown={handlePointerDown}
      >
        <planeGeometry args={[180, 180]} />
        <meshBasicMaterial visible={false} />
      </mesh>
    </>
  );
}

// PlayCameraController: Intelligent RDR2-style third person camera
function PlayCameraController({ isEditMode, localPlayerRef }) {
  useFrame((state, delta) => {
    if (isEditMode || !localPlayerRef.current) return;

    const player = localPlayerRef.current;
    
    const playerPos = new THREE.Vector3();
    player.getWorldPosition(playerPos);

    // The visual mesh is the first child of the group. We get its world direction.
    const playerVisual = player.children.length > 0 ? player.children[0] : player;
    const playerForward = new THREE.Vector3(0, 0, 1);
    playerForward.applyQuaternion(playerVisual.getWorldQuaternion(new THREE.Quaternion())).normalize();

    // Desired camera position (behind and slightly above the player)
    const idealOffset = new THREE.Vector3(
      -playerForward.x * 6.0,
      3.5,
      -playerForward.z * 6.0
    );
    const idealPos = playerPos.clone().add(idealOffset);

    // Desired look-at target (slightly above the player's center)
    const lookAtTarget = playerPos.clone().add(new THREE.Vector3(0, 1.5, 0));

    // Smoothly interpolate the camera position
    state.camera.position.lerp(idealPos, 4.0 * delta);
    
    // Look at the player smoothly
    state.camera.lookAt(lookAtTarget);
  });

  return null;
}

// PREbuilt objects for Modern City placed on initial load
const DEFAULT_MAP_OBJECTS = [
  // 1. Apartment Block
  { id: 'city_apt_1', parentId: null, type: 'group', name: 'APARTMENT BLOCK', position: [-55.0, 0.2, -60.0], rotation: [0, 0.5, 0], scale: [1.2, 1.2, 1.2], color: '#64748b' },
  { id: 'city_apt_body_1', parentId: 'city_apt_1', type: 'apartment_body', name: 'Body', position: [0, 0, 0], rotation: [0, 0, 0], scale: [1, 1, 1], color: '#f8fafc' },
  { id: 'city_apt_roof_1', parentId: 'city_apt_1', type: 'apartment_roof', name: 'Flat Roof', position: [0, 2.4, 0], rotation: [0, 0, 0], scale: [1, 1, 1], color: '#334155' },
  { id: 'city_apt_door_1', parentId: 'city_apt_1', type: 'apartment_door', name: 'Apartment Door', position: [0, 0.45, 0.91], rotation: [0, 0, 0], scale: [1, 1, 1], color: '#0f172a' },
  { id: 'city_apt_win1_1', parentId: 'city_apt_1', type: 'apartment_window_01', name: 'Left Window', position: [-0.5, 1.4, 0.91], rotation: [0, 0, 0], scale: [1, 1, 1], color: '#38bdf8' },
  { id: 'city_apt_win2_1', parentId: 'city_apt_1', type: 'apartment_window_02', name: 'Right Window', position: [0.5, 1.4, 0.91], rotation: [0, 0, 0], scale: [1, 1, 1], color: '#38bdf8' },

  // 2. Modern Cafe
  { id: 'city_cafe_1', parentId: null, type: 'group', name: 'MODERN CAFE', position: [-63.0, 0.2, -52.0], rotation: [0, -0.6, 0], scale: [1.1, 1.1, 1.1], color: '#64748b' },
  { id: 'city_cafe_body_1', parentId: 'city_cafe_1', type: 'modern_cafe_body', name: 'Body', position: [0, 0, 0], rotation: [0, 0, 0], scale: [1, 1, 1], color: '#cbd5e1' },
  { id: 'city_cafe_roof_1', parentId: 'city_cafe_1', type: 'modern_cafe_roof', name: 'Cafe Roof', position: [0, 1.3, 0], rotation: [0, 0, 0], scale: [1, 1, 1], color: '#1e293b' },
  { id: 'city_cafe_door_1', parentId: 'city_cafe_1', type: 'modern_cafe_door', name: 'Door', position: [-0.5, 0.45, 0.86], rotation: [0, 0, 0], scale: [1, 1, 1], color: '#475569' },
  { id: 'city_cafe_win_1', parentId: 'city_cafe_1', type: 'modern_cafe_window', name: 'Large Window', position: [0.5, 0.65, 0.86], rotation: [0, 0, 0], scale: [1, 1, 1], color: '#0ea5e9' },
  { id: 'city_cafe_sign_1', parentId: 'city_cafe_1', type: 'modern_cafe_sign', name: 'Neon Sign', position: [0, 1.15, 0.91], rotation: [0, 0, 0], scale: [1, 1, 1], color: '#f59e0b' },

  // 3. Small Office
  { id: 'city_off_1', parentId: null, type: 'group', name: 'SMALL OFFICE', position: [-68.0, 0.2, -64.0], rotation: [0, 1.1, 0], scale: [1.0, 1.0, 1.0], color: '#64748b' },
  { id: 'city_off_body_1', parentId: 'city_off_1', type: 'office_body', name: 'Body', position: [0, 0, 0], rotation: [0, 0, 0], scale: [1, 1, 1], color: '#e2e8f0' },
  { id: 'city_off_glass_1', parentId: 'city_off_1', type: 'office_glass', name: 'Glass Facade', position: [0, 1.8, 1.01], rotation: [0, 0, 0], scale: [1, 1, 1], color: '#38bdf8' },
  { id: 'city_off_door_1', parentId: 'city_off_1', type: 'office_door', name: 'Doors', position: [0, 0.45, 1.02], rotation: [0, 0, 0], scale: [1, 1, 1], color: '#1e293b' },

  // 4. City Street Lamps
  { id: 'city_lamp_1', parentId: null, type: 'modern_street_lamp', name: 'Modern Street Lamp 1', position: [-51.0, 0.2, -56.0], rotation: [0, 0.5, 0], scale: [1, 1, 1], color: '#1e293b' },
  { id: 'city_lamp_2', parentId: null, type: 'modern_street_lamp', name: 'Modern Street Lamp 2', position: [-59.0, 0.2, -47.0], rotation: [0, -0.6, 0], scale: [1, 1, 1], color: '#1e293b' },

  // 5. Modern Benches
  { id: 'city_bench_1', parentId: null, type: 'modern_bench', name: 'Modern Bench 1', position: [-53.0, 0.2, -54.0], rotation: [0, 0.5, 0], scale: [1, 1, 1], color: '#cbd5e1' },
  
  // 6. Planters with Trees
  { id: 'city_planter_1', parentId: null, type: 'city_planter', name: 'Planter Tree', position: [-58.0, 0.2, -57.0], rotation: [0, 0, 0], scale: [1.2, 1.2, 1.2], color: '#475569' }
];

// Simple stable position generator based on socket ID
const getPositionFromId = (id, index) => {
  if (!id) return [0, 0.5, 0];
  let hash = 0;
  for (let i = 0; i < id.length; i++) {
    hash = id.charCodeAt(i) + ((hash << 5) - hash);
  }
  const angle = Math.abs(hash % 360) * (Math.PI / 180);
  const radius = 3 + (Math.abs(hash) % 6);
  return [Math.cos(angle) * radius, 0.5, Math.sin(angle) * radius];
};

// Stable color generator based on socket ID
const getColorFromId = (id) => {
  if (!id) return '#a78bfa';
  let hash = 0;
  for (let i = 0; i < id.length; i++) {
    hash = id.charCodeAt(i) + ((hash << 5) - hash);
  }
  const colors = [
    '#f43f5e', '#ec4899', '#d946ef', '#a855f7',
    '#8b5cf6', '#6366f1', '#3b82f6', '#0ea5e9',
    '#06b6d4', '#14b8a6', '#10b981'
  ];
  return colors[Math.abs(hash) % colors.length];
};

export default function GameCanvas() {
  const runtime = useGameRuntime();
  const [isMapOpen, setIsMapOpen] = useState(false);
  const [isTelemetryOpen, setIsTelemetryOpen] = useState(false);
  const [inspectorOldTransform, setInspectorOldTransform] = useState(null);

  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Tab' || e.key.toLowerCase() === 'm') {
        if (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA') return;
        e.preventDefault();
        setIsMapOpen(prev => !prev);
      } else if (e.key === 'F3') {
        if (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA') return;
        e.preventDefault();
        setIsTelemetryOpen(prev => !prev);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  const localPlayerId = 'local_player';
  const [isEditMode, setIsEditMode] = useState(false);
  const [editorTool, setEditorTool] = useState('select'); // select, place, add_road, edit_road
  
  // Persistent Player Spawn Location State (validated & clamped to playable bounds)
  const [initialPlayerTransform] = useState(() => {
    const defaultSpawn = WORLD_COORDINATES.VALENTINE.SPAWN;
    const saved = localStorage.getItem('rdr_last_player_transform');
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        if (parsed && Number.isFinite(parsed.x) && Number.isFinite(parsed.z)) {
          const safeXZ = clampToPlayableBounds(parsed);
          const safeY = getTerrainHeight(safeXZ.x, safeXZ.z) + 0.45;
          return {
            position: [safeXZ.x, safeY, safeXZ.z],
            rotation: Number.isFinite(parsed.rotation) ? parsed.rotation : 0
          };
        }
      } catch (err) {
        console.error('Failed to parse saved player position:', err);
      }
    }
    return {
      position: [defaultSpawn.x, defaultSpawn.y, defaultSpawn.z],
      rotation: 0
    };
  });

  // Persistent Mounted Horse State
  const [mountedHorseId, setMountedHorseId] = useState(() => {
    return localStorage.getItem('rdr_last_mounted_horse') || null;
  });

  const handleMountToggle = (horseId) => {
    setMountedHorseId(prev => {
      const next = prev === horseId ? null : horseId;
      if (next) {
        localStorage.setItem('rdr_last_mounted_horse', next);
      } else {
        localStorage.removeItem('rdr_last_mounted_horse');
      }
      return next;
    });
  };
  
  const [selectedAsset, setSelectedAsset] = useState(null);
  const [activeCategory, setActiveCategory] = useState('WESTERN BUILDINGS');
  
  // Placed objects state initialized with our saved frontier town additions
  const [placedObjects, setPlacedObjects] = useState(() => {
    const saved = localStorage.getItem('tiny_world_map_extended');
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        if (parsed.objects && Array.isArray(parsed.objects)) {
          return parsed.objects;
        } else if (Array.isArray(parsed)) {
          return parsed;
        }
      } catch (err) {
        console.error('Failed to parse saved map modifications:', err);
      }
    }
    return DEFAULT_MAP_OBJECTS;
  });
  
  const [placedRoads, setPlacedRoads] = useState(() => {
    const saved = localStorage.getItem('tiny_world_map_extended');
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        if (parsed.roads && Array.isArray(parsed.roads)) {
          return parsed.roads;
        }
      } catch (err) {
        console.error('Failed to parse saved map modifications:', err);
      }
    }
    return [];
  });
  
  useEffect(() => {
    const combinedObjects = [...STATIC_LANDMARKS, ...placedObjects];
    const combinedRoads = [...STATIC_ROADS, ...placedRoads];
    WorldMapManager.initialize(combinedObjects, combinedRoads);
  }, [placedObjects, placedRoads]);

  // Selection states
  const [selectedObjectId, setSelectedObjectId] = useState(null);
  const [selectedRoadId, setSelectedRoadId] = useState(null);
  const [selectedPointIndex, setSelectedPointIndex] = useState(null);
  
  // Transformations
  const [transformMode, setTransformMode] = useState('translate'); // translate, rotate, scale
  const [roadWidth, setRoadWidth] = useState(3.0);
  const [roadColor, setRoadColor] = useState('#8B7355');
  const [lockHeight, setLockHeight] = useState(true);

  // Undo / Redo history stack states
  const [undoStack, setUndoStack] = useState([]);
  const [redoStack, setRedoStack] = useState([]);
  const [collapsedNodes, setCollapsedNodes] = useState({});

  // Sync React states from framework-independent EditorState
  useEffect(() => {
    const unsubscribe = EditorState.subscribe((snap) => {
      setIsEditMode(snap.isEditMode);
      setEditorTool(snap.editorTool);
      setSelectedAsset(snap.selectedAsset);
      setActiveCategory(snap.activeCategory);
      setSelectedObjectId(snap.selectedObjectId);
      setSelectedRoadId(snap.selectedRoadId);
      setSelectedPointIndex(snap.selectedPointIndex);
      setTransformMode(snap.transformMode);
      setLockHeight(snap.lockHeight);
      setUndoStack(snap.canUndo ? [1] : []);
      setRedoStack(snap.canRedo ? [1] : []);
    });
    return unsubscribe;
  }, []);

  // Connect EditorRuntime with the game engine runtime and React state setters
  useEffect(() => {
    EditorRuntime.setRuntime(runtime, placedObjects, setPlacedObjects, placedRoads, setPlacedRoads);
  }, [runtime, placedObjects, placedRoads]);

  const orbitControlsRef = useRef();
  const transformRef = useRef();
  const localPlayerRef = useRef();

  // Seamless camera target follow when entering Edit Mode
  useEffect(() => {
    if (isEditMode && orbitControlsRef.current && localPlayerRef.current) {
      const pos = localPlayerRef.current.position;
      const camera = orbitControlsRef.current.object;
      if (camera) {
        const offset = camera.position.clone().sub(orbitControlsRef.current.target);
        orbitControlsRef.current.target.set(pos.x, pos.y, pos.z);
        camera.position.copy(orbitControlsRef.current.target).add(offset);
      } else {
        orbitControlsRef.current.target.set(pos.x, pos.y, pos.z);
      }
      orbitControlsRef.current.update();
    }
  }, [isEditMode]);

  const handleUndo = () => {
    EditorRuntime.undo();
  };

  const handleRedo = () => {
    EditorRuntime.redo();
  };

  const handlePlaceObject = (newObj) => {
    EditorRuntime.placeEntity(newObj.type, newObj.position, newObj.color);
  };

  const handleAssetPanelClick = (asset) => {
    EditorState.update({
      selectedAsset: asset,
      selectedObjectId: null,
      selectedRoadId: null,
      selectedPointIndex: null,
      editorTool: 'place'
    });
  };

  const handleDeleteSelected = () => {
    if (selectedObjectId) {
      EditorRuntime.deleteEntity(selectedObjectId);
    } else if (selectedRoadId) {
      EditorRuntime.deleteRoad(selectedRoadId);
    }
  };

  const handleDuplicateSelected = () => {
    if (!selectedObjectId) return;
    const target = placedObjects.find(obj => obj.id === selectedObjectId);
    if (target) {
      // Find all children recursively
      const toDuplicate = [target];
      let added = true;
      while (added) {
        added = false;
        placedObjects.forEach(obj => {
          if (obj.parentId && toDuplicate.some(p => p.id === obj.parentId) && !toDuplicate.some(p => p.id === obj.id)) {
            toDuplicate.push(obj);
            added = true;
          }
        });
      }

      // Generate mapping of old IDs to new cloned IDs
      const idMap = {};
      toDuplicate.forEach((obj) => {
        const offsetPosition = obj.parentId 
          ? [...obj.position]
          : [obj.position[0] + 2.0, obj.position[1], obj.position[2] + 2.0];
        
        const newId = EditorRuntime.generateStableId(obj.type, offsetPosition, placedObjects);
        idMap[obj.id] = newId;
      });

      // Map cloned objects
      const clones = toDuplicate.map(obj => {
        const newId = idMap[obj.id];
        const newParentId = obj.parentId ? idMap[obj.parentId] : null;
        const position = obj.parentId 
          ? [...obj.position] 
          : [obj.position[0] + 2.0, obj.position[1], obj.position[2] + 2.0];

        return {
          ...obj,
          id: newId,
          parentId: newParentId,
          position
        };
      });

      // Execute placing for all of them under separate commands
      clones.forEach(clone => {
        EditorRuntime.history.pushAndExecute(new PlaceEntityCommand(clone), EditorRuntime.getContext());
      });
      
      EditorState.update({ 
        selectedObjectId: idMap[target.id],
        canUndo: EditorRuntime.history.undoStack.length > 0,
        canRedo: EditorRuntime.history.redoStack.length > 0
      });
    }
  };

  const handleUpdateTransform = (id, position, rotation, scale) => {
    EditorRuntime.updateEntityTransform(id, position, rotation, scale);
    
    // Automatically update camera look-at target to track the object
    if (orbitControlsRef.current) {
      orbitControlsRef.current.target.set(position[0], position[1], position[2]);
      orbitControlsRef.current.update();
    }
  };

  // Numerical Inspector typing change handler (Smooth UI typing - commits on blur)
  const handleInputChange = (field, axisIndex, value) => {
    const obj = placedObjects.find(o => o.id === selectedObjectId);
    if (!obj) return;

    const newPos = [...obj.position];
    if (field === 'position') {
      newPos[axisIndex] = value === '' ? 0 : parseFloat(value);
    }
    const s = field === 'scale' ? (value === '' ? 1 : parseFloat(value)) : obj.scale[0];
    const newRot = [...obj.rotation];
    if (field === 'rotation') {
      newRot[axisIndex] = value === '' ? 0 : parseFloat(value) * (Math.PI / 185);
    }

    if (orbitControlsRef.current && field === 'position') {
      orbitControlsRef.current.target.set(newPos[0], newPos[1], newPos[2]);
      orbitControlsRef.current.update();
    }

    // Direct local state update for typing feedback
    setPlacedObjects((prev) =>
      prev.map((o) => (o.id === selectedObjectId ? { ...o, position: newPos, rotation: newRot, scale: [s, s, s] } : o))
    );
  };

  const handleInputFocus = () => {
    const obj = placedObjects.find(o => o.id === selectedObjectId);
    if (obj) {
      setInspectorOldTransform({
        position: [...obj.position],
        rotation: [...obj.rotation],
        scale: [...obj.scale]
      });
    }
  };

  const handleInputBlur = () => {
    const obj = placedObjects.find(o => o.id === selectedObjectId);
    if (obj && inspectorOldTransform) {
      const newTransform = { position: obj.position, rotation: obj.rotation, scale: obj.scale };
      EditorRuntime.history.pushAndExecute(
        new TransformEntityCommand(selectedObjectId, inspectorOldTransform, newTransform),
        EditorRuntime.getContext()
      );
      setInspectorOldTransform(null);
    }
  };

  const handleSnapToGround = () => {
    if (!selectedObjectId) return;
    const obj = placedObjects.find(o => o.id === selectedObjectId);
    if (obj) {
      const groundedPos = [obj.position[0], 0.1, obj.position[2]];
      EditorRuntime.updateEntityTransform(selectedObjectId, groundedPos, obj.rotation, obj.scale);
      if (orbitControlsRef.current) {
        orbitControlsRef.current.target.set(groundedPos[0], groundedPos[1], groundedPos[2]);
        orbitControlsRef.current.update();
      }
    }
  };

  // Road drawing callbacks
  const handleAddRoadPoint = (clickedCoord) => {
    if (selectedRoadId) {
      const road = placedRoads.find(r => r.id === selectedRoadId);
      if (road) {
        EditorRuntime.updateRoadTransform(selectedRoadId, [...road.points, clickedCoord]);
      }
    } else {
      const uniqueId = EditorRuntime.generateStableRoadId(placedRoads);
      const newRoad = {
        id: uniqueId,
        points: [clickedCoord],
        width: roadWidth,
        color: roadColor
      };
      EditorRuntime.placeRoad(newRoad);
      EditorState.update({ selectedRoadId: uniqueId });
    }
  };

  const handleStartNewRoad = () => {
    EditorState.update({
      selectedRoadId: null,
      selectedPointIndex: null
    });
  };

  const handleUpdateRoadPoint = (roadId, pointIdx, newPos) => {
    const road = placedRoads.find(r => r.id === roadId);
    if (road) {
      const updatedPoints = [...road.points];
      updatedPoints[pointIdx] = [newPos[0], 0.12, newPos[2]];
      EditorRuntime.updateRoadTransform(roadId, updatedPoints);
    }
  };

  const handleDeleteRoadPoint = () => {
    if (selectedRoadId === null || selectedPointIndex === null) return;
    const road = placedRoads.find((r) => r.id === selectedRoadId);
    if (road) {
      const updatedPoints = road.points.filter((_, idx) => idx !== selectedPointIndex);
      if (updatedPoints.length === 0) {
        EditorRuntime.deleteRoad(selectedRoadId);
      } else {
        EditorRuntime.updateRoadTransform(selectedRoadId, updatedPoints);
        EditorState.update({ selectedPointIndex: null });
      }
    }
  };

  const handleFocusSelected = () => {
    if (!orbitControlsRef.current) return;
    
    if (selectedObjectId) {
      const target = placedObjects.find((obj) => obj.id === selectedObjectId);
      if (target) {
        const [x, y, z] = target.position;
        orbitControlsRef.current.target.set(x, y, z);
        const camera = orbitControlsRef.current.object;
        if (camera) camera.position.set(x, y + 4, z + 6);
        orbitControlsRef.current.update();
      }
    } else if (selectedRoadId) {
      const road = placedRoads.find((r) => r.id === selectedRoadId);
      if (road && road.points.length > 0) {
        const midIdx = Math.floor(road.points.length / 2);
        const [x, y, z] = road.points[midIdx];
        orbitControlsRef.current.target.set(x, y, z);
        const camera = orbitControlsRef.current.object;
        if (camera) camera.position.set(x, y + 5, z + 7);
        orbitControlsRef.current.update();
      }
    }
  };

  // Keyboard listener
  useEffect(() => {
    if (!IS_DEV_MODE || !isEditMode) return;

    const handleKeyDown = (e) => {
      if (document.activeElement.tagName === 'INPUT' || document.activeElement.tagName === 'TEXTAREA') return;

      if ((e.ctrlKey || e.metaKey) && (e.key === 'z' || e.key === 'Z')) {
        e.preventDefault();
        handleUndo();
        return;
      }
      if ((e.ctrlKey || e.metaKey) && (e.key === 'y' || e.key === 'Y')) {
        e.preventDefault();
        handleRedo();
        return;
      }

      if (e.key === 'Delete' || e.key === 'Backspace') {
        e.preventDefault();
        if (editorTool === 'edit_road' && selectedPointIndex !== null) {
          handleDeleteRoadPoint();
        } else {
          handleDeleteSelected();
        }
      } else if (e.key === 'd' || e.key === 'D') {
        if (selectedObjectId) {
          e.preventDefault();
          handleDuplicateSelected();
        }
      } else if (e.key === 'g' || e.key === 'G') {
        setTransformMode('translate');
      } else if (e.key === 'r' || e.key === 'R') {
        setTransformMode('rotate');
      } else if (e.key === 's' || e.key === 'S') {
        setTransformMode('scale');
      } else if (e.key === 'f' || e.key === 'F') {
        e.preventDefault();
        handleFocusSelected();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isEditMode, selectedObjectId, selectedRoadId, selectedPointIndex, placedObjects, placedRoads, transformMode, editorTool, undoStack, redoStack]);

  const handleSave = () => {
    try {
      const data = {
        objects: placedObjects,
        roads: placedRoads
      };
      localStorage.setItem('tiny_world_map_extended', JSON.stringify(data));
      alert(`Map saved successfully! (${placedObjects.length} objects stored)`);
    } catch (err) {
      alert('Save failed: ' + err.message);
    }
  };

  const handleLoad = () => {
    const saved = localStorage.getItem('tiny_world_map_extended');
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        if (parsed.objects && parsed.roads) {
          setPlacedObjects(parsed.objects);
          setPlacedRoads(parsed.roads);
        } else if (Array.isArray(parsed)) {
          setPlacedObjects(parsed);
          setPlacedRoads([]);
        }
        alert('Map loaded!');
      } catch (err) {
        alert('Load failed: ' + err.message);
      }
    } else {
      alert('No saved extensions found.');
    }
  };

  const handleClear = () => {
    if (window.confirm('Delete all custom placed objects and roads? (Starter villages remain intact)')) {
      pushStateToHistory();
      setPlacedObjects([]);
      setPlacedRoads([]);
      setSelectedObjectId(null);
      setSelectedRoadId(null);
      setSelectedPointIndex(null);
    }
  };

  const handleResetCamera = () => {
    if (orbitControlsRef.current) {
      orbitControlsRef.current.reset();
    }
  };

  // Hierarchy Tree Recursive Rendering
  const toggleCollapse = (id, e) => {
    e.stopPropagation();
    setCollapsedNodes(prev => ({ ...prev, [id]: !prev[id] }));
  };

  const renderHierarchyTree = (parentId, depth) => {
    const levelObjects = placedObjects.filter(obj => obj.parentId === parentId);
    
    return levelObjects.map(obj => {
      const children = placedObjects.filter(o => o.parentId === obj.id);
      const hasChildren = children.length > 0;
      const isCollapsed = collapsedNodes[obj.id];
      const isSelected = selectedObjectId === obj.id;
      
      return (
        <div key={obj.id} className="flex flex-col">
          <div 
            onClick={() => {
              setSelectedObjectId(obj.id);
              setSelectedRoadId(null);
              setSelectedPointIndex(null);
            }}
            className={`flex items-center gap-1.5 py-0.5 rounded cursor-pointer transition select-none hover:bg-slate-800/40 ${
              isSelected ? 'bg-violet-950/60 text-violet-200 border-l-2 border-violet-500 pl-1.5' : 'text-slate-350'
            }`}
            style={{ paddingLeft: `${depth * 8 + (isSelected ? 4 : 8)}px` }}
          >
            {hasChildren && (
              <button 
                onClick={(e) => toggleCollapse(obj.id, e)}
                className="w-3.5 h-3.5 flex items-center justify-center text-[7px] bg-slate-900 border border-slate-800 rounded text-slate-400 hover:text-white cursor-pointer select-none"
              >
                {isCollapsed ? '▶' : '▼'}
              </button>
            )}
            
            <span className="text-[10px] truncate" title={obj.id}>
              {obj.parentId ? '📄' : (hasChildren ? '📦' : '🧱')} {obj.name || obj.type.replace('_', ' ').toUpperCase()}
            </span>
          </div>

          {hasChildren && !isCollapsed && renderHierarchyTree(obj.id, depth + 1)}
        </div>
      );
    });
  };


  // Inspector bindings for currently selected road & object
  const activeRoad = placedRoads.find((r) => r.id === selectedRoadId);
  const targetObj = placedObjects.find((o) => o.id === selectedObjectId);

  return (
    <div className="relative w-full h-full flex overflow-hidden select-none">
      
      {/* 0. Game HUD Elements */}
      {!isEditMode && (
        <>
          <LocationNotifier />
          <FullWorldMapModal isOpen={isMapOpen} onClose={() => setIsMapOpen(false)} />
        </>
      )}
      {/* 1. Mode Switch Header */}
      <div className="absolute top-4 left-1/2 -translate-x-1/2 bg-slate-900/90 border border-slate-800 rounded-full p-1 flex gap-1 shadow-[0_4px_24px_rgba(0,0,0,0.4)] backdrop-blur-md z-50">
        <button 
          onClick={() => {
            setIsEditMode(false);
            setSelectedObjectId(null);
            setSelectedRoadId(null);
            setSelectedPointIndex(null);
          }}
          className={`px-5 py-1.5 rounded-full font-bold text-xs cursor-pointer transition-all duration-200 ${
            !isEditMode 
              ? 'bg-violet-600 text-white shadow-lg' 
              : 'text-slate-400 hover:text-slate-200'
          }`}
        >
          🎮 Play Mode
        </button>
        <button 
          onClick={() => setIsEditMode(true)}
          className={`px-5 py-1.5 rounded-full font-bold text-xs cursor-pointer transition-all duration-200 ${
            isEditMode 
              ? 'bg-violet-600 text-white shadow-lg' 
              : 'text-slate-400 hover:text-slate-200'
          }`}
        >
          🛠️ Develop Mode
        </button>
        <button 
          onClick={() => setIsMapOpen(prev => !prev)}
          className="px-5 py-1.5 rounded-full font-bold text-xs bg-amber-600 hover:bg-amber-500 text-amber-100 shadow-lg cursor-pointer transition-all duration-200 flex items-center gap-1.5"
        >
          🗺️ World Map <span className="text-[10px] bg-amber-800 px-1.5 py-0.5 rounded font-mono">Tab/M</span>
        </button>
      </div>

      {/* 2. Left Side Asset & Tool Sidebar */}
      {IS_DEV_MODE && isEditMode && (
        <aside className="w-56 bg-slate-900/95 border-r border-slate-800 flex flex-col shrink-0 text-slate-200 h-full z-20 pt-14 shadow-lg backdrop-blur-md">
          {/* Tool tabs */}
          <div className="grid grid-cols-4 bg-slate-950 p-1 border-b border-slate-850">
            <button
              onClick={() => {
                setEditorTool('select');
                setSelectedPointIndex(null);
                setSelectedAsset(null);
              }}
              className={`py-1.5 rounded text-[8px] font-black uppercase tracking-tight text-center cursor-pointer transition ${
                editorTool === 'select'
                  ? 'bg-violet-600 text-white shadow'
                  : 'text-slate-455 hover:text-slate-200'
              }`}
            >
              Select
            </button>
            <button
              onClick={() => {
                setEditorTool('place');
                setSelectedObjectId(null);
                setSelectedRoadId(null);
                setSelectedPointIndex(null);
                if (!selectedAsset) setSelectedAsset(AVAILABLE_ASSETS[0]);
              }}
              className={`py-1.5 rounded text-[8px] font-black uppercase tracking-tight text-center cursor-pointer transition ${
                editorTool === 'place'
                  ? 'bg-violet-600 text-white shadow'
                  : 'text-slate-455 hover:text-slate-200'
              }`}
            >
              Place
            </button>
            <button
              onClick={() => {
                setEditorTool('add_road');
                setSelectedObjectId(null);
                setSelectedPointIndex(null);
              }}
              className={`py-1.5 rounded text-[8px] font-black uppercase tracking-tight text-center cursor-pointer transition ${
                editorTool === 'add_road'
                  ? 'bg-violet-600 text-white shadow'
                  : 'text-slate-455 hover:text-slate-200'
              }`}
            >
              + Road
            </button>
            <button
              onClick={() => {
                setEditorTool('edit_road');
                setSelectedObjectId(null);
              }}
              className={`py-1.5 rounded text-[8px] font-black uppercase tracking-tight text-center cursor-pointer transition ${
                editorTool === 'edit_road'
                  ? 'bg-violet-600 text-white shadow'
                  : 'text-slate-455 hover:text-slate-200'
              }`}
            >
              Edit Rd
            </button>
          </div>

          <div className="flex-1 overflow-y-auto p-3 flex flex-col gap-3">
            {editorTool === 'select' && (
              <>
                {/* Hierarchy Panel */}
                <div className="flex flex-col gap-1.5 bg-slate-950/60 p-2 rounded-lg border border-slate-850 mb-1 shrink-0">
                  <h3 className="text-[9px] font-bold text-slate-500 uppercase tracking-wider">Hierarchy Tree</h3>
                  <div className="flex flex-col gap-1 max-h-40 overflow-y-auto pr-1 text-[9px] font-mono scrollbar-thin">
                    <div className="text-violet-400 font-bold uppercase text-[8px] flex items-center gap-1 select-none pb-0.5 border-b border-slate-900">
                      🌌 SCENE ROOT
                    </div>
                    {renderHierarchyTree(null, 0)}
                  </div>
                </div>

                {/* Selected Object/Road Inspector */}
                {selectedObjectId && targetObj ? (
                  <div className="flex flex-col gap-3 bg-slate-955/40 p-2 rounded-lg border border-slate-850 animate-fade-in">
                    <h3 className="text-[10px] font-bold text-violet-400 uppercase tracking-wider">Object Inspector</h3>
                    
                    <div className="flex flex-col text-[10px] text-slate-400 gap-1.5">
                      <div className="flex justify-between border-b border-slate-900 pb-1">
                        <span>ID:</span>
                        <span className="font-mono text-slate-200 font-bold truncate max-w-[100px]">{selectedObjectId}</span>
                      </div>
                      <div className="flex justify-between border-b border-slate-900 pb-1">
                        <span>Type:</span>
                        <span className="font-bold text-violet-300 uppercase">{targetObj.type}</span>
                      </div>
                      {targetObj.parentId && (
                        <div className="flex justify-between border-b border-slate-900 pb-1">
                          <span>Parent:</span>
                          <span className="font-mono text-emerald-400 font-bold truncate max-w-[100px]">{targetObj.parentId}</span>
                        </div>
                      )}
                    </div>

                    {/* Numeric Position Inputs (Local if Child) */}
                    <div className="flex flex-col gap-1 mt-1">
                      <span className="text-[9px] text-slate-500 uppercase font-black">
                        {targetObj.parentId ? 'Local Position' : 'Position'}
                      </span>
                      <div className="grid grid-cols-3 gap-1">
                        <div className="flex items-center bg-slate-900 border border-slate-800 rounded px-1">
                          <span className="text-[8px] font-bold text-red-500 mr-1 font-mono">X</span>
                          <input 
                            type="number" 
                            step="0.5"
                            value={targetObj.position[0] ?? ''}
                            onFocus={handleInputFocus}
                            onChange={(e) => handleInputChange('position', 0, e.target.value)}
                            onBlur={handleInputBlur}
                            className="w-full bg-transparent border-0 text-[10px] text-slate-200 font-mono font-bold focus:outline-none p-0.5"
                          />
                        </div>
                        <div className="flex items-center bg-slate-900 border border-slate-800 rounded px-1">
                          <span className="text-[8px] font-bold text-green-500 mr-1 font-mono">Y</span>
                          <input 
                            type="number" 
                            step="0.1"
                            value={targetObj.position[1] ?? ''}
                            onFocus={handleInputFocus}
                            onChange={(e) => handleInputChange('position', 1, e.target.value)}
                            onBlur={handleInputBlur}
                            className="w-full bg-transparent border-0 text-[10px] text-slate-200 font-mono font-bold focus:outline-none p-0.5"
                          />
                        </div>
                        <div className="flex items-center bg-slate-900 border border-slate-800 rounded px-1">
                          <span className="text-[8px] font-bold text-blue-500 mr-1 font-mono">Z</span>
                          <input 
                            type="number" 
                            step="0.5"
                            value={targetObj.position[2] ?? ''}
                            onFocus={handleInputFocus}
                            onChange={(e) => handleInputChange('position', 2, e.target.value)}
                            onBlur={handleInputBlur}
                            className="w-full bg-transparent border-0 text-[10px] text-slate-200 font-mono font-bold focus:outline-none p-0.5"
                          />
                        </div>
                      </div>
                    </div>

                    {/* Numeric Rotation Y Input */}
                    <div className="flex flex-col gap-1">
                      <span className="text-[9px] text-slate-500 uppercase font-black">Rotation Y (deg)</span>
                      <div className="flex items-center bg-slate-900 border border-slate-800 rounded px-2 w-full">
                        <span className="text-[8px] font-bold text-violet-400 mr-2 font-mono">Rot Y</span>
                        <input 
                          type="number" 
                          step="15"
                          value={Math.round(targetObj.rotation[1] * (185 / Math.PI)) ?? ''}
                          onFocus={handleInputFocus}
                          onChange={(e) => handleInputChange('rotation', 1, e.target.value)}
                          onBlur={handleInputBlur}
                          className="w-full bg-transparent border-0 text-[10px] text-slate-205 font-mono font-bold focus:outline-none p-0.5"
                        />
                      </div>
                    </div>

                    {/* Numeric Uniform Scale Input */}
                    <div className="flex flex-col gap-1">
                      <span className="text-[9px] text-slate-500 uppercase font-black">Scale Factor</span>
                      <div className="flex items-center bg-slate-900 border border-slate-800 rounded px-2 w-full">
                        <span className="text-[8px] font-bold text-amber-500 mr-2 font-mono">Scale</span>
                        <input 
                          type="number" 
                          step="0.1"
                          value={targetObj.scale[0] ?? ''}
                          onFocus={handleInputFocus}
                          onChange={(e) => handleInputChange('scale', 0, e.target.value)}
                          onBlur={handleInputBlur}
                          className="w-full bg-transparent border-0 text-[10px] text-slate-205 font-mono font-bold focus:outline-none p-0.5"
                        />
                      </div>
                    </div>

                    {/* Base Material Color Picker */}
                    <div className="flex flex-col gap-1.5">
                      <span className="text-[9px] text-slate-500 uppercase font-black">Mesh Color</span>
                      <div className="flex items-center gap-2 bg-slate-900 border border-slate-800 rounded px-2 py-1">
                        <input 
                          type="color" 
                          value={targetObj.color || '#64748b'}
                          onFocus={handleInputFocus}
                          onChange={(e) => {
                            setPlacedObjects(prev => prev.map(obj => obj.id === selectedObjectId ? { ...obj, color: e.target.value } : obj));
                          }}
                          className="w-6 h-6 border-0 bg-transparent cursor-pointer rounded"
                        />
                        <span className="text-[10px] font-mono font-bold text-slate-300">{targetObj.color || '#64748b'}</span>
                      </div>
                    </div>

                    {/* Snap to Ground */}
                    <button
                      onClick={handleSnapToGround}
                      className="w-full py-1.5 mt-1 bg-emerald-955/20 hover:bg-emerald-955/40 border border-emerald-900/40 hover:border-emerald-600 text-emerald-300 text-[9px] font-bold uppercase rounded cursor-pointer transition flex items-center justify-center gap-1.5"
                    >
                      📌 Snap to Ground
                    </button>

                    {/* Lock Y Height */}
                    <div className="flex items-center gap-2 mt-1 px-1">
                      <input 
                        type="checkbox"
                        id="lock-height-toggle"
                        checked={lockHeight}
                        onChange={(e) => setLockHeight(e.target.checked)}
                        className="rounded border-slate-800 text-violet-600 focus:ring-violet-500 bg-slate-900 w-3.5 h-3.5 cursor-pointer"
                      />
                      <label htmlFor="lock-height-toggle" className="text-[9px] text-slate-450 font-bold uppercase select-none cursor-pointer">
                        Lock Y Height (Ground)
                      </label>
                    </div>

                    <div className="flex flex-col gap-1.5 border-t border-slate-900 pt-3">
                      <span className="text-[9px] text-slate-500 uppercase font-black">Transform Mode</span>
                      <div className="flex bg-slate-900 rounded p-0.5 border border-slate-800">
                        <button
                          onClick={() => setTransformMode('translate')}
                          className={`flex-1 py-1 rounded text-[8px] font-bold uppercase transition ${
                            transformMode === 'translate' ? 'bg-violet-600 text-white shadow' : 'text-slate-400'
                          }`}
                        >
                          Move
                        </button>
                        <button
                          onClick={() => setTransformMode('rotate')}
                          className={`flex-1 py-1 rounded text-[8px] font-bold uppercase transition ${
                            transformMode === 'rotate' ? 'bg-violet-600 text-white shadow' : 'text-slate-400'
                          }`}
                        >
                          Rot
                        </button>
                        <button
                          onClick={() => setTransformMode('scale')}
                          className={`flex-1 py-1 rounded text-[8px] font-bold uppercase transition ${
                            transformMode === 'scale' ? 'bg-violet-600 text-white shadow' : 'text-slate-400'
                          }`}
                        >
                          Scale
                        </button>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-1.5 mt-1">
                      <button
                        onClick={handleDuplicateSelected}
                        className="py-1.5 bg-violet-955/20 hover:bg-violet-955/50 border border-violet-850 hover:border-violet-600 text-violet-300 text-[9px] font-bold uppercase rounded cursor-pointer transition"
                      >
                        Duplicate
                      </button>
                      <button
                        onClick={handleDeleteSelected}
                        className="py-1.5 bg-red-955/20 hover:bg-red-955/50 border border-red-900/40 hover:border-red-650 text-red-450 text-[9px] font-bold uppercase rounded cursor-pointer transition"
                      >
                        Delete
                      </button>
                    </div>
                  </div>
                ) : selectedRoadId && activeRoad ? (
                  <div className="flex flex-col gap-3.5 bg-slate-950/40 p-2.5 rounded-lg border border-slate-850">
                    <h3 className="text-[10px] font-bold text-violet-400 uppercase tracking-wider">Road Inspector</h3>
                    
                    <div className="flex flex-col gap-1">
                      <label className="text-[9px] text-slate-500 font-bold uppercase">Road Width</label>
                      <input 
                        type="range" 
                        min="1" 
                        max="6" 
                        step="0.5"
                        value={activeRoad.width}
                        onMouseDown={() => pushStateToHistory()}
                        onChange={(e) => setPlacedRoads(prev => prev.map(r => r.id === selectedRoadId ? { ...r, width: parseFloat(e.target.value) } : r))}
                        className="w-full accent-violet-500 bg-slate-900 border border-slate-800 rounded h-1.5 cursor-pointer"
                      />
                      <span className="text-[10px] text-slate-300 font-mono font-bold">{activeRoad.width.toFixed(1)} units</span>
                    </div>

                    <div className="flex flex-col gap-1">
                      <label className="text-[9px] text-slate-500 font-bold uppercase">Road Color</label>
                      <div className="grid grid-cols-2 gap-1">
                        {ROAD_COLORS.map((c) => (
                          <button
                            key={c.hex}
                            onClick={() => {
                              pushStateToHistory();
                              setPlacedRoads(prev => prev.map(r => r.id === selectedRoadId ? { ...r, color: c.hex } : r));
                            }}
                            className={`px-1.5 py-1 text-[8px] font-bold rounded border truncate cursor-pointer transition ${
                              activeRoad.color === c.hex
                                ? 'border-violet-500 bg-violet-950/20 text-violet-250'
                                : 'border-slate-850 bg-slate-955 hover:bg-slate-800 text-slate-400'
                            }`}
                          >
                            {c.name}
                          </button>
                        ))}
                      </div>
                    </div>

                    <div className="text-[9px] text-slate-455 mt-1 flex justify-between">
                      <span>Points:</span>
                      <span className="font-mono text-slate-200 font-bold">{activeRoad.points.length}</span>
                    </div>

                    <button 
                      onClick={handleDeleteSelected}
                      className="w-full py-1.5 mt-2 bg-red-955/20 border border-red-900/50 hover:bg-red-955/50 text-red-400 font-bold text-[9px] uppercase tracking-wider rounded cursor-pointer transition"
                    >
                      Delete Road
                    </button>
                  </div>
                ) : (
                  <div className="bg-slate-950/25 p-2.5 rounded-lg border border-slate-850 text-[10px] text-slate-450 leading-relaxed">
                    <span className="text-violet-400 font-bold">Select Mode:</span> Click any placed house, road node, or tree to move, rotate, scale, or inspect it.
                  </div>
                )}

                {/* Category filters */}
                <div className="flex flex-col gap-1.5 border-t border-slate-850 pt-3">
                  <h3 className="text-[9px] font-bold text-slate-500 uppercase tracking-wider mb-1">Asset Library</h3>
                  
                  <div className="flex flex-wrap gap-0.5 bg-slate-955 p-0.5 rounded border border-slate-850 mb-1.5 shrink-0">
                    {['RHODES BUILDINGS', 'RAILROAD', 'FARMS', 'MAIN ROADS', 'RESIDENTIAL ROADS', 'NATURAL ROADS', 'JAPANESE ROADS', 'VALENTINE ROADS', 'JAPANESE HOUSES', 'JAPANESE SHOPS', 'JAPANESE PROPS', 'JAPANESE PARK', 'WESTERN BUILDINGS', 'LIVESTOCK', 'CUMBERLAND FALLS', 'ROCKS', 'NATURE', 'TRAIL', 'WILDERNESS'].map((cat) => (
                      <button
                        key={cat}
                        onClick={() => setActiveCategory(cat)}
                        className={`px-2 py-1 rounded text-[8px] font-black uppercase tracking-tight text-center cursor-pointer transition ${
                          activeCategory === cat ? 'bg-violet-600 text-white shadow' : 'text-slate-400'
                        }`}
                      >
                        {cat}
                      </button>
                    ))}
                  </div>

                  <div className="flex flex-col gap-1.5">
                    {AVAILABLE_ASSETS
                      .filter(asset => asset.category === activeCategory)
                      .map((asset) => (
                        <button
                          key={asset.id}
                          onClick={() => handleAssetPanelClick(asset)}
                          className="w-full flex items-center gap-3 px-3 py-1.5 rounded-lg border border-slate-850 bg-slate-955/40 hover:bg-slate-800/40 hover:border-slate-700 text-left text-xs font-semibold cursor-pointer transition"
                        >
                          <span className="text-xl select-none">{asset.icon}</span>
                          <span>{asset.name}</span>
                        </button>
                    ))}
                  </div>
                </div>
              </>
            )}

            {editorTool === 'place' && (
              <div className="flex flex-col gap-4">
                <div className="flex flex-col gap-1">
                  <h3 className="text-[9px] font-bold text-violet-400 uppercase tracking-wider">Placing Mode</h3>
                  {selectedAsset ? (
                    <div className="flex items-center gap-3 bg-violet-600/15 border border-violet-500/50 p-2 rounded-lg mt-1 text-xs">
                      <span className="text-2xl select-none">{selectedAsset.icon}</span>
                      <div className="flex flex-col">
                        <span className="font-bold text-violet-200">{selectedAsset.name}</span>
                        <span className="text-[9px] text-slate-400 uppercase">Active Brush</span>
                      </div>
                    </div>
                  ) : (
                    <div className="text-[10px] text-slate-400">Please choose an asset to paint below.</div>
                  )}
                </div>

                <div className="bg-slate-950/25 p-2 rounded-lg border border-slate-850 text-[10px] text-slate-455 leading-relaxed">
                  <span className="text-violet-400 font-bold">To Place:</span> Click anywhere on the grid coordinates. Switch to <span className="font-bold text-slate-300">Select Mode</span> to translate or scale placed assets.
                </div>

                <div className="flex flex-col gap-1.5 border-t border-slate-850 pt-3">
                  <h3 className="text-[9px] font-bold text-slate-500 uppercase tracking-wider mb-1">Select Asset Brush</h3>
                  
                  <div className="flex flex-wrap gap-0.5 bg-slate-955 p-0.5 rounded border border-slate-850 mb-1.5 shrink-0">
                    {['RHODES BUILDINGS', 'RAILROAD', 'FARMS', 'MAIN ROADS', 'RESIDENTIAL ROADS', 'NATURAL ROADS', 'JAPANESE ROADS', 'VALENTINE ROADS', 'JAPANESE HOUSES', 'JAPANESE SHOPS', 'JAPANESE PROPS', 'JAPANESE PARK', 'WESTERN BUILDINGS', 'LIVESTOCK', 'CUMBERLAND FALLS', 'ROCKS', 'NATURE', 'TRAIL', 'WILDERNESS'].map((cat) => (
                      <button
                        key={cat}
                        onClick={() => setActiveCategory(cat)}
                        className={`px-2 py-1 rounded text-[8px] font-black uppercase tracking-tight text-center cursor-pointer transition ${
                          activeCategory === cat ? 'bg-violet-600 text-white shadow' : 'text-slate-450'
                        }`}
                      >
                        {cat}
                      </button>
                    ))}
                  </div>

                  <div className="flex flex-col gap-1.5">
                    {AVAILABLE_ASSETS
                      .filter(asset => asset.category === activeCategory)
                      .map((asset) => {
                        const isSelected = selectedAsset?.id === asset.id;
                        return (
                          <button
                            key={asset.id}
                            onClick={() => setSelectedAsset(asset)}
                            className={`w-full flex items-center gap-3 px-3 py-1.5 rounded-lg border text-left text-xs font-semibold cursor-pointer transition-all duration-200 ${
                              isSelected 
                                ? 'bg-violet-600/20 border-violet-500 text-violet-100 shadow-[0_0_8px_rgba(139,92,246,0.15)]' 
                                : 'bg-slate-955/40 border-slate-850 hover:bg-slate-800/40 hover:border-slate-755'
                            }`}
                          >
                            <span className="text-xl select-none">{asset.icon}</span>
                            <span>{asset.name}</span>
                          </button>
                        );
                      })}
                  </div>
                </div>
              </div>
            )}

            {editorTool === 'add_road' && (
              <div className="flex flex-col gap-4">
                <div className="flex flex-col gap-1.5 bg-slate-950/40 p-2.5 rounded-lg border border-slate-850">
                  <h3 className="text-[10px] font-bold text-violet-400 uppercase tracking-wider">Road Settings</h3>
                  <div className="flex flex-col gap-1 mt-1">
                    <label className="text-[9px] text-slate-500 font-bold uppercase">New Width</label>
                    <input 
                      type="range" 
                      min="1" 
                      max="6" 
                      step="0.5"
                      value={roadWidth}
                      onMouseDown={() => pushStateToHistory()}
                      onChange={(e) => {
                        const val = parseFloat(e.target.value);
                        setRoadWidth(val);
                        if (selectedRoadId) {
                          setPlacedRoads(prev => prev.map(r => r.id === selectedRoadId ? { ...r, width: val } : r));
                        }
                      }}
                      className="w-full accent-violet-500 bg-slate-900 border border-slate-800 rounded h-1.5 cursor-pointer"
                    />
                    <span className="text-[10px] text-slate-300 font-mono font-bold">{roadWidth.toFixed(1)} units</span>
                  </div>

                  <div className="flex flex-col gap-1 mt-2">
                    <label className="text-[9px] text-slate-500 font-bold uppercase">New Color</label>
                    <div className="grid grid-cols-2 gap-1">
                      {ROAD_COLORS.map((c) => (
                        <button
                          key={c.hex}
                          onClick={() => {
                            pushStateToHistory();
                            setRoadColor(c.hex);
                            if (selectedRoadId) {
                              setPlacedRoads(prev => prev.map(r => r.id === selectedRoadId ? { ...r, color: c.hex } : r));
                            }
                          }}
                          className={`px-1.5 py-1 text-[8px] font-bold rounded border truncate cursor-pointer transition ${
                            roadColor === c.hex
                              ? 'border-violet-500 bg-violet-955/20 text-violet-250'
                              : 'border-slate-855 bg-slate-950 hover:bg-slate-800 text-slate-400'
                          }`}
                        >
                          {c.name}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="bg-slate-950/25 p-2 rounded-lg border border-slate-850 text-[10px] text-slate-450 leading-relaxed">
                  <span className="text-violet-400 font-bold">Laying Paths:</span> Click on the grid to create coordinates. Each click connects to the previous node.
                </div>

                <button
                  onClick={handleStartNewRoad}
                  className="w-full py-2 bg-violet-600 hover:bg-violet-500 border border-violet-500 text-white font-bold text-[10px] uppercase tracking-wider rounded-lg shadow-md cursor-pointer transition"
                >
                  ➕ Start New Road
                </button>
              </div>
            )}

            {editorTool === 'edit_road' && (
              <div className="flex flex-col gap-4">
                <div className="bg-slate-950/25 p-2 rounded-lg border border-slate-855 text-[10px] text-slate-455 leading-relaxed">
                  <span className="text-violet-400 font-bold">Node Editing:</span> Select a road first. Click any white sphere handle to drag it around in 3D. Press Delete/Backspace to delete the point.
                </div>

                {selectedRoadId && activeRoad && (
                  <div className="flex flex-col gap-2 bg-slate-955/40 p-2.5 rounded-lg border border-slate-850">
                    <span className="text-[9px] text-slate-500 uppercase font-black">Road Node Stats</span>
                    <div className="flex justify-between text-[10px] text-slate-300">
                      <span>Active points:</span>
                      <span className="font-mono font-bold">{activeRoad.points.length}</span>
                    </div>
                    {selectedPointIndex !== null && (
                      <>
                        <div className="flex justify-between text-[10px] text-violet-400 font-bold mt-1">
                          <span>Selected node:</span>
                          <span className="font-mono">#{selectedPointIndex + 1}</span>
                        </div>
                        <button
                          onClick={handleDeleteRoadPoint}
                          className="w-full py-1.5 mt-2 bg-red-955/20 border border-red-900/40 hover:bg-red-955/50 text-red-400 font-bold text-[9px] uppercase tracking-wider rounded cursor-pointer transition"
                        >
                          Delete Node
                        </button>
                      </>
                    )}
                  </div>
                )}
              </div>
            )}
          </div>

          <div className="p-3 border-t border-slate-855 text-[10px] text-slate-450 leading-relaxed bg-slate-955/15">
            Press Save to serialize layout changes offline.
          </div>
        </aside>
      )}

      {/* 3. Action Toolbar */}
      {IS_DEV_MODE && isEditMode && (
        <div className="absolute top-16 right-4 bottom-20 w-14 bg-slate-900/95 border border-slate-800 rounded-2xl p-2 flex flex-col items-center gap-2.5 shadow-[0_4px_24px_rgba(0,0,0,0.4)] backdrop-blur-md z-45 overflow-y-auto scrollbar-none">
          <div className="flex flex-col items-center gap-1 w-full bg-slate-950 p-1 rounded-lg border border-slate-850 shrink-0">
            <button
              onClick={handleUndo}
              disabled={undoStack.length === 0}
              className={`w-10 h-10 flex items-center justify-center rounded-md text-lg cursor-pointer transition ${
                undoStack.length > 0 ? 'text-violet-300 hover:text-white hover:bg-slate-800' : 'text-slate-700 cursor-not-allowed opacity-40'
              }`}
              title="Undo Last Action (Ctrl+Z)"
            >
              ↩️
            </button>
            <button
              onClick={handleRedo}
              disabled={redoStack.length === 0}
              className={`w-10 h-10 flex items-center justify-center rounded-md text-lg cursor-pointer transition ${
                redoStack.length > 0 ? 'text-violet-300 hover:text-white hover:bg-slate-800' : 'text-slate-700 cursor-not-allowed opacity-40'
              }`}
              title="Redo Undone Action (Ctrl+Y)"
            >
              ↪️
            </button>
          </div>

          <div className="w-8 h-px bg-slate-800 my-0.5 shrink-0" />

          {selectedObjectId && editorTool === 'select' && (
            <div className="flex flex-col items-center gap-1 w-full bg-slate-955 p-1 rounded-lg border border-slate-855 shrink-0">
              <button
                onClick={() => setTransformMode('translate')}
                className={`w-10 h-10 flex items-center justify-center rounded-md text-lg cursor-pointer transition ${
                  transformMode === 'translate' ? 'bg-violet-600 text-white shadow font-bold' : 'text-slate-455 hover:text-slate-200 hover:bg-slate-800'
                }`}
                title="Move Gizmo (G)"
              >
                🖐️
              </button>
              <button
                onClick={() => setTransformMode('rotate')}
                className={`w-10 h-10 flex items-center justify-center rounded-md text-lg cursor-pointer transition ${
                  transformMode === 'rotate' ? 'bg-violet-600 text-white shadow font-bold' : 'text-slate-455 hover:text-slate-200 hover:bg-slate-800'
                }`}
                title="Rotate Gizmo (R)"
              >
                🔄
              </button>
              <button
                onClick={() => setTransformMode('scale')}
                className={`w-10 h-10 flex items-center justify-center rounded-md text-lg cursor-pointer transition ${
                  transformMode === 'scale' ? 'bg-violet-600 text-white shadow font-bold' : 'text-slate-455 hover:text-slate-200 hover:bg-slate-800'
                }`}
                title="Scale Gizmo (S)"
              >
                📐
              </button>
            </div>
          )}

          {(selectedObjectId || selectedRoadId) && (
            <button 
              onClick={handleFocusSelected}
              className="w-10 h-10 flex items-center justify-center rounded-lg bg-sky-955/20 border border-sky-850 hover:bg-sky-955/50 hover:border-sky-700 text-sky-300 cursor-pointer transition shrink-0"
              title="Focus Camera (F)"
            >
              🔍
            </button>
          )}

          <button 
            onClick={handleDeleteSelected}
            disabled={!selectedObjectId && !selectedRoadId}
            className={`w-10 h-10 flex items-center justify-center rounded-lg border cursor-pointer transition shrink-0 ${
              selectedObjectId || selectedRoadId
                ? 'bg-red-955/20 border-red-900/40 hover:bg-red-955/50 text-red-400' 
                : 'bg-slate-950/10 border-slate-850 text-slate-700 cursor-not-allowed'
            }`}
            title="Delete Selected (Del)"
          >
            🗑️
          </button>

          <button 
            onClick={handleDuplicateSelected}
            disabled={!selectedObjectId}
            className={`w-10 h-10 flex items-center justify-center rounded-lg border cursor-pointer transition shrink-0 ${
              selectedObjectId 
                ? 'bg-violet-955/20 border-violet-800/40 hover:bg-violet-955/40 text-violet-300' 
                : 'bg-slate-950/10 border-slate-850 text-slate-700 cursor-not-allowed'
            }`}
            title="Duplicate Selected (D)"
          >
            👥
          </button>

          <div className="w-8 h-px bg-slate-800 my-1 shrink-0" />

          <button 
            onClick={handleSave} 
            className="w-10 h-10 flex items-center justify-center rounded-lg bg-violet-955/20 border border-violet-800/40 hover:bg-violet-955/50 text-violet-300 cursor-pointer transition shrink-0"
            title="Save Map Offline"
          >
            💾
          </button>
          <button 
            onClick={handleLoad} 
            className="w-10 h-10 flex items-center justify-center rounded-lg bg-emerald-955/20 border border-emerald-800/40 hover:bg-emerald-955/50 text-emerald-300 cursor-pointer transition shrink-0"
            title="Load Map Save"
          >
            📂
          </button>
          <button 
            onClick={handleClear} 
            className="w-10 h-10 flex items-center justify-center rounded-lg bg-red-955/10 hover:bg-red-955/40 border border-red-900/40 hover:border-red-650 text-red-400 cursor-pointer transition shrink-0"
            title="Clear All Extensions"
          >
            ❌
          </button>
          <button 
            onClick={handleResetCamera} 
            className="w-10 h-10 flex items-center justify-center rounded-lg bg-slate-850 border border-slate-750 text-slate-200 hover:bg-slate-700 cursor-pointer transition shrink-0"
            title="Reset Camera View"
          >
            🎥
          </button>
        </div>
      )}

      {/* 4. Selected Properties Overlay */}
      {IS_DEV_MODE && isEditMode && (
        <div className="absolute bottom-4 left-60 max-w-sm w-full bg-slate-900/95 border border-slate-800 rounded-xl p-4 shadow-[0_8px_32px_rgba(0,0,0,0.5)] backdrop-blur-md z-40">
        </div>
      )}

      {/* 5. Bottom Status Bar */}
      {isEditMode && (
        <div className="absolute bottom-4 left-4 right-4 flex justify-between items-center bg-slate-900/95 border border-slate-800 rounded-xl px-4 py-3 shadow-[0_4px_24px_rgba(0,0,0,0.5)] backdrop-blur-md z-45 text-xs text-slate-350">
          <div className="flex items-center gap-6">
            <div className="flex items-center gap-2">
              <span className="text-slate-500 uppercase font-bold text-[9px] tracking-wider select-none">Pointer:</span>
              <span id="statusbar-coords" className="font-mono text-slate-200 bg-slate-950 px-2 py-0.5 rounded border border-slate-850 font-bold">
                X: 0.0 | Y: 0.0 | Z: 0.0
              </span>
            </div>
            <div className="w-px h-4 bg-slate-850" />
            <div className="flex items-center gap-2">
              <span className="text-slate-500 uppercase font-bold text-[9px] tracking-wider select-none">Selected:</span>
              <span id="selected-id" className="font-mono font-bold text-violet-400">
                {selectedObjectId ? selectedObjectId : (selectedRoadId ? selectedRoadId : 'None')}
              </span>
            </div>
          </div>
          
          {selectedObjectId && (
            <div className="flex items-center gap-6 animate-fade-in">
              <div className="flex items-center gap-2">
                <span className="text-slate-500 uppercase font-bold text-[9px] tracking-wider select-none">
                  {targetObj.parentId ? 'Local Position:' : 'Position:'}
                </span>
                <span id="selected-pos" className="font-mono text-slate-200 bg-slate-950 px-2 py-0.5 rounded border border-slate-850 font-bold">
                  {(() => {
                    const obj = placedObjects.find(o => o.id === selectedObjectId);
                    return obj ? `X: ${obj.position[0].toFixed(1)} | Y: ${obj.position[1].toFixed(1)} | Z: ${obj.position[2].toFixed(1)}` : 'X: 0.0 | Y: 0.0 | Z: 0.0';
                  })()}
                </span>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-slate-500 uppercase font-bold text-[9px] tracking-wider select-none">Rotation:</span>
                <span id="selected-rot" className="font-mono text-slate-200 bg-slate-950 px-2 py-0.5 rounded border border-slate-850 font-bold">
                  {(() => {
                    const obj = placedObjects.find(o => o.id === selectedObjectId);
                    const degY = obj ? Math.round(obj.rotation[1] * (185 / Math.PI)) : 0;
                    return `Y: ${degY}°`;
                  })()}
                </span>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-slate-500 uppercase font-bold text-[9px] tracking-wider select-none">Scale:</span>
                <span id="selected-scale" className="font-mono text-slate-200 bg-slate-950 px-2 py-0.5 rounded border border-slate-850 font-bold">
                  {(() => {
                    const obj = placedObjects.find(o => o.id === selectedObjectId);
                    return obj ? `${obj.scale[0].toFixed(2)}` : '1.00';
                  })()}
                </span>
              </div>
            </div>
          )}

          {selectedRoadId && activeRoad && (
            <div className="flex items-center gap-6 animate-fade-in">
              <div className="flex items-center gap-2">
                <span className="text-slate-500 uppercase font-bold text-[9px] tracking-wider select-none">Width:</span>
                <span className="font-mono text-slate-200 bg-slate-950 px-2 py-0.5 rounded border border-slate-850 font-bold">
                  {activeRoad.width.toFixed(1)} units
                </span>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-slate-500 uppercase font-bold text-[9px] tracking-wider select-none">Nodes:</span>
                <span className="font-mono text-slate-200 bg-slate-950 px-2 py-0.5 rounded border border-slate-850 font-bold">
                  {activeRoad.points.length} points
                </span>
              </div>
            </div>
          )}
        </div>
      )}

      {/* 5. 3D Viewport View */}
      <div className="flex-1 h-full relative">
        <Canvas
          shadows={{ type: THREE.PCFShadowMap }}
          camera={{ 
            position: [
              initialPlayerTransform.position[0], 
              initialPlayerTransform.position[1] + 6, 
              initialPlayerTransform.position[2] + 9
            ], 
            fov: 50 
          }}
          gl={{ antialias: true }}
        >
          <RenderProfilerComponent />
          <Environment 
            playerRef={localPlayerRef} 
            onMountToggle={handleMountToggle} 
            mountedHorseId={mountedHorseId} 
          />

          {/* Local Player */}
          <PlayerAvatarView 
            id={localPlayerId} 
            isLocal={true} 
            initialPosition={initialPlayerTransform.position}
            isEditMode={isEditMode}
            playerRef={localPlayerRef}
            placedObjects={placedObjects}
            isMounted={!!mountedHorseId}
            onDismount={() => {
              if (!!mountedHorseId) {
                runtime?.commandBus?.execute(GameCommands.TOGGLE_MOUNT);
              }
            }}
          />

          {/* Remote Players via Decoupled Engine */}
          <RemotePlayersLayer isEditMode={isEditMode} />

          {/* Placed Objects Extension Layer (recursively nests parent-child structures) */}
          {placedObjects
            .filter((obj) => !obj.parentId)
            .map((obj) => (
              <PlacedNode
                key={obj.id}
                obj={obj}
                allObjects={placedObjects}
                onSelect={(objId) => {
                  setSelectedObjectId(objId);
                  setSelectedRoadId(null);
                  setSelectedPointIndex(null);
                }}
                selectedObjectId={selectedObjectId}
                transformMode={transformMode}
                orbitControlsRef={orbitControlsRef}
                onUpdateTransform={handleUpdateTransform}
                editorTool={editorTool}
                transformRef={transformRef}
                lockHeight={lockHeight}
              />
            ))}

          {/* Custom Roads Layer */}
          {placedRoads.map((road) => (
            <RoadRender
              key={road.id}
              id={road.id}
              points={road.points}
              width={road.width}
              color={road.color}
              isSelected={selectedRoadId === road.id}
              onSelectRoad={(roadId) => {
                setSelectedRoadId(roadId);
                setSelectedObjectId(null);
                setSelectedPointIndex(null);
              }}
              editorTool={editorTool}
            />
          ))}

          {/* Road Edit point handles */}
          {isEditMode && editorTool === 'edit_road' && selectedRoadId && activeRoad && (
            <RoadPointHandles
              road={activeRoad}
              selectedPointIndex={selectedPointIndex}
              onSelectPoint={setSelectedPointIndex}
              onUpdatePoint={(idx, newPos) => handleUpdateRoadPoint(selectedRoadId, idx, newPos)}
              orbitControlsRef={orbitControlsRef}
              transformRef={transformRef}
            />
          )}

          {/* Editor Rays and Grids */}
          {isEditMode && (
            <EditorHelpers
              editorTool={editorTool}
              selectedAsset={selectedAsset}
              onPlaceObject={handlePlaceObject}
              onAddRoadPoint={handleAddRoadPoint}
              onSelect={setSelectedObjectId}
              onSelectRoad={setSelectedRoadId}
              transformRef={transformRef}
            />
          )}

          {/* OrbitControls enabled ONLY in Develop Mode for Free-Look */}
          <OrbitControls
            ref={orbitControlsRef}
            enabled={isEditMode}
            enableDamping
            dampingFactor={0.05}
            maxPolarAngle={Math.PI / 2.05}
            minDistance={2}
            maxDistance={58}
          />

          {/* PlayCameraController to dynamically follow the player in Play mode */}
          <PlayCameraController
            isEditMode={isEditMode}
            localPlayerRef={localPlayerRef}
          />
        </Canvas>

        {/* Real-Time World Partition Debug Visualization Matrix (Requirement 13) */}
        <StreamingDebugOverlay playerRef={localPlayerRef} />

        {/* 6. Telemetry Debug HUD Overlay */}
        <F3TelemetryOverlay isOpen={isTelemetryOpen} />
      </div>
    </div>
  );
}
