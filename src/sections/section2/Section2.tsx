'use client';

import { useEffect, useRef, useState } from 'react';
import dynamic from 'next/dynamic';
import * as THREE from 'three';
import { useSection2Store } from './useSection2Store';
import { fetchWithProgress, parseGlb } from './loader';
import { Section2Controls } from './Controls';

const Section2Scene = dynamic(() => import('./Scene').then((m) => m.Section2Scene), {
  ssr: false,
  loading: () => null,
});

const MODEL_URL =
  'https://cdn.jsdelivr.net/gh/KhronosGroup/glTF-Sample-Models@master/2.0/DamagedHelmet/glTF-Binary/DamagedHelmet.glb';

export function Section2() {
  const [originalScene, setOriginalScene] = useState<THREE.Group | null>(null);
  const [simplifiedScene, setSimplifiedScene] = useState<THREE.Group | null>(null);
  const originalMeshRef = useRef<THREE.Mesh | null>(null);
  const store = useSection2Store();
  const set = store.set;

  useEffect(() => {
    const ctrl = new AbortController();
    let cancelled = false;

    (async () => {
      try {
        set('status', 'downloading');
        set('errorMsg', null);
        const buf = await fetchWithProgress(
          MODEL_URL,
          (ratio, loaded, total) => {
            if (cancelled) return;
            set('downloadRatio', ratio);
            set('loadedBytes', loaded);
            set('totalBytes', total);
          },
          ctrl.signal,
        );
        if (cancelled) return;

        set('status', 'parsing');
        const result = await parseGlb(buf);
        if (cancelled) return;

        if (result.firstMesh) {
          originalMeshRef.current = result.firstMesh;
        }
        set('vertexCount', result.vertexCount);
        set('triangleCount', result.triangleCount);
        setOriginalScene(result.scene);
        set('status', 'ready');
      } catch (e) {
        if (cancelled) return;
        const msg = (e as Error).message ?? 'unknown error';
        set('errorMsg', msg);
        set('status', 'error');
      }
    })();

    return () => {
      cancelled = true;
      ctrl.abort();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleDecimate = async () => {
    const origMesh = originalMeshRef.current;
    const origScene = originalScene;
    if (!origMesh || !origScene || store.decimating) return;

    set('decimating', true);
    set('decimateMs', null);

    // give the UI a frame to render the "Simplifying…" state
    await new Promise((r) => setTimeout(r, 32));

    try {
      const start = performance.now();
      const { SimplifyModifier } = await import(
        'three/examples/jsm/modifiers/SimplifyModifier.js'
      );
      const mod = new SimplifyModifier();

      const origGeom = origMesh.geometry as THREE.BufferGeometry;
      const total = origGeom.getAttribute('position').count;
      const target = Math.max(4, Math.floor(total * store.decimationRatio));
      const remove = Math.max(0, total - target);

      const newGeom = remove > 0 ? mod.modify(origGeom, remove) : origGeom.clone();

      const cloned = origScene.clone(true);
      let replaced = false;
      cloned.traverse((child) => {
        if (replaced) return;
        const m = child as THREE.Mesh;
        if (m.isMesh) {
          m.geometry = newGeom;
          replaced = true;
        }
      });

      const elapsed = performance.now() - start;

      const newPos = newGeom.getAttribute('position');
      const newIdx = newGeom.getIndex();
      const newVerts = newPos?.count ?? 0;
      const newTris = newIdx ? newIdx.count / 3 : newVerts / 3;

      setSimplifiedScene(cloned);
      set('simplifiedVertexCount', newVerts);
      set('simplifiedTriangleCount', Math.floor(newTris));
      set('decimateMs', elapsed);
      set('showSimplified', true);
    } catch (e) {
      console.error(e);
      set('errorMsg', (e as Error).message ?? 'simplify failed');
    } finally {
      set('decimating', false);
    }
  };

  const showOverlay =
    store.status === 'downloading' || store.status === 'parsing' || store.status === 'error';

  return (
    <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_360px] gap-4">
      <div className="rounded-xl overflow-hidden border border-bg-line bg-bg-panel/40 h-[60vh] lg:h-[calc(100vh-220px)] min-h-[420px] relative">
        <Section2Scene
          originalScene={originalScene}
          simplifiedScene={simplifiedScene}
          showSimplified={store.showSimplified && simplifiedScene != null}
        />
        {showOverlay && (
          <Overlay
            kind={store.status === 'error' ? 'error' : 'loading'}
            message={
              store.status === 'error'
                ? `로딩 실패: ${store.errorMsg ?? 'unknown'}`
                : store.status === 'parsing'
                ? '파싱 중…'
                : `다운로드 중 ${(store.downloadRatio * 100).toFixed(0)}%`
            }
          />
        )}
        {store.decimating && <Overlay kind="loading" message="SimplifyModifier 처리 중…" />}
      </div>
      <div className="lg:max-h-[calc(100vh-220px)] lg:overflow-y-auto scrollbar-thin pr-1">
        <Section2Controls
          onDecimate={handleDecimate}
          canDecimate={store.status === 'ready' && !!originalMeshRef.current}
        />
      </div>
    </div>
  );
}

function Overlay({ kind, message }: { kind: 'loading' | 'error'; message: string }) {
  return (
    <div className="absolute inset-0 grid place-items-center bg-bg-base/65 backdrop-blur-sm pointer-events-none">
      <div
        className={`px-4 py-2 rounded-md border text-[12px] font-mono ${
          kind === 'error'
            ? 'border-red-500/40 bg-red-500/10 text-red-200'
            : 'border-bg-line bg-bg-card text-white/80'
        }`}
      >
        {message}
      </div>
    </div>
  );
}
