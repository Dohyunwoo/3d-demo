'use client';

import { Panel } from '@/components/ui/Panel';
import { ControlRow, Slider, Toggle } from '@/components/ui/Control';
import { useSection2Store } from './useSection2Store';

interface Props {
  onDecimate: () => void;
  canDecimate: boolean;
}

const fmtBytes = (n: number) => {
  if (!n) return '—';
  if (n < 1024) return `${n} B`;
  if (n < 1024 * 1024) return `${(n / 1024).toFixed(1)} KB`;
  return `${(n / (1024 * 1024)).toFixed(2)} MB`;
};
const fmtNum = (n: number) => (n ? n.toLocaleString() : '—');

export function Section2Controls({ onDecimate, canDecimate }: Props) {
  const s = useSection2Store();
  const reduction =
    s.simplifiedVertexCount && s.vertexCount
      ? (1 - s.simplifiedVertexCount / s.vertexCount) * 100
      : 0;

  const statusLabel = (() => {
    if (s.status === 'downloading')
      return `Downloading… ${fmtBytes(s.loadedBytes)} / ${fmtBytes(s.totalBytes)}`;
    if (s.status === 'parsing') return 'GLTFLoader.parse — Draco decoder 등록됨';
    if (s.status === 'ready') return 'Loaded ✓';
    if (s.status === 'error') return `Error: ${s.errorMsg ?? 'unknown'}`;
    return 'Idle';
  })();

  return (
    <div className="space-y-4">
      <Panel title="Model · GLB">
        <div className="grid grid-cols-2 gap-2.5 text-[12px]">
          <Stat label="파일 크기" value={fmtBytes(s.totalBytes)} />
          <Stat label="진행률" value={`${(s.downloadRatio * 100).toFixed(0)} %`} />
          <Stat label="정점 (Vertex)" value={fmtNum(s.vertexCount)} />
          <Stat label="삼각형 (Tris)" value={fmtNum(s.triangleCount)} />
        </div>
        <div className="mt-3">
          <ProgressBar
            ratio={s.status === 'parsing' ? 1 : s.downloadRatio}
            indeterminate={s.status === 'parsing'}
          />
          <p className="text-[10px] text-white/45 mt-1.5 font-mono leading-snug">{statusLabel}</p>
        </div>
        <p className="text-[10px] text-white/40 mt-2 leading-relaxed">
          KhronosGroup <span className="font-mono">DamagedHelmet.glb</span> · jsDelivr CDN
        </p>
      </Panel>

      <Panel title="Decimation">
        <ControlRow
          label="Target ratio"
          hint="유지할 정점 비율. 슬라이더를 줄일수록 더 거친 메시가 됩니다. SimplifyModifier(quadric edge collapse)로 처리."
        >
          <Slider
            value={s.decimationRatio}
            onChange={(v) => s.set('decimationRatio', v)}
            min={0.05}
            max={1}
            step={0.05}
            format={(v) => `${(v * 100).toFixed(0)}%`}
            disabled={s.decimating || !canDecimate}
          />
        </ControlRow>

        <button
          onClick={onDecimate}
          disabled={!canDecimate || s.decimating}
          className="w-full mt-2 h-10 rounded-md text-[13px] font-medium border transition-colors disabled:opacity-40 disabled:cursor-not-allowed border-accent/50 bg-accent/15 text-white hover:bg-accent/25"
        >
          {s.decimating ? 'Simplifying…' : 'Apply SimplifyModifier'}
        </button>

        {s.simplifiedVertexCount != null && (
          <div className="mt-3 space-y-3">
            <div className="grid grid-cols-2 gap-2.5 text-[12px]">
              <Stat label="Original" value={fmtNum(s.vertexCount)} />
              <Stat label="Simplified" value={fmtNum(s.simplifiedVertexCount)} highlight />
            </div>
            <p className="text-[11px] text-white/65 leading-relaxed">
              <span className="text-accent-glow font-mono">{reduction.toFixed(1)}%</span> 정점 감소 ·{' '}
              <span className="font-mono">{s.decimateMs?.toFixed(0)} ms</span> 소요
            </p>

            <ControlRow label="Show Simplified" hint="원본 vs 단순화 결과 토글">
              <Toggle
                checked={s.showSimplified}
                onChange={(v) => s.set('showSimplified', v)}
                label={s.showSimplified ? 'Simplified' : 'Original'}
              />
            </ControlRow>
          </div>
        )}
      </Panel>

      <Panel title="DRACO 압축">
        <p className="text-[11px] text-white/60 leading-relaxed">
          DRACOLoader를 GLTFLoader에 등록하면 Draco 압축된 GLB도 동일한 코드로 로드됩니다. 기하
          데이터를 약 5–10× 줄여 모바일 회선에서도 실용적이 됩니다.
        </p>
        <pre className="mt-2 text-[10px] font-mono text-white/65 bg-bg-card border border-bg-line rounded p-2 leading-relaxed overflow-x-auto">
{`const draco = new DRACOLoader();
draco.setDecoderPath(
  'https://www.gstatic.com/draco/v1/decoders/'
);
loader.setDRACOLoader(draco);`}
        </pre>
      </Panel>
    </div>
  );
}

function Stat({
  label,
  value,
  highlight = false,
}: {
  label: string;
  value: string;
  highlight?: boolean;
}) {
  return (
    <div className="rounded-md bg-bg-card border border-bg-line px-3 py-2">
      <p className="text-[10px] text-white/45 uppercase tracking-wide">{label}</p>
      <p
        className={`font-mono mt-0.5 text-[13px] tabular-nums ${
          highlight ? 'text-accent-glow' : 'text-white/85'
        }`}
      >
        {value}
      </p>
    </div>
  );
}

function ProgressBar({ ratio, indeterminate }: { ratio: number; indeterminate: boolean }) {
  return (
    <div className="h-1.5 bg-bg-card rounded-full overflow-hidden border border-bg-line">
      <div
        className={`h-full bg-gradient-to-r from-accent to-accent-glow ${
          indeterminate ? 'animate-pulse w-full' : 'transition-[width] duration-150'
        }`}
        style={indeterminate ? undefined : { width: `${ratio * 100}%` }}
      />
    </div>
  );
}
