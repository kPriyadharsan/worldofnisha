import React from 'react';
import { Sky } from '@react-three/drei';
import RDR2WaterSystem from './RDR2WaterSystem';
import WorldStreamingContainer from '../streaming/WorldStreamingContainer';

export default function Environment({ playerRef, onMountToggle, mountedHorseId }) {
  return (
    <>
      {/* Background / Sky */}
      <color attach="background" args={['#030712']} /> {/* Deep dark slate background */}
      
      {/* RDR2-Inspired Animated Water System */}
      <RDR2WaterSystem />
      
      <Sky 
        distance={450000} 
        sunPosition={[5, 10, 8]} // Sun position for light & shadows covering the whole map
        inclination={0.55} 
        azimuth={0.25} 
        mieCoefficient={0.005}
        mieDirectionalG={0.8}
        rayleigh={3.5}
        turbidity={8.5}
      />

      {/* High-Quality AAA Lighting System */}
      <ambientLight intensity={0.35} />
      
      <directionalLight
        position={[80, 120, 60]}
        intensity={1.85}
        color="#fff3e0"
        castShadow
        shadow-mapSize-width={4096}
        shadow-mapSize-height={4096}
        shadow-bias={-0.00015}
        shadow-camera-far={800}
        shadow-camera-left={-400}
        shadow-camera-right={400}
        shadow-camera-top={400}
        shadow-camera-bottom={-400}
      />

      {/* Dynamic Hemisphere Fill Light for Vibrant Shadow Contrast */}
      <hemisphereLight 
        args={['#38bdf8', '#0f172a', 0.55]} 
        position={[0, 100, 0]} 
      />

      {/* Professional World Partition Large-World Streaming Architecture (Requirement 1-15) */}
      <WorldStreamingContainer
        playerRef={playerRef}
        onMountToggle={onMountToggle}
        mountedHorseId={mountedHorseId}
      />
    </>
  );
}
