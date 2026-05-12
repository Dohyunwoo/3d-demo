'use client';

import * as THREE from 'three';
import type { PresetId } from './useSection3Store';

export const COMMON_VERTEX = `// Vertex Shader — 모든 프리셋 공통
varying vec3 vNormal;
varying vec3 vWorldPos;
varying vec2 vUv;

void main() {
  vUv = uv;
  vNormal = normalize(normalMatrix * normal);
  vec4 wp = modelMatrix * vec4(position, 1.0);
  vWorldPos = wp.xyz;
  gl_Position = projectionMatrix * viewMatrix * wp;
}
`;

const NOISE_HELPERS = `float hash(vec2 p) {
  return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453);
}
float noise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  float a = hash(i);
  float b = hash(i + vec2(1.0, 0.0));
  float c = hash(i + vec2(0.0, 1.0));
  float d = hash(i + vec2(1.0, 1.0));
  vec2 u = f * f * (3.0 - 2.0 * f);
  return mix(mix(a, b, u.x), mix(c, d, u.x), u.y);
}
`;

export const LEATHER_FRAGMENT = `// Fragment Shader — Leather
uniform vec3 uLightDir;
uniform vec3 uBaseColor;
uniform float uGrain;

varying vec3 vNormal;
varying vec3 vWorldPos;
varying vec2 vUv;

${NOISE_HELPERS}
void main() {
  vec3 N = normalize(vNormal);
  vec3 L = normalize(uLightDir);
  vec3 V = normalize(cameraPosition - vWorldPos);

  float diff = max(dot(N, L), 0.0);

  // multi-octave grain
  float g = 0.0;
  g += 0.55 * noise(vUv * 80.0 * uGrain);
  g += 0.30 * noise(vUv * 220.0 * uGrain);
  g += 0.15 * noise(vUv * 480.0 * uGrain);

  // Fresnel rim — 가죽의 측면 광택
  float fres = pow(1.0 - max(dot(N, V), 0.0), 3.0);

  vec3 col = uBaseColor * (0.25 + 0.75 * diff) * (0.55 + 0.55 * g);
  col += vec3(0.55, 0.48, 0.38) * fres * 0.45;

  gl_FragColor = vec4(col, 1.0);
}
`;

export const METALLIC_FRAGMENT = `// Fragment Shader — Metallic
uniform vec3 uLightDir;
uniform vec3 uBaseColor;
uniform float uShineIntensity;

varying vec3 vNormal;
varying vec3 vWorldPos;
varying vec2 vUv;

void main() {
  vec3 N = normalize(vNormal);
  vec3 L = normalize(uLightDir);
  vec3 V = normalize(cameraPosition - vWorldPos);
  vec3 H = normalize(L + V); // Blinn-Phong half vector

  float diff = max(dot(N, L), 0.0);
  float spec = pow(max(dot(N, H), 0.0), 64.0) * uShineIntensity;

  // fake hemisphere environment from normal Y
  float env = 0.5 + 0.5 * N.y;

  vec3 col = uBaseColor * (0.18 + 0.45 * diff + 0.35 * env);
  col += vec3(1.0, 0.96, 0.9) * spec;

  gl_FragColor = vec4(col, 1.0);
}
`;

export const FABRIC_FRAGMENT = `// Fragment Shader — Fabric (Warp + Weft)
uniform vec3 uLightDir;
uniform vec3 uBaseColor;
uniform float uWeaveDensity;

varying vec3 vNormal;
varying vec3 vWorldPos;
varying vec2 vUv;

void main() {
  vec3 N = normalize(vNormal);
  vec3 L = normalize(uLightDir);
  vec3 V = normalize(cameraPosition - vWorldPos);

  // 직조: 두 sine 곱으로 격자 생성
  vec2 w = vUv * uWeaveDensity * 60.0;
  float warp = sin(w.x);
  float weft = sin(w.y);
  float pattern = 0.5 + 0.5 * warp * weft;

  // wrap diffuse — 패브릭 특유의 부드러운 음영
  float diff = dot(N, L) * 0.5 + 0.5;

  // 림 라이트
  float rim = pow(1.0 - max(dot(N, V), 0.0), 2.0);

  vec3 col = uBaseColor * (0.45 + 0.45 * pattern) * (0.35 + 0.65 * diff);
  col += uBaseColor * 1.4 * rim * 0.18;

  gl_FragColor = vec4(col, 1.0);
}
`;

export interface PresetSpec {
  id: PresetId;
  name: string;
  baseColor: THREE.Color;
  vertex: string;
  fragment: string;
  uniforms: Record<string, THREE.IUniform>;
}

export function getPresetSpec(id: PresetId): PresetSpec {
  const lightDir = new THREE.Vector3(0.6, 0.9, 0.4).normalize();
  if (id === 'leather') {
    return {
      id,
      name: 'Leather',
      baseColor: new THREE.Color('#6b4426'),
      vertex: COMMON_VERTEX,
      fragment: LEATHER_FRAGMENT,
      uniforms: {
        uLightDir: { value: lightDir },
        uBaseColor: { value: new THREE.Color('#6b4426') },
        uGrain: { value: 1.4 },
      },
    };
  }
  if (id === 'metallic') {
    return {
      id,
      name: 'Metallic',
      baseColor: new THREE.Color('#a9b2c0'),
      vertex: COMMON_VERTEX,
      fragment: METALLIC_FRAGMENT,
      uniforms: {
        uLightDir: { value: lightDir },
        uBaseColor: { value: new THREE.Color('#a9b2c0') },
        uShineIntensity: { value: 1.6 },
      },
    };
  }
  return {
    id: 'fabric',
    name: 'Fabric',
    baseColor: new THREE.Color('#41527d'),
    vertex: COMMON_VERTEX,
    fragment: FABRIC_FRAGMENT,
    uniforms: {
      uLightDir: { value: lightDir },
      uBaseColor: { value: new THREE.Color('#41527d') },
      uWeaveDensity: { value: 1.2 },
    },
  };
}
