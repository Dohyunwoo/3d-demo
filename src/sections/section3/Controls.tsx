'use client';

import { Panel } from '@/components/ui/Panel';
import { ControlRow, Segmented, Slider, Toggle } from '@/components/ui/Control';
import { useSection3Store, type PresetId } from './useSection3Store';

const PRESETS: { value: PresetId; label: string }[] = [
  { value: 'leather', label: 'Leather' },
  { value: 'metallic', label: 'Metallic' },
  { value: 'fabric', label: 'Fabric' },
];

const DESCRIPTIONS: Record<PresetId, string> = {
  leather:
    'Value noise를 3 옥타브 합성해 표면 grain을 만들고, Fresnel 항으로 측면 광택을 더합니다.',
  metallic:
    'Blinn-Phong 모델 (half vector)로 강한 specular highlight를 만들고, 노멀의 Y축 성분을 가짜 환경광으로 사용합니다.',
  fabric:
    'UV에 두 sine 곱(warp × weft)으로 직조 격자를 만들고, wrap diffuse로 패브릭 특유의 부드러운 음영을 표현합니다.',
};

export function Section3Controls() {
  const s = useSection3Store();

  return (
    <div className="space-y-4">
      <Panel title="Material Preset">
        <Segmented value={s.preset} onChange={(v) => s.set('preset', v)} options={PRESETS} />
        <p className="text-[11px] text-white/55 leading-relaxed mt-3">
          {DESCRIPTIONS[s.preset]}
        </p>
      </Panel>

      <Panel title="Parameters">
        {s.preset === 'leather' && (
          <ControlRow
            label="Grain scale"
            hint="노이즈 주파수. 값이 클수록 더 촘촘한 결이 만들어집니다."
          >
            <Slider
              value={s.leatherGrain}
              onChange={(v) => s.set('leatherGrain', v)}
              min={0.4}
              max={3}
              step={0.05}
            />
          </ControlRow>
        )}
        {s.preset === 'metallic' && (
          <ControlRow
            label="Shine intensity"
            hint="Specular highlight 강도. 메탈릭한 신소재일수록 높은 값에서 강렬한 반짝임."
          >
            <Slider
              value={s.metallicShine}
              onChange={(v) => s.set('metallicShine', v)}
              min={0}
              max={3}
              step={0.05}
            />
          </ControlRow>
        )}
        {s.preset === 'fabric' && (
          <ControlRow
            label="Weave density"
            hint="직조 격자 밀도. UV 스케일을 직접 조정합니다."
          >
            <Slider
              value={s.fabricDensity}
              onChange={(v) => s.set('fabricDensity', v)}
              min={0.4}
              max={3}
              step={0.05}
            />
          </ControlRow>
        )}

        <ControlRow label="Auto rotate" hint="패턴 변화를 보기 좋게 자전합니다.">
          <Toggle checked={s.autoRotate} onChange={(v) => s.set('autoRotate', v)} />
        </ControlRow>
      </Panel>

      <Panel title="Shader Pipeline">
        <ol className="space-y-2 text-[11px] text-white/65 leading-relaxed">
          <li className="flex gap-2">
            <span className="font-mono text-accent-glow shrink-0">1.</span>
            <span>
              <span className="text-white/85">Vertex Shader</span> — 정점 위치를 클립
              스페이스로 변환 (<span className="font-mono">gl_Position</span>) + uv·normal을
              fragment로 전달.
            </span>
          </li>
          <li className="flex gap-2">
            <span className="font-mono text-accent-glow shrink-0">2.</span>
            <span>
              <span className="text-white/85">Rasterizer</span> — 삼각형을 픽셀 단위로 채우고
              varying 값을 보간.
            </span>
          </li>
          <li className="flex gap-2">
            <span className="font-mono text-accent-glow shrink-0">3.</span>
            <span>
              <span className="text-white/85">Fragment Shader</span> — 픽셀 컬러 계산 (
              <span className="font-mono">gl_FragColor</span>). 화면 픽셀 수만큼 호출되므로
              비용의 90%가 여기서 발생.
            </span>
          </li>
        </ol>
      </Panel>
    </div>
  );
}
