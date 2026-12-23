import React, { useEffect, useState } from 'react';
import { useGameRuntime } from '../../game/GameRuntimeAdapter';

// Renders the radar UI entirely detached from Three.js and the React-Three-Fiber tree
const RadarView = () => {
  const runtime = useGameRuntime();
  const [radarState, setRadarState] = useState({
    blips: [],
    rotation: 0,
    activeRegion: 'Wilderness'
  });

  useEffect(() => {
    if (!runtime) return;

    // We can poll the data here safely because GameState is flat
    let frameId;
    const pollRadar = () => {
      const data = runtime.gameState.get('radarData');
      if (data) {
        setRadarState({
          blips: data.blips || [],
          rotation: data.rotation || 0,
          activeRegion: data.activeRegion || 'Wilderness'
        });
      }
      frameId = requestAnimationFrame(pollRadar);
    };
    
    pollRadar();

    return () => cancelAnimationFrame(frameId);
  }, [runtime]);

  // Radars usually have a fixed UI scale (e.g., 200m radius = 100px)
  const UI_RADIUS = 75; // pixels
  const WORLD_RADIUS = 200; // meters (matches RadarSystem)
  const SCALE = UI_RADIUS / WORLD_RADIUS;

  const getBlipColor = (type) => {
    switch(type) {
      case 'player': return '#3b82f6'; // Blue
      case 'npc': return '#ef4444';    // Red
      case 'saloon': return '#f59e0b'; // Amber
      case 'store': return '#10b981';  // Emerald
      case 'law': return '#8b5cf6';    // Violet
      case 'train': return '#64748b';  // Slate
      case 'hotel': return '#f43f5e';  // Rose
      default: return '#9ca3af';       // Gray
    }
  };

  return (
    <div className="absolute top-4 left-4 z-50 pointer-events-none select-none">
      <div 
        className="relative rounded-full border-2 border-slate-700/80 bg-slate-900/40 backdrop-blur-md shadow-lg overflow-hidden flex items-center justify-center"
        style={{ width: UI_RADIUS * 2, height: UI_RADIUS * 2 }}
      >
        {/* Rotate the inner container opposite to the player's rotation to keep North Up or Player Up */}
        <div 
          className="absolute w-full h-full rounded-full transition-transform duration-75"
          style={{ transform: `rotate(${-radarState.rotation}rad)` }}
        >
          {/* Compass markings */}
          <div className="absolute top-1 left-1/2 -translate-x-1/2 text-[10px] font-bold text-slate-400">N</div>
          <div className="absolute bottom-1 left-1/2 -translate-x-1/2 text-[10px] font-bold text-slate-400">S</div>
          <div className="absolute left-1 top-1/2 -translate-y-1/2 text-[10px] font-bold text-slate-400">W</div>
          <div className="absolute right-1 top-1/2 -translate-y-1/2 text-[10px] font-bold text-slate-400">E</div>

          {/* Render Blips */}
          {radarState.blips.map(blip => {
            // Map world Delta X/Z to UI X/Y
            // Because camera forward is usually -Z, we flip it
            const uiX = UI_RADIUS + (blip.dx * SCALE);
            const uiY = UI_RADIUS + (blip.dz * SCALE);

            return (
              <div 
                key={blip.id}
                className="absolute w-2 h-2 rounded-full transform -translate-x-1/2 -translate-y-1/2"
                style={{ 
                  left: uiX, 
                  top: uiY,
                  backgroundColor: getBlipColor(blip.type),
                  boxShadow: `0 0 4px ${getBlipColor(blip.type)}`
                }}
                title={blip.name}
              />
            );
          })}
        </div>

        {/* Local Player Center Cursor (Always pointing up/forward) */}
        <div className="absolute w-0 h-0 border-l-[5px] border-r-[5px] border-b-[8px] border-l-transparent border-r-transparent border-b-white z-10 drop-shadow-md" />
        
      </div>
      
      {/* Region Text Badge */}
      <div className="mt-2 text-center">
        <span className="bg-slate-900/80 text-amber-500/90 border border-slate-700/50 rounded-full px-3 py-1 text-xs font-bold uppercase tracking-widest backdrop-blur-sm drop-shadow-md">
          {radarState.activeRegion}
        </span>
      </div>
    </div>
  );
};

export default RadarView;
