'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { OrbitControls } from '@react-three/drei';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { useSection5Store } from './useSection5Store';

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

function makeCheckerTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 256;
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = '#1a1f2c';
  ctx.fillRect(0, 0, 256, 256);
  ctx.fillStyle = '#2c3346';
  for (let y = 0; y < 8; y++) {
    for (let x = 0; x < 8; x++) {
      if ((x + y) % 2 === 0) ctx.fillRect(x * 32, y * 32, 32, 32);
    }
  }
  ctx.fillStyle = '#7c8cff';
  ctx.font = 'bold 28px ui-sans-serif, -apple-system, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('UPLOAD', 128, 118);
  ctx.font = '18px ui-sans-serif, -apple-system, sans-serif';
  ctx.fillStyle = '#a5b1ff';
  ctx.fillText('IMAGE', 128, 148);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  return tex;
}

function ShapeMesh({ texture }: { texture: THREE.Texture }) {
  const ref = useRef<THREE.Mesh>(null);
  const { shape, roughness, metalness, autoRotate } = useSection5Store();

  useFrame((_, dt) => {
    if (autoRotate && ref.current) {
      ref.current.rotation.y += dt * 0.35;
    }
  });

  const geometry = useMemo(() => {
    if (shape === 'box') return <boxGeometry args={[1.4, 1.4, 1.4]} />;
    if (shape === 'knot') return <torusKnotGeometry args={[0.85, 0.3, 200, 32]} />;
    return <sphereGeometry args={[1, 64, 48]} />;
  }, [shape]);

  return (
    <mesh ref={ref}>
      {geometry}
      <meshStandardMaterial map={texture} roughness={roughness} metalness={metalness} />
    </mesh>
  );
}

export function Section5Scene() {
  const imageMeta = useSection5Store((s) => s.imageMeta);
  const imageVersion = useSection5Store((s) => s.imageVersion);
  const uvRepeat = useSection5Store((s) => s.uvRepeat);

  const [texture, setTexture] = useState<THREE.Texture | null>(null);

  // Build checker fallback once on mount
  useEffect(() => {
    const t = makeCheckerTexture();
    setTexture((prev) => {
      prev?.dispose();
      return t;
    });
    return () => {
      t.dispose();
    };
  }, []);

  // Whenever a new image is uploaded, swap texture
  useEffect(() => {
    if (!imageMeta) {
      // revert to checker when cleared
      const t = makeCheckerTexture();
      setTexture((prev) => {
        if (prev && prev !== t) prev.dispose();
        return t;
      });
      return;
    }
    let cancelled = false;
    const loader = new THREE.TextureLoader();
    loader.load(
      imageMeta.url,
      (tex) => {
        if (cancelled) {
          tex.dispose();
          return;
        }
        tex.colorSpace = THREE.SRGBColorSpace;
        tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
        tex.anisotropy = 8;
        setTexture((prev) => {
          prev?.dispose();
          return tex;
        });
      },
      undefined,
      () => {
        if (cancelled) return;
      },
    );
    return () => {
      cancelled = true;
    };
  }, [imageMeta, imageVersion]);

  // Apply UV repeat live
  useEffect(() => {
    if (!texture) return;
    texture.repeat.set(uvRepeat, uvRepeat);
    texture.needsUpdate = true;
  }, [texture, uvRepeat]);

  return (
    <Canvas
      camera={{ position: [2.4, 1.6, 2.8], fov: 45 }}
      dpr={[1, typeof window !== 'undefined' && window.innerWidth < 768 ? 1.5 : 2]}
      gl={{ antialias: true, powerPreference: 'high-performance' }}
    >
      <color attach="background" args={['#0d1018']} />
      <StudioEnv />
      <ambientLight intensity={0.25} />
      <directionalLight position={[4, 5, 3]} intensity={1.0} />
      {texture && <ShapeMesh texture={texture} />}
      <OrbitControls enableDamping dampingFactor={0.08} minDistance={2} maxDistance={8} />
    </Canvas>
  );
}
