import React, { useRef, useState, useEffect } from 'react';
import { useFrame } from '@react-three/fiber';
import { Html } from '@react-three/drei';
import * as THREE from 'three';
import { InteractableRegistry } from '../../game/interaction/InteractableRegistry.js';
import { InteractionPrompt } from '../../game/interaction/InteractionPrompt.js';

/**
 * WSHorseMount.jsx
 * Interactive Mountable Western Horse Component.
 * Registers itself as an interactable entity in InteractableRegistry.
 * Renders a prompt bubble when targeted by the InteractionSystem.
 */
export default function WSHorseMount({
  id = 'horse_mount_1',
  position = [-475, 0.2, 312],
  rotation = [0, 0, 0],
  scale = [1, 1, 1],
  color = '#78350f',
  name = 'Western Mustang',
  playerRef,
  onMountToggle,
  isMounted = false
}) {
  const groupRef = useRef();
  const neckRef = useRef();
  const [isActivePrompt, setIsActivePrompt] = useState(false);

  // Idle animation neck motion
  useFrame(({ clock }) => {
    const t = clock.getElapsedTime() + (position[0] * 2.3 + position[2] * 4.1);
    if (neckRef.current && !isMounted) {
      neckRef.current.rotation.x = Math.sin(t * 1.2) * 0.08;
    }
  });

  // Register interactable targets and listen to targeted prompts
  useEffect(() => {
    InteractableRegistry.register({
      id,
      type: 'horse',
      position,
      interactionRadius: 3.0,
      priority: 5,
      condition: (playerState) => !playerState.isMounted,
      action: (runtime) => {
        if (onMountToggle) {
          onMountToggle(id, position, rotation);
        }
      },
      name,
    });

    const unsubscribe = InteractionPrompt.subscribe((active) => {
      setIsActivePrompt(active?.id === id);
    });

    return () => {
      InteractableRegistry.unregister(id);
      unsubscribe();
    };
  }, [id, position, rotation, onMountToggle, name]);

  if (isMounted) return null;

  return (
    <group ref={groupRef} position={position} rotation={rotation} scale={scale}>
      {/* Torso */}
      <mesh position={[0, 0.85, 0]} castShadow receiveShadow>
        <boxGeometry args={[0.7, 0.75, 1.5]} />
        <meshStandardMaterial color={color} roughness={0.85} flatShading />
      </mesh>
      {/* Legs */}
      {[[-0.3, -0.55], [0.3, -0.55], [-0.3, 0.55], [0.3, 0.55]].map(([lx, lz], i) => (
        <mesh key={i} position={[lx, 0.4, lz]} castShadow>
          <cylinderGeometry args={[0.06, 0.05, 0.8, 6]} />
          <meshStandardMaterial color="#1e293b" roughness={0.9} />
        </mesh>
      ))}
      {/* Neck & Head */}
      <group ref={neckRef} position={[0, 1.1, 0.7]}>
        <mesh position={[0, 0.3, 0.2]} rotation={[-0.4, 0, 0]} castShadow>
          <boxGeometry args={[0.35, 0.7, 0.4]} />
          <meshStandardMaterial color={color} roughness={0.85} />
        </mesh>
        <mesh position={[0, 0.55, 0.45]} rotation={[0.4, 0, 0]} castShadow>
          <boxGeometry args={[0.3, 0.3, 0.5]} />
          <meshStandardMaterial color={color} roughness={0.85} />
        </mesh>
        <mesh position={[0, 0.45, 0.05]} castShadow>
          <boxGeometry args={[0.08, 0.65, 0.25]} />
          <meshStandardMaterial color="#1e293b" roughness={0.9} />
        </mesh>
      </group>
      {/* Tail */}
      <mesh position={[0, 0.9, -0.8]} rotation={[-0.4, 0, 0]} castShadow>
        <cylinderGeometry args={[0.03, 0.06, 0.75, 4]} />
        <meshStandardMaterial color="#1e293b" roughness={0.9} />
      </mesh>
      {/* Leather Saddle */}
      <mesh position={[0, 1.25, 0]} castShadow>
        <boxGeometry args={[0.72, 0.12, 0.55]} />
        <meshStandardMaterial color="#451a03" roughness={0.7} />
      </mesh>

      {/* FLOATING PROXIMITY HTML PROMPT */}
      {isActivePrompt && (
        <Html position={[0, 2.2, 0]} center distanceFactor={15}>
          <div className="bg-[#451a03]/95 border-2 border-amber-500 text-amber-100 px-3 py-1.5 rounded-xl shadow-[0_4px_16px_rgba(0,0,0,0.8)] backdrop-blur-md flex flex-col items-center pointer-events-auto whitespace-nowrap animate-bounce">
            <div className="flex items-center gap-1.5 text-xs font-serif font-bold text-amber-200">
              <span className="bg-amber-600 text-amber-950 font-mono px-2 py-0.5 rounded text-[11px] font-extrabold border border-amber-300">
                E
              </span>
              <span>MOUNT {name.toUpperCase()}</span>
            </div>
          </div>
        </Html>
      )}
    </group>
  );
}
