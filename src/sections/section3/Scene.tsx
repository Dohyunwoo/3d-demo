'use client';

import { useMemo, useRef } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { OrbitControls } from '@react-three/drei';
import * as THREE from 'three';
import { useSection3Store } from './useSection3Store';
import { getPresetSpec } from './shaders';

function ShaderKnot() {
  const matRef = useRef<THREE.ShaderMaterial>(null);
  const meshRef = useRef<THREE.Mesh>(null);
  const { preset, leatherGrain, metallicShine, fabricDensity, autoRotate } = useSection3Store();

  const spec = useMemo(() => getPresetSpec(preset), [preset]);

  useFrame((_, dt) => {
    if (autoRotate && meshRef.current) {
      meshRef.current.rotation.y += dt * 0.25;
    }
    if (!matRef.current) return;
    const u = matRef.current.uniforms;
    if (u.uGrain) u.uGrain.value = leatherGrain;
    if (u.uShineIntensity) u.uShineIntensity.value = metallicShine;
    if (u.uWeaveDensity) u.uWeaveDensity.value = fabricDensity;
  });

  return (
    <mesh ref={meshRef}>
      <torusKnotGeometry args={[0.95, 0.32, 220, 32]} />
      <shaderMaterial
        ref={matRef}
        key={spec.id}
        vertexShader={spec.vertex}
        fragmentShader={spec.fragment}
        uniforms={spec.uniforms}
      />
    </mesh>
  );
}

export function Section3Scene() {
  return (
    <Canvas
      camera={{ position: [2.6, 1.4, 2.8], fov: 45 }}
      dpr={[1, typeof window !== 'undefined' && window.innerWidth < 768 ? 1.5 : 2]}
      gl={{ antialias: true, powerPreference: 'high-performance' }}
    >
      <color attach="background" args={['#0d1018']} />
      <ShaderKnot />
      <OrbitControls enableDamping dampingFactor={0.08} minDistance={2} maxDistance={8} />
    </Canvas>
  );
}
