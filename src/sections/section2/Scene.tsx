'use client';

import { useEffect, useMemo } from 'react';
import { Canvas, useThree } from '@react-three/fiber';
import { OrbitControls, Bounds } from '@react-three/drei';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';

interface Props {
  originalScene: THREE.Group | null;
  simplifiedScene: THREE.Group | null;
  showSimplified: boolean;
}

function StudioEnv() {
  const { gl, scene } = useThree();
  useEffect(() => {
    const pmrem = new THREE.PMREMGenerator(gl);
    const env = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environment = env;
    return () => {
      env.dispose();
      pmrem.dispose();
      scene.environment = null;
    };
  }, [gl, scene]);
  return null;
}

function ModelView({ object }: { object: THREE.Group }) {
  return (
    <Bounds fit clip observe margin={1.2}>
      <primitive object={object} />
    </Bounds>
  );
}

export function Section2Scene({ originalScene, simplifiedScene, showSimplified }: Props) {
  const visible = useMemo(() => {
    if (showSimplified && simplifiedScene) return simplifiedScene;
    return originalScene;
  }, [showSimplified, simplifiedScene, originalScene]);

  return (
    <Canvas
      shadows={false}
      camera={{ position: [2.5, 1.6, 3], fov: 45 }}
      dpr={[1, typeof window !== 'undefined' && window.innerWidth < 768 ? 1.5 : 2]}
      gl={{ antialias: true, powerPreference: 'high-performance' }}
    >
      <color attach="background" args={['#0d1018']} />
      <StudioEnv />
      <ambientLight intensity={0.25} />
      <directionalLight position={[4, 5, 3]} intensity={1.0} />
      {visible && <ModelView object={visible} />}
      <OrbitControls enableDamping dampingFactor={0.08} makeDefault />
    </Canvas>
  );
}
