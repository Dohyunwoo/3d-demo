'use client';

import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { DRACOLoader } from 'three/examples/jsm/loaders/DRACOLoader.js';

let _loader: GLTFLoader | null = null;

function getLoader(): GLTFLoader {
  if (_loader) return _loader;
  const draco = new DRACOLoader();
  draco.setDecoderPath('https://www.gstatic.com/draco/v1/decoders/');
  const loader = new GLTFLoader();
  loader.setDRACOLoader(draco);
  _loader = loader;
  return loader;
}

export async function fetchWithProgress(
  url: string,
  onProgress: (ratio: number, loaded: number, total: number) => void,
  signal?: AbortSignal,
): Promise<ArrayBuffer> {
  const res = await fetch(url, { signal });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);

  const total = parseInt(res.headers.get('content-length') ?? '0', 10);

  if (!res.body) {
    const buf = await res.arrayBuffer();
    onProgress(1, buf.byteLength, buf.byteLength);
    return buf;
  }

  const reader = res.body.getReader();
  const chunks: Uint8Array[] = [];
  let received = 0;
  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    if (!value) continue;
    chunks.push(value);
    received += value.byteLength;
    onProgress(total > 0 ? Math.min(received / total, 1) : 0, received, total);
  }

  const out = new Uint8Array(received);
  let offset = 0;
  for (const c of chunks) {
    out.set(c, offset);
    offset += c.byteLength;
  }
  return out.buffer;
}

export interface ParseResult {
  scene: THREE.Group;
  firstMesh: THREE.Mesh | null;
  vertexCount: number;
  triangleCount: number;
}

export function parseGlb(buffer: ArrayBuffer): Promise<ParseResult> {
  return new Promise((resolve, reject) => {
    getLoader().parse(
      buffer,
      '',
      (gltf) => {
        let firstMesh: THREE.Mesh | null = null;
        let vertexCount = 0;
        let triangleCount = 0;
        gltf.scene.traverse((child) => {
          const m = child as THREE.Mesh;
          if (!m.isMesh) return;
          if (!firstMesh) firstMesh = m;
          const geom = m.geometry as THREE.BufferGeometry;
          const pos = geom.getAttribute('position');
          if (pos) vertexCount += pos.count;
          const idx = geom.getIndex();
          if (idx) triangleCount += idx.count / 3;
          else if (pos) triangleCount += pos.count / 3;
        });
        resolve({
          scene: gltf.scene,
          firstMesh,
          vertexCount,
          triangleCount: Math.floor(triangleCount),
        });
      },
      (err) => reject(err),
    );
  });
}
