import React from 'react';
import {
  GlobalBamboo as TsuBamboo,
  GlobalPineTree as TsuPineTree,
  GlobalFlowerField as TsuFlowerField,
  GlobalJapaneseMaple as TsuJapaneseMaple,
  GlobalBambooFence as TsuBambooFence,
  GlobalMarketStall as TsuMarketStall,
  GlobalRiceSack as TsuRiceSack,
  GlobalWoodenBench as TsuWoodenBench,
  GlobalFishingBoat as TsuFishingBoat,
  GlobalLakePier as TsuLakePier,
  GlobalWoodBridge as TsuWoodBridge,
} from './GlobalMasterAssets';

export function TsuRicePaddy({ position, width = 10, depth = 10 }) {
  return (
    <group position={position}>
      <mesh position={[0, 0.05, 0]} receiveShadow><boxGeometry args={[width, 0.1, depth]} /><meshStandardMaterial color="#713f12" roughness={0.4} metalness={0.1} /></mesh>
      <mesh position={[0, 0.15, depth / 2]} receiveShadow><boxGeometry args={[width, 0.3, 0.4]} /><meshStandardMaterial color="#422006" /></mesh>
      <mesh position={[0, 0.15, -depth / 2]} receiveShadow><boxGeometry args={[width, 0.3, 0.4]} /><meshStandardMaterial color="#422006" /></mesh>
      <mesh position={[width / 2, 0.15, 0]} receiveShadow><boxGeometry args={[0.4, 0.3, depth]} /><meshStandardMaterial color="#422006" /></mesh>
      <mesh position={[-width / 2, 0.15, 0]} receiveShadow><boxGeometry args={[0.4, 0.3, depth]} /><meshStandardMaterial color="#422006" /></mesh>
      {Array.from({ length: Math.floor((width * depth) / 2) }).map((_, i) => {
        const x = (Math.random() - 0.5) * (width - 1);
        const z = (Math.random() - 0.5) * (depth - 1);
        return (
          <mesh key={i} position={[x, 0.3, z]}>
            <boxGeometry args={[0.1, 0.4, 0.1]} />
            <meshStandardMaterial color="#84cc16" roughness={0.8} />
          </mesh>
        );
      })}
    </group>
  );
}

export {
  TsuBamboo,
  TsuPineTree,
  TsuFlowerField,
  TsuJapaneseMaple,
  TsuBambooFence,
  TsuMarketStall,
  TsuRiceSack,
  TsuWoodenBench,
  TsuFishingBoat,
  TsuLakePier,
  TsuWoodBridge,
};
