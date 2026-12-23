import React, { useRef, useEffect } from 'react';
import { useFrame } from '@react-three/fiber';
import { useGLTF } from '@react-three/drei';
import * as THREE from 'three';
import { useGameRuntime } from '../../game/GameRuntimeAdapter';
import { GameCommands } from '../../game/events/GameCommands';
import { GameEvents } from '../../game/events/GameEvents';

export default function PlayerAvatarView({ id, initialPosition = [0, 0.5, 0], color = '#a78bfa', isLocal = false, isEditMode = false, playerRef, placedObjects, isMounted = false }) {
  const groupRef = useRef();
  const meshRef = useRef();
  const runtime = useGameRuntime();
  const keys = useRef({});

  // Assign playerRef so GameCanvas/camera can track player position
  useEffect(() => {
    if (isLocal && playerRef && groupRef.current) {
      playerRef.current = groupRef.current;
    }
  }, [isLocal, playerRef]);

  // Push placed objects into the engine occasionally (for edit mode live updates)
  useEffect(() => {
    if (isLocal && placedObjects) {
      runtime.eventBus.emit(GameEvents.EDITOR_PLACED_OBJECTS_SYNCED, placedObjects);
    }
  }, [placedObjects, isLocal, runtime]);

  useEffect(() => {
    if (!isLocal || isEditMode) return;

    const handleKeyDown = (e) => { keys.current[e.key] = true; };
    const handleKeyUp = (e) => { keys.current[e.key] = false; };

    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);

    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
    };
  }, [isLocal, isEditMode]);

  useFrame((state) => {
    if (isLocal && groupRef.current && meshRef.current) {
      if (!isEditMode) {
        const k = keys.current;
        
        const camForward = new THREE.Vector3();
        state.camera.getWorldDirection(camForward);
        camForward.y = 0;
        camForward.normalize();

        const camRight = new THREE.Vector3();
        camRight.crossVectors(camForward, new THREE.Vector3(0, 1, 0)).normalize();

        // Execute explicitly typed command for movement intent
        runtime.commandBus.execute(GameCommands.MOVE_PLAYER, {
          forward: !!(k.w || k.ArrowUp),
          backward: !!(k.s || k.ArrowDown),
          left: !!(k.a || k.ArrowLeft),
          right: !!(k.d || k.ArrowRight),
          sprint: !!(k.Shift || k.shift),
          cameraForward: { x: camForward.x, z: camForward.z },
          cameraRight: { x: camRight.x, z: camRight.z }
        });
      }

      // Poll current resolved state for Rendering (Interpolation can be added here)
      const pos = runtime.gameState.get('player.position');
      const rot = runtime.gameState.get('player.rotationY');
      
      if (pos) {
        groupRef.current.position.set(pos.x, pos.y, pos.z);
      }
      if (rot !== undefined) {
        meshRef.current.rotation.y = rot;
      }
    } else if (!isLocal && groupRef.current) {
      // Remote player interpolation via EntityRegistry
      const entity = runtime.entityRegistry.get(id);
      if (entity && entity.position) {
        groupRef.current.position.lerp(new THREE.Vector3(entity.position.x, entity.position.y, entity.position.z), 0.25);
        if (entity.components?.renderColor) {
           meshRef.current.children[0].material.color.set(entity.components.renderColor);
        }
      }
    }
  });

  return (
    <group ref={groupRef} position={initialPosition}>
      <group ref={meshRef}>
        <mesh castShadow receiveShadow position={[0, isMounted ? 1.0 : 0.45, 0]}>
          <capsuleGeometry args={[0.3, isMounted ? 0.6 : 0.9, 4, 8]} />
          <meshStandardMaterial color={color} roughness={0.7} metalness={0.1} />
        </mesh>
        
        {/* Simple Eyes / Direction Indicator */}
        <mesh position={[0, isMounted ? 1.4 : 0.8, 0.25]}>
          <boxGeometry args={[0.4, 0.1, 0.2]} />
          <meshStandardMaterial color="#ffffff" />
        </mesh>

        {isMounted && (
          <mesh castShadow receiveShadow position={[0, 0.6, 0]}>
            <boxGeometry args={[0.8, 0.8, 1.8]} />
            <meshStandardMaterial color="#8b4513" />
          </mesh>
        )}
      </group>
    </group>
  );
}
