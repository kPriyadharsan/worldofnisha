import React, { useState, useEffect } from 'react';
import { useGameRuntime } from '../../game/GameRuntimeAdapter';
import { GameEvents } from '../../game/events/GameEvents';

/**
 * LocationNotifier.jsx
 * Displays a cinematic RDR2-style location discovery popup when entering new regions.
 * Subscribes to region:entered events from the game runtime.
 */
export default function LocationNotifier() {
  const runtime = useGameRuntime();
  const [currentRegion, setCurrentRegion] = useState(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    if (!runtime) return;

    let fadeTimeout = null;

    const handleRegionEntered = (region) => {
      // Show the notification for the new region
      setCurrentRegion(region.name.toUpperCase());
      setVisible(true);

      // Clear any existing fade timeout
      if (fadeTimeout) clearTimeout(fadeTimeout);

      // Hide it after 4 seconds
      fadeTimeout = setTimeout(() => {
        setVisible(false);
      }, 4000);
    };

    const unsubscribe = runtime.eventBus.on(GameEvents.REGION_ENTERED, handleRegionEntered);

    return () => {
      unsubscribe();
      if (fadeTimeout) clearTimeout(fadeTimeout);
    };
  }, [runtime]);

  if (!currentRegion) return null;

  return (
    <div className="pointer-events-none fixed top-16 left-0 right-0 flex justify-center z-50">
      <div 
        className={`transition-all duration-1000 ease-in-out transform ${
          visible 
            ? 'opacity-100 translate-y-0 scale-100' 
            : 'opacity-0 -translate-y-4 scale-95'
        }`}
      >
        <div className="flex flex-col items-center">
          {/* Subtle top line */}
          <div className="w-16 h-px bg-slate-300/40 mb-2"></div>
          
          <h1 
            className="text-white text-3xl md:text-5xl tracking-[0.2em] md:tracking-[0.3em] font-serif font-medium uppercase drop-shadow-[0_4px_8px_rgba(0,0,0,0.8)]"
            style={{ textShadow: '2px 2px 4px rgba(0,0,0,0.9), -1px -1px 2px rgba(0,0,0,0.5)' }}
          >
            {currentRegion}
          </h1>
          
          {/* Subtle bottom line */}
          <div className="w-24 h-px bg-slate-300/40 mt-2"></div>
        </div>
      </div>
    </div>
  );
}
