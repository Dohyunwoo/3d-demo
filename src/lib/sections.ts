export type SectionId = 's1' | 's2' | 's3' | 's4' | 's5';

export interface SectionMeta {
  id: SectionId;
  index: number;
  title: string;
  short: string;
  subtitle: string;
}

export const SECTIONS: SectionMeta[] = [
  {
    id: 's1',
    index: 1,
    title: 'Scene · Camera · Renderer',
    short: 'Scene',
    subtitle: 'Mesh = Geometry + Material, 그리고 Light',
  },
  {
    id: 's2',
    index: 2,
    title: 'GLB 로딩 + Decimation',
    short: 'GLB',
    subtitle: 'Draco 압축 모델, 정점/삼각형 수, 메시 단순화',
  },
  {
    id: 's3',
    index: 3,
    title: 'Custom Shader (GLSL)',
    short: 'Shader',
    subtitle: 'Vertex / Fragment, 가죽·메탈·패브릭 프리셋',
  },
  {
    id: 's4',
    index: 4,
    title: 'WebGL vs WebGPU',
    short: 'WebGPU',
    subtitle: '동일 씬, 다른 백엔드, 실시간 FPS 비교',
  },
  {
    id: 's5',
    index: 5,
    title: 'Image → Texture',
    short: 'Texture',
    subtitle: '이미지 업로드 → 3D 모델 표면에 UV 매핑',
  },
];
