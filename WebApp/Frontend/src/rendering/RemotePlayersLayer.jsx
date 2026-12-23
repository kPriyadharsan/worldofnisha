import React, { useState, useEffect } from 'react';
import PlayerAvatarView from './player/PlayerAvatarView';
import { useGameRuntime } from '../game/GameRuntimeAdapter';
import { GameEvents } from '../game/events/GameEvents';

export default function RemotePlayersLayer({ isEditMode }) {
  const runtime = useGameRuntime();
  const [remotePlayerIds, setRemotePlayerIds] = useState([]);

  useEffect(() => {
    if (!runtime) return;

    // Load initial remote players
    const players = runtime.entityRegistry.queryByType('remote_player');
    setRemotePlayerIds(players.map(p => p.id));

    // Listen for new remote players
    const handleEntityCreated = (entity) => {
      if (entity.type === 'remote_player') {
        setRemotePlayerIds(prev => {
          if (!prev.includes(entity.id)) return [...prev, entity.id];
          return prev;
        });
      }
    };

    // Listen for disconnected players
    const handleEntityRemoved = (entityId) => {
      setRemotePlayerIds(prev => prev.filter(id => id !== entityId));
    };

    runtime.eventBus.on(GameEvents.ENTITY_CREATED, handleEntityCreated);
    runtime.eventBus.on(GameEvents.ENTITY_REMOVED, handleEntityRemoved);

    return () => {
      runtime.eventBus.off(GameEvents.ENTITY_CREATED, handleEntityCreated);
      runtime.eventBus.off(GameEvents.ENTITY_REMOVED, handleEntityRemoved);
    };
  }, [runtime]);

  return (
    <>
      {remotePlayerIds.map(id => (
        <PlayerAvatarView
          key={id}
          id={id}
          isLocal={false}
          isEditMode={isEditMode}
        />
      ))}
    </>
  );
}
