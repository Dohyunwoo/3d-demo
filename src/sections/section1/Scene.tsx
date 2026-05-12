'use client';

import { useMemo, useRef } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { OrbitControls } from '@react-three/drei';
import * as THREE from 'three';
import { useSection1Store } from './useSection1Store';

function Mesh({ children, position }: { children: React.ReactNode; position: [number, number, number] }) {
  const ref = useRef<THREE.Mesh>(null);
  useFrame((_, dt) => {
    if (!ref.current) return;
    ref.current.rotation.y += dt * 0.25;
    ref.current.rotation.x += dt * 0.12;
  });
  return (
    <mesh ref={ref} position={position} castShadow receiveShadow>
      {children}
    </mesh>
  );
}

function ActiveMaterial() {
  const material = useSection1Store((s) => s.material);
  const color = '#cfd5ff';

  if (material === 'basic') {
    return <meshBasicMaterial color={color} />;
  }
  if (material === 'physical') {
    return (
      <meshPhysicalMaterial
        color={color}
        metalness={0.6}
        roughness={0.25}
        clearcoat={0.8}
        clearcoatRoughness={0.15}
      />
    );
  }
  return <meshStandardMaterial color={color} metalness={0.35} roughness={0.45} />;
}

function Lights() {
  const {
    ambientOn,
    ambientIntensity,
    directionalOn,
    directionalIntensity,
    directionalAngle,
    pointOn,
    pointIntensity,
    pointX,
    pointY,
  } = useSection1Store();

  const dirPos = useMemo<[number, number, number]>(() => {
    const r = 5;
    return [Math.cos(directionalAngle) * r, 4, Math.sin(directionalAngle) * r];
  }, [directionalAngle]);

  return (
    <>
      {ambientOn && <ambientLight intensity={ambientIntensity} />}
      {directionalOn && (
        <directionalLight
          position={dirPos}
          intensity={directionalIntensity}
          color="#ffffff"
          castShadow
        />
      )}
      {pointOn && (
        <pointLight
          position={[pointX, pointY, 2.4]}
          intensity={pointIntensity * 6}
          distance={12}
          color="#ffd9a0"
        />
      )}
    </>
  );
}

function GroundGrid() {
  return (
    <gridHelper
      args={[16, 32, '#2a3142', '#1c2130']}
      position={[0, -1.4, 0]}
    />
  );
}

export function Section1Scene() {
  return (
    <Canvas
      shadows
      camera={{ position: [3.5, 2.4, 4.8], fov: 45 }}
      dpr={[1, typeof window !== 'undefined' && window.innerWidth < 768 ? 1.5 : 2]}
      gl={{ antialias: true, powerPreference: 'high-performance' }}
    >
      <color attach="background" args={['#0d1018']} />
      <Lights />

      <Mesh position={[-2.2, 0, 0]}>
        <boxGeometry args={[1.2, 1.2, 1.2]} />
        <ActiveMaterial />
      </Mesh>
      <Mesh position={[0, 0, 0]}>
        <sphereGeometry args={[0.85, 48, 48]} />
        <ActiveMaterial />
      </Mesh>
      <Mesh position={[2.2, 0, 0]}>
        <torusGeometry args={[0.7, 0.27, 32, 96]} />
        <ActiveMaterial />
      </Mesh>

      <GroundGrid />

      <OrbitControls
        enableDamping
        dampingFactor={0.08}
        minDistance={3}
        maxDistance={12}
        target={[0, 0, 0]}
      />
    </Canvas>
  );
}
