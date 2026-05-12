'use client';

import { useMemo, useState } from 'react';
import { tokenize, TOKEN_CLASS } from './highlightGlsl';

interface Props {
  vertex: string;
  fragment: string;
}

type Tab = 'frag' | 'vert';

export function CodeView({ vertex, fragment }: Props) {
  const [tab, setTab] = useState<Tab>('frag');
  const src = tab === 'frag' ? fragment : vertex;

  const tokens = useMemo(() => tokenize(src), [src]);

  return (
    <section className="rounded-xl border border-bg-line bg-bg-panel/70 overflow-hidden">
      <header className="flex items-center justify-between border-b border-bg-line/80 px-3 py-2 gap-3">
        <div className="flex items-center gap-2">
          <p className="text-[12px] uppercase tracking-[0.16em] text-white/55">GLSL</p>
          <span className="text-[10px] text-white/35 font-mono hidden sm:inline">
            ShaderMaterial.{tab === 'vert' ? 'vertexShader' : 'fragmentShader'}
          </span>
        </div>
        <div className="flex bg-bg-card rounded-md p-1 gap-1 border border-bg-line">
          <TabBtn active={tab === 'vert'} onClick={() => setTab('vert')} label="Vertex" hint="정점마다 1번" />
          <TabBtn active={tab === 'frag'} onClick={() => setTab('frag')} label="Fragment" hint="픽셀마다 1번" />
        </div>
      </header>

      <div className="max-h-[280px] overflow-auto scrollbar-thin">
        <pre className="text-[11px] leading-relaxed font-mono p-4 m-0 whitespace-pre">
          <code>
            {tokens.map((t, idx) => (
              <span key={idx} className={TOKEN_CLASS[t.kind]}>
                {t.value}
              </span>
            ))}
          </code>
        </pre>
      </div>

      <footer className="border-t border-bg-line/80 px-3 py-2 text-[11px] text-white/55 leading-snug flex flex-wrap gap-x-4 gap-y-1">
        <Legend swatch="bg-[#c79bff]" label="keyword" />
        <Legend swatch="bg-[#7ec1ff]" label="built-in" />
        <Legend swatch="bg-[#ffb18a]" label="number" />
        <span className="ml-auto text-white/40 hidden sm:inline">
          {tab === 'vert'
            ? 'gl_Position 계산 — 모든 정점이 한 번씩 통과'
            : 'gl_FragColor 계산 — 모든 화면 픽셀이 한 번씩 통과'}
        </span>
      </footer>
    </section>
  );
}

function TabBtn({
  active,
  onClick,
  label,
  hint,
}: {
  active: boolean;
  onClick: () => void;
  label: string;
  hint: string;
}) {
  return (
    <button
      onClick={onClick}
      className={`px-3 min-h-[36px] text-[11px] rounded transition-colors ${
        active ? 'bg-accent/25 text-white border border-accent/40' : 'text-white/55 hover:text-white/85'
      }`}
      title={hint}
    >
      {label}
    </button>
  );
}

function Legend({ swatch, label }: { swatch: string; label: string }) {
  return (
    <span className="inline-flex items-center gap-1.5">
      <span className={`w-2 h-2 rounded-sm ${swatch}`} />
      <span className="text-white/55">{label}</span>
    </span>
  );
}
