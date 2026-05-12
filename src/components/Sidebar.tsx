'use client';

import { SECTIONS, type SectionId } from '@/lib/sections';

interface Props {
  active: SectionId;
  onSelect: (id: SectionId) => void;
}

export function Sidebar({ active, onSelect }: Props) {
  return (
    <aside className="hidden md:flex flex-col w-[260px] shrink-0 border-r border-bg-line bg-bg-panel/60 backdrop-blur px-4 py-6 gap-1 sticky top-0 h-screen">
      <div className="px-2 pb-4 mb-2 border-b border-bg-line">
        <p className="text-[11px] uppercase tracking-[0.18em] text-white/50">Demo</p>
        <p className="text-sm text-white/85 mt-1 leading-snug">
          RebuilderAI 면접용
          <br />
          <span className="text-white/55">3D 핵심 개념 학습 노트</span>
        </p>
      </div>

      {SECTIONS.map((s) => {
        const isActive = active === s.id;
        return (
          <button
            key={s.id}
            onClick={() => onSelect(s.id)}
            className={`text-left px-3 py-3 rounded-lg transition-colors min-h-[44px] ${
              isActive
                ? 'bg-accent/15 text-white border border-accent/40'
                : 'text-white/65 hover:bg-white/5 hover:text-white border border-transparent'
            }`}
          >
            <div className="flex items-center gap-2">
              <span
                className={`text-[11px] font-mono w-5 ${
                  isActive ? 'text-accent-glow' : 'text-white/35'
                }`}
              >
                0{s.index}
              </span>
              <span className="text-sm font-medium">{s.title}</span>
            </div>
            <p className="text-[11px] text-white/40 mt-1 ml-7 leading-snug">{s.subtitle}</p>
          </button>
        );
      })}

      <div className="mt-auto pt-4 border-t border-bg-line text-[11px] text-white/35 leading-relaxed">
        Three.js · @react-three/fiber
        <br />
        WebGPU · GLSL · Draco
      </div>
    </aside>
  );
}
