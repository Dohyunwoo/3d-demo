'use client';

import { Panel } from '@/components/ui/Panel';
import { ControlRow, Segmented, Slider, Toggle } from '@/components/ui/Control';
import { useSection1Store, type MaterialType } from './useSection1Store';

const MATERIAL_OPTIONS: { value: MaterialType; label: string }[] = [
  { value: 'basic', label: 'Basic' },
  { value: 'standard', label: 'Standard' },
  { value: 'physical', label: 'Physical' },
];

export function Section1Controls() {
  const s = useSection1Store();

  return (
    <div className="space-y-4">
      <Panel title="Lights">
        <ControlRow
          label="Ambient Light"
          hint="씬 전체에 동일한 양의 빛을 주는 조명. 그림자가 없어 디테일은 약하지만 너무 어두운 부분을 들어 올려 줍니다."
        >
          <div className="flex items-center gap-3">
            <Toggle checked={s.ambientOn} onChange={(v) => s.set('ambientOn', v)} />
            <div className="flex-1">
              <Slider
                value={s.ambientIntensity}
                onChange={(v) => s.set('ambientIntensity', v)}
                min={0}
                max={2}
                step={0.01}
                disabled={!s.ambientOn}
              />
            </div>
          </div>
        </ControlRow>

        <ControlRow
          label="Directional Light"
          hint="태양처럼 한 방향에서 평행하게 들어오는 빛. PBR 셰이딩과 그림자에 가장 큰 영향을 줍니다."
        >
          <div className="flex items-center gap-3">
            <Toggle checked={s.directionalOn} onChange={(v) => s.set('directionalOn', v)} />
            <div className="flex-1">
              <Slider
                value={s.directionalIntensity}
                onChange={(v) => s.set('directionalIntensity', v)}
                min={0}
                max={3}
                step={0.01}
                disabled={!s.directionalOn}
              />
            </div>
          </div>
          <div className="mt-2">
            <p className="text-[10px] text-white/45 mb-1 font-mono">방향 (Y축 회전)</p>
            <Slider
              value={s.directionalAngle}
              onChange={(v) => s.set('directionalAngle', v)}
              min={0}
              max={Math.PI * 2}
              step={0.01}
              format={(v) => `${((v * 180) / Math.PI).toFixed(0)}°`}
              disabled={!s.directionalOn}
            />
          </div>
        </ControlRow>

        <ControlRow
          label="Point Light"
          hint="한 점에서 모든 방향으로 퍼지는 빛 (전구). 위치 슬라이더로 X/Y를 움직여 보세요."
        >
          <div className="flex items-center gap-3">
            <Toggle checked={s.pointOn} onChange={(v) => s.set('pointOn', v)} />
            <div className="flex-1">
              <Slider
                value={s.pointIntensity}
                onChange={(v) => s.set('pointIntensity', v)}
                min={0}
                max={3}
                step={0.01}
                disabled={!s.pointOn}
              />
            </div>
          </div>
          <div className="mt-2 grid grid-cols-2 gap-2">
            <div>
              <p className="text-[10px] text-white/45 mb-1 font-mono">X 위치</p>
              <Slider
                value={s.pointX}
                onChange={(v) => s.set('pointX', v)}
                min={-4}
                max={4}
                step={0.05}
                disabled={!s.pointOn}
              />
            </div>
            <div>
              <p className="text-[10px] text-white/45 mb-1 font-mono">Y 위치</p>
              <Slider
                value={s.pointY}
                onChange={(v) => s.set('pointY', v)}
                min={-2}
                max={4}
                step={0.05}
                disabled={!s.pointOn}
              />
            </div>
          </div>
        </ControlRow>
      </Panel>

      <Panel title="Material">
        <ControlRow
          label="Material 타입"
          hint="Basic은 조명 무시(가장 빠름). Standard는 PBR(metallic/roughness). Physical은 Standard + clearcoat/투명도 등 추가."
        >
          <Segmented
            value={s.material}
            onChange={(v) => s.set('material', v)}
            options={MATERIAL_OPTIONS}
          />
        </ControlRow>
      </Panel>

      <Panel title="Mesh = Geometry + Material">
        <div className="flex items-center justify-between gap-2">
          <FormulaBox label="Geometry" sub="정점·삼각형" />
          <span className="text-white/40 text-lg">+</span>
          <FormulaBox label="Material" sub="셰이더·텍스처" />
          <span className="text-white/40 text-lg">=</span>
          <FormulaBox label="Mesh" sub="씬에 배치되는 단위" highlight />
        </div>
        <p className="text-[11px] text-white/50 mt-3 leading-relaxed">
          하나의 Mesh는 어떤 모양(Geometry)을 어떤 표면 속성(Material)으로 그릴지의 조합입니다.
          Light는 Material이 빛에 반응할 때만 영향을 줍니다 (Basic은 무시).
        </p>
      </Panel>
    </div>
  );
}

function FormulaBox({
  label,
  sub,
  highlight = false,
}: {
  label: string;
  sub: string;
  highlight?: boolean;
}) {
  return (
    <div
      className={`flex-1 rounded-md border px-2 py-2 text-center ${
        highlight
          ? 'border-accent/50 bg-accent/15 text-white'
          : 'border-bg-line bg-bg-card text-white/75'
      }`}
    >
      <p className="text-[12px] font-medium leading-tight">{label}</p>
      <p className="text-[10px] text-white/45 mt-0.5">{sub}</p>
    </div>
  );
}
