import React from 'react';
import { MultiplayerProvider } from './components/multiplayer/MultiplayerContext';
import { GameRuntimeProvider } from './game/GameRuntimeAdapter';
import GameCanvas from './components/game/GameCanvas';
import RDR2RadarHUD from './components/hud/RDR2RadarHUD';

function App() {
  return (
    <GameRuntimeProvider>
      <MultiplayerProvider>
        <div className="relative w-full h-full overflow-hidden">
          {/* The 3D Three.js/R3F Space */}
          <GameCanvas />

          {/* Legacy Beautiful Radar HUD */}
          <RDR2RadarHUD />
        </div>
      </MultiplayerProvider>
    </GameRuntimeProvider>
  );
}

export default App;
