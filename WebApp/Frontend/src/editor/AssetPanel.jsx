import React from 'react';

export const AVAILABLE_ASSETS = [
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

export default function AssetPanel({ selectedAsset, onSelectAsset }) {
  return (
    <aside className="w-64 bg-slate-900 border-r border-slate-800 flex flex-col h-full text-slate-200">
      <div className="p-4 border-b border-slate-800 flex items-center justify-between">
        <h2 className="text-xs font-bold uppercase tracking-wider text-slate-400">Asset Panel</h2>
        <span className="text-[10px] px-1.5 py-0.5 rounded bg-slate-800 text-slate-400 font-mono">
          {AVAILABLE_ASSETS.length} Assets
        </span>
      </div>

      <div className="flex-1 overflow-y-auto p-3 flex flex-col gap-2 scrollbar-thin scrollbar-thumb-slate-800">
        {AVAILABLE_ASSETS.map((asset) => {
          const isSelected = selectedAsset?.id === asset.id;
          return (
            <button
              key={asset.id}
              onClick={() => onSelectAsset(asset)}
              className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl border text-left text-sm font-semibold transition-all duration-200 cursor-pointer ${
                isSelected
                  ? 'bg-violet-600/20 border-violet-500 text-violet-100 shadow-[0_0_12px_rgba(139,92,246,0.15)]'
                  : 'bg-slate-950/40 border-slate-850 hover:bg-slate-800/40 hover:border-slate-700 text-slate-300'
              }`}
            >
              <span className="text-2xl select-none">{asset.icon}</span>
              <div className="flex flex-col">
                <span className="font-bold">{asset.name}</span>
                <span className="text-[10px] text-slate-500 uppercase tracking-wide">
                  Type: {asset.id}
                </span>
              </div>
            </button>
          );
        })}
      </div>

      <div className="p-4 border-t border-slate-800 bg-slate-950/20 flex flex-col gap-2">
        <div className="text-[10px] text-slate-500 font-bold uppercase tracking-wider">Placement Helper</div>
        <p className="text-[11px] text-slate-400 leading-relaxed">
          Select an asset from the list above, then hover over the 3D scene grid to view coordinates. Click on the grid to place the object!
        </p>
      </div>
    </aside>
  );
}
