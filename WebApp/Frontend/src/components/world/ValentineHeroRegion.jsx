import React, { useMemo } from 'react';
import * as THREE from 'three';
import {
  WSHotel,
  WSSaloon,
  WSStore,
  WSSheriff,
  WSGunsmith,
  WSBank,
  WSDoctor,
  WSLawOffice,
  WSKeanesSaloon,
  WSChurch,
  WSTrainStation,
  WSStable,
  WSAuctionYard,
  WSLivestockPen,
  WSWindmill,
  WSHitchingPost,
  WSLantern,
  WSCampfire,
  WSTent,
  WSCrate,
  WSBarrel,
  WSHayStack,
  WSWagon,
  WSRockShelf,
  WSCliffPiece,
  WSFallenTree,
  WSWoodenSidewalk,
  WSOuthouse,
  WSStorageShed,
  WSResidentialCabin,
  WSSmallCommercial,
  WSCow,
  WSHorse,
  WSRanchWorker,
  WSLoadingRamp,
  WSFeedTrough,
  WSWaterTrough,
  WSDebrisPile,
  WSSaddleRack,
  WSGroomingRack,
  WSBucket,
  WSTrainPlatform,
  WSRailwayTracks,
  WSRailroadCrossing,
  WSTelegraphPole,
  WSBaggage,
  WSStagecoach,
  WSGallows,
  WSTheaterTent,
  WSTicketBooth,
  WSButcherStall,
  WSButcherNPC,
  WSCookingPot,
  WSEventBanner,
  WSFirewood,
  WSBackDoorPorch,
} from './WesternAssets';
import WSHorseMount from './WSHorseMount';
import { WoodenFence } from './Props';
import { PineTree } from './Vegetation';
import { CumberlandFallsLogBridge } from '../bridges';
import { ValentineMudRoad, DirtTrailBlock } from './RoadAssets';
import GroundSurfaceSystem, { SURFACE_TYPES } from '../../core/ground/GroundSurfaceSystem';

