import React, { useRef, useMemo } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

/**
 * Ultra-Graphics GPU Water Shader Material
 * Renders 60FPS multi-octave animated waves, crest foam, caustic shimmer, and depth gradients.
 */
function createWaterMaterial(deepColor = "#032b43", shallowColor = "#00b4d8", opacity = 0.85, flowSpeed = 1.0) {
  return new THREE.ShaderMaterial({
    uniforms: {
      uTime: { value: 0 },
      uFlowSpeed: { value: flowSpeed },
      uColorDeep: { value: new THREE.Color(deepColor) },
      uColorShallow: { value: new THREE.Color(shallowColor) },
      uFoamColor: { value: new THREE.Color('#f0f9ff') },
      uOpacity: { value: opacity }
    },
    vertexShader: `
      uniform float uTime;
      uniform float uFlowSpeed;
      varying vec2 vUv;
      varying vec3 vNormal;
      varying float vWaveHeight;

      void main() {
        vUv = uv;
        vec3 pos = position;
        
        float t = uTime * uFlowSpeed;
        float w1 = sin(pos.x * 0.14 + t * 2.2 + pos.y * 0.12) * 0.25;
        float w2 = cos(pos.x * 0.28 - t * 1.8 + pos.y * 0.22) * 0.14;
        float w3 = sin((pos.x + pos.y) * 0.45 + t * 3.8) * 0.08;
        
        float wave = w1 + w2 + w3;
        pos.z += wave;
        vWaveHeight = wave;

        vNormal = normalize(normalMatrix * normal);
        vec4 worldPosition = modelMatrix * vec4(pos, 1.0);
        gl_Position = projectionMatrix * viewMatrix * worldPosition;
      }
    `,
    fragmentShader: `
      uniform vec3 uColorDeep;
      uniform vec3 uColorShallow;
      uniform vec3 uFoamColor;
      uniform float uOpacity;
      uniform float uTime;
      varying vec2 vUv;
      varying vec3 vNormal;
      varying float vWaveHeight;

      void main() {
        // Depth color gradient based on wave height
        float mixFactor = clamp((vWaveHeight + 0.3) / 0.65, 0.0, 1.0);
        vec3 baseColor = mix(uColorDeep, uColorShallow, mixFactor);
        
        // Realistic white water crest foam on peaks
        float foam = smoothstep(0.16, 0.35, vWaveHeight);
        vec3 colorWithFoam = mix(baseColor, uFoamColor, foam * 0.65);

        // Animated caustic light shimmer
        float caustic1 = sin(vUv.x * 45.0 + uTime * 3.2) * cos(vUv.y * 45.0 + uTime * 2.8);
        float caustic2 = cos(vUv.x * 25.0 - uTime * 2.0) * sin(vUv.y * 25.0 + uTime * 3.5);
        float caustic = max(0.0, caustic1 * caustic2);

        vec3 finalColor = colorWithFoam + vec3(caustic * 0.18);

        // Specular highlight glint
        vec3 lightDir = normalize(vec3(0.5, 0.8, 0.6));
        float spec = pow(max(0.0, dot(vNormal, lightDir)), 32.0);
        finalColor += vec3(spec * 0.3);

        gl_FragColor = vec4(finalColor, uOpacity);
      }
    `,
    transparent: true,
    depthWrite: false,
    side: THREE.DoubleSide
  });
}

/**
 * Animated River Component with Custom Organic Riverbanks & GPU Water Shader
 */
export function AnimatedRiver({ 
  position = [0, 0, 0], 
  rotation = [-Math.PI / 2, 0, 0], 
  args = [120, 30, 80, 20], 
  flowSpeed = 1.0,
  colorDeep = "#032b43", 
  colorShallow = "#00b4d8",
  opacity = 0.88
}) {
  const meshRef = useRef();

  const material = useMemo(() => {
    return createWaterMaterial(colorDeep, colorShallow, opacity, flowSpeed);
  }, [colorDeep, colorShallow, opacity, flowSpeed]);

  const geometry = useMemo(() => {
    const geo = new THREE.PlaneGeometry(...args);
    const pos = geo.attributes.position;
    const vertex = new THREE.Vector3();

    // Soft organic riverbank tapering
    for (let i = 0; i < pos.count; i++) {
      vertex.fromBufferAttribute(pos, i);
      const edgeDist = Math.abs(vertex.y) / (args[1] / 2);
      const noise = Math.sin(vertex.x * 0.18) * Math.cos(vertex.x * 0.09) * 2.2;
      
      if (edgeDist > 0.55) {
        const falloff = (edgeDist - 0.55) / 0.45;
        vertex.y += (vertex.y > 0 ? -1 : 1) * falloff * 2.2 + noise * 0.5;
      }
      pos.setXYZ(i, vertex.x, vertex.y, vertex.z);
    }
    geo.computeVertexNormals();
    return geo;
  }, [args]);

  useFrame((state) => {
    if (material) {
      material.uniforms.uTime.value = state.clock.getElapsedTime();
    }
  });

  return (
    <mesh 
      ref={meshRef} 
      position={position} 
      rotation={rotation} 
      geometry={geometry} 
      material={material} 
      receiveShadow
    />
  );
}

/**
 * Animated Ocean Component with Rolling Swells & GPU Shader
 */
export function AnimatedOcean({ 
  position = [0, -0.22, 0], 
  radius = 1500, 
  colorDeep = "#023e8a",
  colorShallow = "#0077b6"
}) {
  const meshRef = useRef();

  const material = useMemo(() => {
    return createWaterMaterial(colorDeep, colorShallow, 0.82, 0.6);
  }, [colorDeep, colorShallow]);

  const geometry = useMemo(() => {
    const geo = new THREE.CircleGeometry(radius, 64);
    geo.rotateX(-Math.PI / 2);
    return geo;
  }, [radius]);

  useFrame((state) => {
    if (material) {
      material.uniforms.uTime.value = state.clock.getElapsedTime();
    }
  });

  return (
    <mesh ref={meshRef} position={position} geometry={geometry} material={material} receiveShadow />
  );
}

/**
 * Master AAA Ultra Water System Component
 */
export default function RDR2WaterSystem() {
  return (
    <group>
      {/* 1. Vast Animated Ocean & Bay Disk */}
      <AnimatedOcean position={[0, -0.22, 0]} radius={1500} colorDeep="#03045e" colorShallow="#0077b6" />

      {/* 2. Upper Dakota River (Cumberland Falls Valley) */}
      <AnimatedRiver 
        position={[-78.0, 0.18, 18.0]} 
        rotation={[-Math.PI / 2, 0, 0.05]} 
        args={[90, 20, 90, 25]} 
        flowSpeed={1.4}
        colorDeep="#023e8a"
        colorShallow="#00b4d8"
        opacity={0.9}
      />

      {/* 3. Lower River Pool & Expressway Bridge Bay */}
      <AnimatedRiver 
        position={[-145.0, -0.38, 16.0]} 
        rotation={[-Math.PI / 2, 0, -0.08]} 
        args={[80, 26, 80, 25]} 
        flowSpeed={1.0}
        colorDeep="#03045e"
        colorShallow="#0284c7"
        opacity={0.92}
      />

      {/* 4. Japanese Suburb Canal Water Stream */}
      <AnimatedRiver 
        position={[105.0, 0.1, 70.0]} 
        rotation={[-Math.PI / 2, 0, Math.PI / 2]} 
        args={[65, 4.5, 40, 10]} 
        flowSpeed={0.7}
        colorDeep="#0e7490"
        colorShallow="#22d3ee"
        opacity={0.92}
      />
    </group>
  );
}
