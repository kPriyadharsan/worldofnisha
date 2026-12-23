import React, { createContext, useContext, useEffect, useState } from 'react';
import GameRuntime, { RUNTIME_STATES } from './GameRuntime';
import PlayerSimulation from './player/PlayerSimulation';
import PlayerLegacyObserverSystem from './systems/PlayerLegacyObserverSystem';
import EntityAdapterSystem from './systems/EntityAdapterSystem';

const GameRuntimeContext = createContext(null);

export const useGameRuntime = () => {
  const context = useContext(GameRuntimeContext);
  if (!context) {
    throw new Error('useGameRuntime must be used within a GameRuntimeProvider');
  }
  return context;
};

export const GameRuntimeProvider = ({ children }) => {
  const [runtime, setRuntime] = useState(null);
  const [isReady, setIsReady] = useState(false);

  useEffect(() => {
    let activeRuntime = new GameRuntime();
    let isMounted = true;

    // Register initial systems
    activeRuntime.systemRegistry.register(new PlayerSimulation());
    activeRuntime.systemRegistry.register(new PlayerLegacyObserverSystem());
    activeRuntime.systemRegistry.register(new EntityAdapterSystem());

    const init = async () => {
      await activeRuntime.initialize();
      if (isMounted) {
        setRuntime(activeRuntime);
        setIsReady(true);
        activeRuntime.start();
      }
    };

    init();

    return () => {
      isMounted = false;
      activeRuntime.destroy();
    };
  }, []);

  if (!isReady) {
    return null; // Or a loading spinner
  }

  return (
    <GameRuntimeContext.Provider value={runtime}>
      {children}
    </GameRuntimeContext.Provider>
  );
};