export default function ValentineHeroRegion({ playerRef, onMountToggle, mountedHorseId }) {
  // 1. Street Lanterns Layout
  const lanternPositions = useMemo(() => [
    [-542, 0.16, 362], [-520, 0.16, 362], [-495, 0.16, 362], [-475, 0.16, 362], [-455, 0.16, 362],
    [-530, 0.16, 338], [-502, 0.16, 338], [-482, 0.16, 338], [-460, 0.16, 338],
    [-475, 0.20, 305], [-508, 0.18, 305], [-420, 0.24, 288],
  ], []);

  // 2. Hitching Rails Layout
  const hitchingPositions = useMemo(() => [
    [-538, 0.16, 361.5], [-515, 0.16, 361.5], [-490, 0.16, 361.5], [-470, 0.16, 361.5], [-452, 0.16, 361.5],
    [-525, 0.16, 338.5], [-498, 0.16, 338.5], [-478, 0.16, 338.5], [-455, 0.16, 338.5],
    [-475, 0.20, 308], [-508, 0.18, 308], [-420, 0.24, 286],
  ], []);

  // 3. Heartlands Prairie Pine Trees & Boulders
  const prairieTrees = useMemo(() => [
    [-620, 0.8, 370], [-630, 1.2, 410], [-590, 0.6, 430], [-560, 0.4, 440],
    [-600, 0.5, 330], [-620, 1.5, 310], [-580, 2.8, 295], [-550, 0.3, 270],
    [-460, 0.2, 250], [-430, 0.2, 240], [-520, 0.1, 235], [-560, 0.2, 240],
    [-390, 0.5, 370], [-370, 0.8, 390], [-410, 0.4, 420], [-380, 0.6, 330],
  ], []);

  const prairieRocks = useMemo(() => [
    [-590, 3.2, 300], [-595, 3.0, 305], [-585, 3.4, 295], // Heartlands Ridge Boulders
    [-560, 0.3, 380], [-610, 0.4, 420], [-440, 0.2, 260],
    [-510, 0.1, 242], [-490, 0.1, 242], [-470, 0.1, 242], // Dakota Creek River Boulders
  ], []);

  // 4. Chadwick Ranch Split-Rail Cattle Fences
  const ranchFences = useMemo(() => [
    // North Fence Row
    [-615, 0.22, 415], [-603, 0.22, 415], [-591, 0.22, 415], [-579, 0.22, 415], [-567, 0.22, 415],
    // South Fence Row
    [-615, 0.22, 365], [-603, 0.22, 365], [-591, 0.22, 365], [-579, 0.22, 365], [-567, 0.22, 365],
  ], []);

  return (
    <group name="valentine_hero_region">
      {/* ------------------------------------------------------------- */}
      {/* 1. VALENTINE COMMERCIAL FRONTIER TOWN (MAIN STREET & ALLEYS)  */}
      {/* ------------------------------------------------------------- */}

      {/* Main Commercial Dirt Road Bed (with subtle natural S-curve angle) */}
      <group rotation={[0, 0.03, 0]}>
        <ValentineMudRoad position={[-495, 0.16, 350]} length={120} width={16.0} />
      </group>

      {/* Secondary Cross Streets & Intersections */}
      {/* Intersection 1: Livestock Auction Alley (South T-Intersection) */}
      <DirtTrailBlock position={[-508, 0.16, 325]} length={40} width={10.0} rotation={[0, 0, 0]} />

      {/* Intersection 2: Station & Church Avenue (East Cross Street) */}
      <DirtTrailBlock position={[-420, 0.20, 316]} length={65} width={8.5} rotation={[0, 0, 0]} />

      {/* Intersection 3: Chadwick Ranch Trail (West Countryside Entrance Road) */}
      <DirtTrailBlock position={[-560, 0.18, 370]} length={50} width={9.0} rotation={[0, Math.PI / 6, 0]} />

      {/* Intersection 4: Dakota Creek South Pass (South Crossing Trail) */}
      <DirtTrailBlock position={[-500, 0.10, 270]} length={50} width={8.0} rotation={[0, 0, 0]} />

      {/* North Side Commercial Buildings (Staggered Frontages) */}
      <WSHotel position={[-538.0, 0.16, 359.5]} rotation={[0, Math.PI, 0]} />
      <WSSaloon position={[-515.0, 0.16, 359.0]} rotation={[0, Math.PI, 0]} />
      <WSStore position={[-490.0, 0.16, 359.8]} rotation={[0, Math.PI, 0]} />
      <WSSheriff position={[-470.0, 0.16, 359.2]} rotation={[0, Math.PI, 0]} />
      <WSGunsmith position={[-452.0, 0.16, 359.5]} rotation={[0, Math.PI, 0]} />

      {/* North Raised Wooden Boardwalk Sidewalks */}
      <WSWoodenSidewalk position={[-538.0, 0.16, 357.2]} width={7.5} />
      <WSWoodenSidewalk position={[-515.0, 0.16, 357.2]} width={7.5} />
      <WSWoodenSidewalk position={[-490.0, 0.16, 357.2]} width={6.5} />
      <WSWoodenSidewalk position={[-470.0, 0.16, 357.2]} width={5.5} />
      <WSWoodenSidewalk position={[-452.0, 0.16, 357.2]} width={4.5} />

      {/* South Side Commercial Buildings (Staggered Frontages) */}
      <WSBank position={[-525.0, 0.16, 340.5]} rotation={[0, 0, 0]} />
      <WSDoctor position={[-498.0, 0.16, 341.0]} rotation={[0, 0, 0]} />
      <WSLawOffice position={[-478.0, 0.16, 340.8]} rotation={[0, 0, 0]} />
      <WSKeanesSaloon position={[-455.0, 0.16, 341.2]} rotation={[0, 0, 0]} />

      {/* South Raised Wooden Boardwalk Sidewalks */}
      <WSWoodenSidewalk position={[-525.0, 0.16, 342.8]} width={6.5} />
      <WSWoodenSidewalk position={[-498.0, 0.16, 342.8]} width={4.5} />
      <WSWoodenSidewalk position={[-478.0, 0.16, 342.8]} width={5.5} />
      <WSWoodenSidewalk position={[-455.0, 0.16, 342.8]} width={5.0} />

      {/* Town Landmarks & Infrastructure */}
      <WSChurch position={[-405.0, 0.35, 350.0]} rotation={[0, -Math.PI / 2, 0]} />
      <WSWindmill position={[-530.0, 0.16, 375.0]} />

      {/* ------------------------------------------------------------- */}
      {/* 1.5 THE HIDDEN BACKSIDE OF VALENTINE (NORTH & SOUTH ALLEYS)   */}
      {/* ------------------------------------------------------------- */}

      {/* 1. NORTHERN BACK ALLEY & REAR YARDS (Z: 366 to 376) */}
      {/* Smith's Saloon Rear */}
      <WSBackDoorPorch position={[-540.0, 0.16, 362.5]} rotation={[0, Math.PI, 0]} />
      <WSOuthouse position={[-544.0, 0.16, 366.5]} rotation={[0, Math.PI, 0]} />
      <WSFirewood position={[-536.0, 0.16, 365.8]} rotation={[0, Math.PI, 0]} />
      <WSBarrel position={[-538.0, 0.16, 364.5]} />
      <WSBarrel position={[-537.0, 0.16, 365.2]} />

      {/* Valentine Hotel Rear */}
      <WSBackDoorPorch position={[-515.0, 0.16, 362.5]} rotation={[0, Math.PI, 0]} />
      <WSFirewood position={[-520.0, 0.16, 366.5]} rotation={[0, Math.PI, 0]} />
      <WSCrate position={[-511.0, 0.16, 365.8]} />
      <WSDebrisPile position={[-522.0, 0.16, 367.0]} />

      {/* Gunsmith Rear */}
      <WSStorageShed position={[-492.0, 0.16, 367.0]} rotation={[0, Math.PI, 0]} />
      <WSOuthouse position={[-497.0, 0.16, 366.5]} rotation={[0, Math.PI, 0]} />
      <WSDebrisPile position={[-488.0, 0.16, 366.0]} />

      {/* General Store Rear Delivery Dock */}
      <WSBackDoorPorch position={[-470.0, 0.16, 362.5]} rotation={[0, Math.PI, 0]} />
      <WSWagon position={[-472.0, 0.16, 368.5]} rotation={[0, 0.2, 0]} />
      <WSCrate position={[-466.0, 0.16, 365.5]} />
      <WSCrate position={[-467.5, 0.16, 365.5]} />
      <WSBarrel position={[-464.0, 0.16, 366.0]} />

      {/* Northern Back Alley Dirt Path & Shortcut */}
      <DirtTrailBlock position={[-500.0, 0.16, 367.0]} length={110} width={3.5} rotation={[0, Math.PI / 2, 0]} />
      <DirtTrailBlock position={[-540.0, 0.16, 356.0]} length={20} width={3.0} rotation={[0, 0, 0]} />

      {/* 2. SOUTHERN BACK ALLEY & REAR YARDS (Z: 326 to 336) */}
      {/* Keanes Saloon Rear */}
      <WSBackDoorPorch position={[-455.0, 0.16, 337.5]} rotation={[0, 0, 0]} />
      <WSOuthouse position={[-459.0, 0.16, 333.5]} rotation={[0, 0, 0]} />
      <WSBarrel position={[-452.0, 0.16, 334.8]} />
      <WSHitchingPost position={[-450.0, 0.16, 334.5]} />

      {/* Sheriff Law Office & Jail Rear */}
      <WSOuthouse position={[-478.0, 0.16, 333.5]} rotation={[0, 0, 0]} />
      <WSFirewood position={[-482.0, 0.16, 334.0]} rotation={[0, 0, 0]} />
      <WSHitchingPost position={[-474.0, 0.16, 334.2]} />

      {/* Doctor's Office Rear */}
      <WSBackDoorPorch position={[-498.0, 0.16, 337.5]} rotation={[0, 0, 0]} />
      <WSCrate position={[-502.0, 0.16, 334.0]} />
      <WSCrate position={[-494.0, 0.16, 334.5]} />

      {/* Bank Rear Security Yard */}
      <WSOuthouse position={[-525.0, 0.16, 333.5]} rotation={[0, 0, 0]} />
      <WoodenFence position={[-525.0, 0.16, 332.0]} rotation={[0, Math.PI / 2, 0]} />
      <WoodenFence position={[-529.0, 0.16, 335.0]} rotation={[0, 0, 0]} />

      {/* Southern Back Alley Dirt Path & Shortcut */}
      <DirtTrailBlock position={[-490.0, 0.16, 334.0]} length={90} width={3.5} rotation={[0, Math.PI / 2, 0]} />
      <DirtTrailBlock position={[-490.0, 0.16, 344.0]} length={18} width={3.0} rotation={[0, 0, 0]} />

      {/* Small Commercial Tradesman Offices & Residential Outskirts Housing */}
      <WSSmallCommercial position={[-552.0, 0.16, 359.0]} rotation={[0, Math.PI, 0]} />
      <WSSmallCommercial position={[-435.0, 0.16, 359.0]} rotation={[0, Math.PI, 0]} />
      <WSResidentialCabin position={[-415.0, 0.32, 328.0]} rotation={[0, -1.0, 0]} />
      <WSResidentialCabin position={[-385.0, 0.38, 362.0]} rotation={[0, 2.5, 0]} />

      {/* Town Clutter & Supplies */}
      <WSCrate position={[-528, 0.16, 358]} />
      <WSBarrel position={[-498, 0.16, 358]} />
      <WSCrate position={[-465, 0.16, 342]} />
      <WSWagon position={[-480, 0.16, 354]} rotation={[0, 0.3, 0]} />

      {/* Street Lantern Posts */}
      {lanternPositions.map((pos, idx) => (
        <WSLantern key={`lantern_${idx}`} position={pos} />
      ))}

      {/* Hitching Posts */}
      {hitchingPositions.map((pos, idx) => (
        <WSHitchingPost key={`hitch_${idx}`} position={pos} />
      ))}

      {/* ------------------------------------------------------------- */}
      {/* 2. VALENTINE LIVESTOCK & CATTLE AUCTION DISTRICT (5 ZONES)    */}
      {/* ------------------------------------------------------------- */}

      {/* ZONE A: CENTRAL AUCTION RING & BIDDING ARENA */}
      <WSAuctionYard position={[-508.0, 0.18, 300.0]} rotation={[0, 0, 0]} />
      {/* Auctioneer NPC on Podium */}
      <WSRanchWorker position={[-508.0, 0.58, 300.0]} rotation={[0, Math.PI, 0]} shirtColor="#7c2d12" hatColor="#451a03" />
      {/* Bidding Ranchers Around Ring */}
      <WSRanchWorker position={[-504.0, 0.18, 303.0]} rotation={[0, -2.2, 0]} shirtColor="#b45309" hatColor="#78350f" />
      <WSRanchWorker position={[-512.0, 0.18, 303.0]} rotation={[0, 2.2, 0]} shirtColor="#1e293b" hatColor="#451a03" />
      <WSRanchWorker position={[-508.0, 0.18, 296.0]} rotation={[0, 0, 0]} shirtColor="#047857" hatColor="#78350f" />

      {/* ZONE B: CATTLE HOLDING PENS & LOADING CHUTE RAMP */}
      <WSLivestockPen position={[-490.0, 0.18, 312.0]} />
      <WSLivestockPen position={[-482.0, 0.18, 312.0]} />
      <WSLivestockPen position={[-490.0, 0.18, 295.0]} />
      <WSLivestockPen position={[-482.0, 0.18, 295.0]} />

      {/* Operable Pen Gates */}
      <WoodenFence position={[-486.0, 0.18, 316.0]} rotation={[0, Math.PI / 2, 0]} />
      <WoodenFence position={[-486.0, 0.18, 291.0]} rotation={[0, Math.PI / 2, 0]} />

      {/* Sloped Livestock Loading Chute Ramp */}
      <WSLoadingRamp position={[-518.0, 0.18, 312.0]} rotation={[0, Math.PI / 2, 0]} />

      {/* Animated Hereford & Longhorn Cattle */}
      <WSCow position={[-492.0, 0.18, 313.0]} rotation={[0, 0.4, 0]} color="#b45309" />
      <WSCow position={[-486.0, 0.18, 311.0]} rotation={[0, -0.8, 0]} color="#7c2d12" />
      <WSCow position={[-480.0, 0.18, 313.0]} rotation={[0, 1.2, 0]} color="#b45309" />
      <WSCow position={[-488.0, 0.18, 294.0]} rotation={[0, -0.3, 0]} color="#78350f" />
      <WSCow position={[-484.0, 0.18, 296.0]} rotation={[0, 0.9, 0]} color="#b45309" />
      <WSCow position={[-494.0, 0.18, 296.0]} rotation={[0, -1.4, 0]} color="#9a3412" />

      {/* Pen Feed & Water Troughs */}
      <WSFeedTrough position={[-486.0, 0.18, 315.5]} rotation={[0, Math.PI / 2, 0]} />
      <WSWaterTrough position={[-494.0, 0.18, 315.5]} rotation={[0, Math.PI / 2, 0]} />
      <WSFeedTrough position={[-486.0, 0.18, 291.5]} rotation={[0, Math.PI / 2, 0]} />
      <WSWaterTrough position={[-494.0, 0.18, 291.5]} rotation={[0, Math.PI / 2, 0]} />

      {/* Pen Manure & Debris Details */}
      <WSDebrisPile position={[-491.0, 0.18, 310.0]} />
      <WSDebrisPile position={[-481.0, 0.18, 309.0]} />
      <WSDebrisPile position={[-489.0, 0.18, 297.0]} />
      <WSDebrisPile position={[-483.0, 0.18, 294.0]} />

      {/* ZONE C: LIVERY STABLE & HORSE TRANSPORTATION ECOSYSTEM */}
      <WSStable position={[-475.0, 0.20, 300.0]} rotation={[0, Math.PI / 2, 0]} />
      <WSRanchWorker position={[-476.0, 0.20, 303.0]} rotation={[0, 1.2, 0]} shirtColor="#0369a1" hatColor="#451a03" />

      {/* Interior Stall Equipment & Bedding */}
      <WSSaddleRack position={[-478.0, 0.20, 302.0]} rotation={[0, Math.PI / 2, 0]} />
      <WSSaddleRack position={[-478.0, 0.20, 298.0]} rotation={[0, Math.PI / 2, 0]} />
      <WSHayStack position={[-472.0, 0.20, 301.0]} />
      <WSFeedTrough position={[-472.0, 0.20, 299.0]} rotation={[0, 0, 0]} />
      <WSWaterTrough position={[-472.0, 0.20, 296.0]} rotation={[0, 0, 0]} />

      {/* Outdoor Horse Grooming & Washing Station */}
      <WSGroomingRack position={[-464.0, 0.20, 304.0]} rotation={[0, Math.PI / 2, 0]} />
      <WSBucket position={[-465.0, 0.20, 303.0]} />
      <WSBucket position={[-463.0, 0.20, 305.0]} />
      <WSRanchWorker position={[-463.0, 0.20, 303.5]} rotation={[0, -1.8, 0]} shirtColor="#b45309" hatColor="#78350f" />

      {/* Interactive Mountable Western Horses (PLAYER -> STABLE -> HORSE -> ROAD) */}
      <WSHorseMount 
        id="val_horse_1" 
        position={[-476.0, 0.20, 312.0]} 
        rotation={[0, 0.3, 0]} 
        color="#78350f" 
        name="Chestnut Mustang" 
        playerRef={playerRef} 
        onMountToggle={onMountToggle} 
        isMounted={mountedHorseId === 'val_horse_1'} 
      />
      <WSHorseMount 
        id="val_horse_2" 
        position={[-471.0, 0.20, 312.0]} 
        rotation={[0, -0.6, 0]} 
        color="#1e293b" 
        name="Black Thoroughbred" 
        playerRef={playerRef} 
        onMountToggle={onMountToggle} 
        isMounted={mountedHorseId === 'val_horse_2'} 
      />
      <WSHorseMount 
        id="val_horse_3" 
        position={[-467.0, 0.20, 312.0]} 
        rotation={[0, 0.8, 0]} 
        color="#b45309" 
        name="Palomino Draft" 
        playerRef={playerRef} 
        onMountToggle={onMountToggle} 
        isMounted={mountedHorseId === 'val_horse_3'} 
      />

      {/* Hitching Rails */}
      <WSHitchingPost position={[-475.0, 0.20, 311.0]} rotation={[0, Math.PI / 2, 0]} />

      {/* ZONE D: WAGON DEPOT & FREIGHT PARKING */}
      <WSHayStack position={[-502.0, 0.18, 290.0]} />
      <WSHayStack position={[-498.0, 0.18, 290.0]} />
      <WSHayStack position={[-494.0, 0.18, 288.0]} />
      <WSBarrel position={[-506.0, 0.18, 289.0]} />
      <WSBarrel position={[-508.0, 0.18, 289.0]} />
      <WSCrate position={[-510.0, 0.18, 291.0]} />
      <WSStorageShed position={[-515.0, 0.18, 288.0]} rotation={[0, Math.PI / 2, 0]} />
      <WSWagon position={[-522.0, 0.18, 292.0]} rotation={[0, 0.4, 0]} />
      <WSWagon position={[-460.0, 0.20, 295.0]} rotation={[0, -0.8, 0]} />

      {/* ZONE E: MUDDY HORSE PATH & TOWN ROAD CONNECTION */}
      <DirtTrailBlock position={[-475.0, 0.16, 325.0]} width={5} />
      <WSRanchWorker position={[-520.0, 0.18, 310.0]} rotation={[0, -Math.PI / 2, 0]} shirtColor="#b45309" hatColor="#78350f" />

      {/* ------------------------------------------------------------- */}
      {/* 3. CHADWICK RANCH & HEARTLANDS FARMS                           */}
      {/* ------------------------------------------------------------- */}

      {/* Ranch House & Big Red Dairy Barn */}
      <WSHotel position={[-580.0, 0.22, 390.0]} rotation={[0, Math.PI / 4, 0]} />
      <WSStable position={[-600.0, 0.22, 400.0]} rotation={[0, 0, 0]} />
      <WSWindmill position={[-610.0, 0.22, 380.0]} />
      <WSWagon position={[-592.0, 0.22, 385.0]} rotation={[0, -0.5, 0]} />

      {/* Cattle Fences */}
      {ranchFences.map((pos, idx) => (
        <WoodenFence key={`fence_${idx}`} position={pos} />
      ))}

      {/* Hay Bales & Ranch Clutter */}
      <WSHayStack position={[-595, 0.22, 396]} />
      <WSHayStack position={[-597, 0.22, 396]} />
      <WSCrate position={[-575, 0.22, 386]} />

      {/* ------------------------------------------------------------- */}
      {/* 4. VALENTINE RAILWAY AND TRANSPORTATION DISTRICT               */}
      {/* ------------------------------------------------------------- */}

      {/* Main Railway Station Building (Ticketing, Waiting Porch, Post Office, Telegraph) */}
      <WSTrainStation position={[-420.0, 0.24, 282.0]} rotation={[0, 0, 0]} />

      {/* Walkable Boarding Platform with Passenger Benches & Freight */}
      <WSTrainPlatform position={[-420.0, 0.20, 274.0]} length={55.0} width={4.5} />
      <WSBaggage position={[-432.0, 0.45, 274.0]} />
      <WSBaggage position={[-408.0, 0.45, 274.0]} />
      <WSCrate position={[-426.0, 0.45, 274.0]} />
      <WSBarrel position={[-414.0, 0.45, 274.0]} />
      <WSBarrel position={[-412.0, 0.45, 274.0]} />

      {/* Continuous Steel Railway Track Line */}
      <WSRailwayTracks position={[-420.0, 0.16, 270.0]} length={180.0} />

      {/* Timber Railroad Crossing (Connecting Station Road -> Highway) */}
      <WSRailroadCrossing position={[-400.0, 0.16, 270.0]} width={10.0} />

      {/* Station Telegraph Pole Line */}
      <WSTelegraphPole position={[-455.0, 0.16, 277.0]} />
      <WSTelegraphPole position={[-420.0, 0.16, 277.0]} />
      <WSTelegraphPole position={[-385.0, 0.16, 277.0]} />
      <WSTelegraphPole position={[-350.0, 0.16, 277.0]} />

      {/* Passenger Stagecoach & Depot Area */}
      <WSStagecoach position={[-442.0, 0.20, 285.0]} rotation={[0, 0.3, 0]} />
      <WSHitchingPost position={[-434.0, 0.20, 285.0]} rotation={[0, 0, 0]} />
      <WSHorse position={[-435.0, 0.20, 286.0]} rotation={[0, -0.4, 0]} color="#78350f" />

      {/* Station Road Network (Connecting Valentine Main Street -> Station -> Highway) */}
      <DirtTrailBlock position={[-460.0, 0.16, 320.0]} width={6} />
      <DirtTrailBlock position={[-435.0, 0.16, 298.0]} width={6} />
      <DirtTrailBlock position={[-400.0, 0.16, 260.0]} width={6} />

      {/* ------------------------------------------------------------- */}
      {/* 4.5 VALENTINE PUBLIC EVENT & GATHERING DISTRICT               */}
      {/* ------------------------------------------------------------- */}

      {/* 1. Town Execution Square & Scaffold Gallows */}
      <WSGallows position={[-485.0, 0.20, 340.0]} rotation={[0, Math.PI / 2, 0]} />
      <WSRanchWorker position={[-485.0, 2.0, 340.0]} shirtColor="#1e293b" hatColor="#0f172a" />
      <WSRanchWorker position={[-481.0, 0.20, 338.0]} rotation={[0, -Math.PI / 3, 0]} shirtColor="#7c2d12" />
      <WSRanchWorker position={[-482.0, 0.20, 342.0]} rotation={[0, -Math.PI / 4, 0]} shirtColor="#b45309" />
      <WSEventBanner position={[-485.0, 0.20, 346.0]} width={6.0} />

      {/* 2. Magic Lantern & Vaudeville Theater Tent & Ticket Booth */}
      <WSTheaterTent position={[-465.0, 0.20, 320.0]} rotation={[0, Math.PI, 0]} />
      <WSTicketBooth position={[-465.0, 0.20, 328.5]} rotation={[0, 0, 0]} />
      <WSRanchWorker position={[-465.0, 0.20, 329.2]} rotation={[0, Math.PI, 0]} shirtColor="#65a30d" hatColor="#1e293b" />
      {/* Spectator Benches */}
      <group position={[-465.0, 0.20, 332.0]}>
        <mesh position={[-1.2, 0.2, 0]} castShadow><boxGeometry args={[1.6, 0.1, 0.4]} /><meshStandardMaterial color="#451a03" /></mesh>
        <mesh position={[1.2, 0.2, 0]} castShadow><boxGeometry args={[1.6, 0.1, 0.4]} /><meshStandardMaterial color="#451a03" /></mesh>
      </group>

      {/* 3. Valentine Butcher Market Stall */}
      <WSButcherStall position={[-445.0, 0.20, 335.0]} rotation={[0, -Math.PI / 2, 0]} />
      <WSButcherNPC position={[-445.0, 0.20, 334.2]} rotation={[0, 0, 0]} />
      <WSWagon position={[-441.0, 0.20, 338.0]} rotation={[0, 0.4, 0]} />
      <WSCrate position={[-448.0, 0.20, 336.0]} />
      <WSBarrel position={[-447.0, 0.20, 337.0]} />

      {/* 4. Travelers' Outpost & Cooking Camp */}
      <WSTent position={[-432.0, 0.20, 318.0]} rotation={[0, -0.6, 0]} />
      <WSTent position={[-438.0, 0.20, 312.0]} rotation={[0, 0.8, 0]} />
      <WSCampfire position={[-435.0, 0.20, 315.0]} />
      <WSCookingPot position={[-435.0, 0.20, 315.0]} />
      <WSCrate position={[-437.0, 0.20, 315.0]} />
      <WSBarrel position={[-433.0, 0.20, 314.0]} />
      <WSRanchWorker position={[-436.0, 0.20, 316.0]} rotation={[0, 0.5, 0]} shirtColor="#d97706" />

      {/* Connecting Open Event Trails */}
      <DirtTrailBlock position={[-465.0, 0.16, 332.0]} width={8} />
      <DirtTrailBlock position={[-445.0, 0.16, 325.0]} width={8} />

      {/* ------------------------------------------------------------- */}
      {/* 5. DAKOTA CREEK TRIBUTARY & LOG BRIDGE                        */}
      {/* ------------------------------------------------------------- */}

      {/* Dakota Timber Log Footbridge */}
      <group position={[-500, -0.05, 245]}>
        <CumberlandFallsLogBridge position={[0, 0, 0]} rotation={[0, 0, Math.PI / 2]} />
      </group>

      {/* Shallow Creek Waterbed Mesh */}
      <mesh
        position={[-500, -0.28, 245]}
        rotation={[-Math.PI / 2, 0, 0]}
        userData={{
          isGroundSection: true,
          surfaceType: SURFACE_TYPES.SHALLOW_WATER_EDGE,
          groundSectionId: 'dakota_creek_waterbed',
          getSurfaceAt: (x, z, y, weather) => GroundSurfaceSystem.getSurfaceAt(x, z, y, weather),
        }}
      >
        <planeGeometry args={[200, 12]} />
        <meshStandardMaterial color="#0f766e" roughness={0.15} metalness={0.8} transparent opacity={0.85} />
      </mesh>

      {/* ------------------------------------------------------------- */}
      {/* 6. HEARTLANDS PRAIRIE COUNTRYSIDE REGION                     */}
      {/* ------------------------------------------------------------- */}

      {/* 6.1 Downes Homestead & Crop Farm (X: -650, Z: 260) */}
      <WSResidentialCabin position={[-650.0, 0.22, 260.0]} rotation={[0, Math.PI / 6, 0]} />
      <WSStorageShed position={[-662.0, 0.22, 268.0]} rotation={[0, 0, 0]} />
      <WSHayStack position={[-655, 0.22, 252]} />
      <WSHayStack position={[-658, 0.22, 252]} />
      <WSCrate position={[-645, 0.22, 264]} />
      <WSWagon position={[-642, 0.22, 255]} rotation={[0, -0.4, 0]} />

      {/* 6.2 Heartlands Horse Breeding Corral & Lodge (X: -360, Z: 440) */}
      <WSSmallCommercial position={[-360.0, 0.22, 440.0]} rotation={[0, -Math.PI / 4, 0]} />
      <WSLivestockPen position={[-375.0, 0.22, 445.0]} rotation={[0, 0, 0]} />
      <WSFeedTrough position={[-372.0, 0.22, 442.0]} />
      <WSWaterTrough position={[-378.0, 0.22, 448.0]} />
      <WSSaddleRack position={[-364.0, 0.22, 436.0]} />
      <WSBucket position={[-363.0, 0.22, 437.0]} />
      <WSHorse position={[-370.0, 0.22, 445.0]} rotation={[0, 0.8, 0]} color="#b45309" />
      <WSHorse position={[-380.0, 0.22, 450.0]} rotation={[0, -1.2, 0]} color="#1e293b" />

      {/* 6.3 Timber Sawmill & Woodcutter Cabin (X: -350, Z: 180) */}
      <WSResidentialCabin position={[-350.0, 0.18, 180.0]} rotation={[0, -Math.PI / 3, 0]} />
      <WSStorageShed position={[-362.0, 0.18, 185.0]} rotation={[0, 0.5, 0]} />
      <WSFallenTree position={[-342, 0.18, 175]} />
      <WSFallenTree position={[-345, 0.18, 188]} />
      <WSFallenTree position={[-358, 0.18, 172]} />
      <WSWagon position={[-338, 0.18, 182]} rotation={[0, 0.2, 0]} />
      <WSCrate position={[-354, 0.18, 184]} />

      {/* 6.4 Travelers' Ridge Camp & Outlook (X: -620, Z: 490) */}
      <WSTent position={[-620.0, 0.40, 490.0]} rotation={[0, 0.4, 0]} />
      <WSTent position={[-626.0, 0.40, 495.0]} rotation={[0, -0.6, 0]} />
      <WSCampfire position={[-623.0, 0.40, 492.0]} />
      <WSCookingPot position={[-623.0, 0.40, 492.0]} />
      <WSHitchingPost position={[-617.0, 0.40, 488.0]} />
      <WSHorse position={[-616.0, 0.40, 489.0]} color="#451a03" />
      <WSCrate position={[-625.0, 0.40, 490.0]} />

      {/* 6.5 Scattered Pine Trees & Ridge Boulders */}
      {prairieTrees.map(([tx, ty, tz], idx) => (
        <PineTree key={`tree_${idx}`} position={[tx, ty, tz]} scale={[1.2, 1.4, 1.2]} />
      ))}
      {prairieRocks.map((rpos, idx) => (
        <WSRockShelf key={`rock_${idx}`} position={rpos} />
      ))}

      {/* 6.6 5-Tier Regional Road & Trail Hierarchy */}
      {/* Secondary Perimeter Loop */}
      <DirtTrailBlock position={[-580, 0.22, 325]} length={80} width={5.0} rotation={[0, Math.PI / 4, 0]} />
      <DirtTrailBlock position={[-620, 0.22, 280]} length={75} width={5.0} rotation={[0, -Math.PI / 6, 0]} />
      <DirtTrailBlock position={[-420, 0.22, 400]} length={90} width={5.0} rotation={[0, Math.PI / 3, 0]} />

      {/* Farm Access Roads */}
      <DirtTrailBlock position={[-620, 0.22, 380]} length={40} width={4.0} rotation={[0, 0.2, 0]} />
      <DirtTrailBlock position={[-640, 0.22, 260]} length={35} width={4.0} rotation={[0, 0.5, 0]} />

      {/* Horse Trails & Ridge Paths */}
      <DirtTrailBlock position={[-610, 0.35, 450]} length={60} width={3.0} rotation={[0, -0.4, 0]} />
      <DirtTrailBlock position={[-360, 0.20, 360]} length={70} width={3.0} rotation={[0, 0.1, 0]} />

      {/* Sawmill & Creek Footpaths */}
      <DirtTrailBlock position={[-380, 0.18, 200]} length={50} width={2.5} rotation={[0, 0.8, 0]} />

      {/* ------------------------------------------------------------- */}
      {/* 7. CALIBAN'S SEAT SANDSTONE MOUNTAIN LANDMARK & SUMMIT CAMP  */}
      {/* ------------------------------------------------------------- */}

      {/* 7.1 Tiered Sandstone Cliff Formations & Boulder Shelves (Height +14.5m) */}
      <WSCliffPiece position={[-620.0, 6.0, 200.0]} scale={[3.2, 2.5, 3.2]} />
      <WSCliffPiece position={[-630.0, 9.5, 195.0]} scale={[2.8, 2.2, 2.8]} />
      <WSCliffPiece position={[-610.0, 4.0, 205.0]} scale={[2.5, 2.0, 2.5]} />

      <WSRockShelf position={[-625.0, 13.5, 198.0]} scale={[1.8, 1.2, 1.8]} />
      <WSRockShelf position={[-615.0, 10.0, 202.0]} scale={[1.5, 1.0, 1.5]} />
      <WSRockShelf position={[-635.0, 11.0, 192.0]} scale={[1.6, 1.0, 1.6]} />

      {/* 7.2 Summit Overlook & Abandoned Mountain Camp (X: -630, Z: 195, Y: 14.5m) */}
      <WSTent position={[-630.0, 14.2, 195.0]} rotation={[0, 0.8, 0]} />
      <WSCampfire position={[-627.0, 14.2, 193.0]} />
      <WSCrate position={[-633.0, 14.2, 196.0]} />
      <WSBarrel position={[-632.0, 14.2, 194.0]} />
      <WSSaddleRack position={[-628.0, 14.2, 197.0]} rotation={[0, Math.PI / 2, 0]} />

      {/* 7.3 Climbable Switchback Mountain Trail (Valentine South -> Caliban Base -> Summit) */}
      <DirtTrailBlock position={[-570.0, 0.22, 260.0]} length={70} width={4.0} rotation={[0, Math.PI / 4, 0]} />
      <DirtTrailBlock position={[-600.0, 4.50, 220.0]} length={50} width={3.5} rotation={[0, -Math.PI / 5, 0]} />
      <DirtTrailBlock position={[-620.0, 10.0, 202.0]} length={40} width={3.0} rotation={[0, Math.PI / 6, 0]} />
      <DirtTrailBlock position={[-628.0, 13.8, 196.0]} length={25} width={2.5} rotation={[0, -Math.PI / 4, 0]} />

      {/* ------------------------------------------------------------- */}
      {/* 8. GLOBAL WORLD HIGHWAY NETWORK CONNECTORS                    */}
      {/* ------------------------------------------------------------- */}

      {/* Highway A Connector: Valentine -> Cumberland Falls -> City */}
      <DirtTrailBlock position={[-310, 0.18, 130]} length={180} width={6.0} rotation={[0, Math.PI / 4, 0]} />

      {/* Highway B Connector: Downes Farm -> Rhodes Corridor */}
      <DirtTrailBlock position={[-420, 0.22, 90]} length={190} width={6.0} rotation={[0, -Math.PI / 3, 0]} />

      {/* Highway C Connector: Horse Breeding Corral -> Nerima Suburbs */}
      <DirtTrailBlock position={[-160, 0.20, 130]} length={180} width={6.0} rotation={[0, -Math.PI / 4, 0]} />

      {/* Highway D Connector: Railway Station -> Saint Denis Expressway */}
      <DirtTrailBlock position={[-200, 0.20, 220]} length={160} width={6.0} rotation={[0, 0.2, 0]} />
    </group>
  );
}
