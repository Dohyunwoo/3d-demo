'use client';

import { Panel } from '@/components/ui/Panel';
import { ControlRow, Segmented, Slider, Toggle } from '@/components/ui/Control';
import { useSection5Store, type ShapeId } from './useSection5Store';
import { DropZone } from './DropZone';

const SHAPES: { value: ShapeId; label: string }[] = [
  { value: 'sphere', label: 'Sphere' },
  { value: 'box', label: 'Box' },
  { value: 'knot', label: 'Knot' },
];

const SHAPE_NOTE: Record<ShapeId, string> = {
  sphere: 'SphereGeometry — 위·경도 UV 매핑. 위/아래 극에서 텍스처가 수렴.',
  box: 'BoxGeometry — 6면이 모두 동일 텍스처. UV는 각 면 [0,1] × [0,1].',
  knot: 'TorusKnotGeometry — UV가 곡선을 따라 길게 늘어남. 텍스처 왜곡이 잘 보임.',
};

export function Section5Controls() {
  const s = useSection5Store();

  return (
    <div className="space-y-4">
      <Panel title="Image Upload">
        <DropZone />
      </Panel>

      <Panel title="Shape · UV Mapping">
        <Segmented value={s.shape} onChange={(v) => s.set('shape', v)} options={SHAPES} />
        <p className="text-[11px] text-white/55 leading-relaxed mt-3">{SHAPE_NOTE[s.shape]}</p>
      </Panel>

      <Panel title="PBR · Material">
        <ControlRow
          label="Roughness"
          hint="0이면 거울처럼 매끈, 1이면 거친 표면. 메탈/가죽 등 머티리얼 차이를 결정."
        >
          <Slider
            value={s.roughness}
            onChange={(v) => s.set('roughness', v)}
            min={0}
            max={1}
            step={0.01}
          />
        </ControlRow>
        <ControlRow
          label="Metalness"
          hint="0은 비금속 (플라스틱/가죽), 1은 완전 금속. 환경 반사 강도가 달라집니다."
        >
          <Slider
            value={s.metalness}
            onChange={(v) => s.set('metalness', v)}
            min={0}
            max={1}
            step={0.01}
          />
        </ControlRow>
        <ControlRow
          label="UV repeat"
          hint="texture.repeat 값. 1이면 그대로, 2면 같은 이미지가 가로·세로로 2번 타일링."
        >
          <Slider
            value={s.uvRepeat}
            onChange={(v) => s.set('uvRepeat', v)}
            min={0.25}
            max={6}
            step={0.05}
            format={(v) => `${v.toFixed(2)}×`}
          />
        </ControlRow>
        <ControlRow label="Auto rotate" hint="모델 자전 — 텍스처 매핑 결과를 둘러보기 좋게.">
          <Toggle checked={s.autoRotate} onChange={(v) => s.set('autoRotate', v)} />
        </ControlRow>
      </Panel>

      <Panel title="이게 뭐가 아닌지">
        <p className="text-[11px] text-white/65 leading-relaxed">
          이 데모는 이미지를 3D 모델 표면에{' '}
          <span className="text-white/90">UV 매핑</span>으로 적용하는 텍스처 파이프라인입니다.
          단일 이미지로부터 형상을 추론하는{' '}
          <span className="text-white/90">image-to-3D AI</span> (Stable Zero123, TripoSR 등)와는
          별개이며, 그 영역은 RebuilderAI의 코어 도메인입니다.
        </p>
        <p className="text-[10px] text-white/45 leading-relaxed mt-2 font-mono">
          파이프라인: File → URL.createObjectURL → Image → THREE.Texture (sRGB) → MeshStandardMaterial.map
        </p>
      </Panel>
    </div>
  );
}
