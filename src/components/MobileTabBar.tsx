'use client';

import { SECTIONS, type SectionId } from '@/lib/sections';

interface Props {
  active: SectionId;
  onSelect: (id: SectionId) => void;
}

export function MobileTabBar({ active, onSelect }: Props) {
  return (
    <nav className="md:hidden fixed bottom-0 inset-x-0 z-30 bg-bg-panel/95 backdrop-blur border-t border-bg-line">
      <div className="grid grid-cols-5">
        {SECTIONS.map((s) => {
          const isActive = active === s.id;
          return (
            <button
              key={s.id}
              onClick={() => onSelect(s.id)}
              className={`min-h-[56px] flex flex-col items-center justify-center gap-0.5 text-[11px] transition-colors ${
                isActive ? 'text-accent-glow' : 'text-white/55'
              }`}
            >
              <span className="font-mono text-[10px] opacity-70">0{s.index}</span>
              <span className="font-medium">{s.short}</span>
            </button>
          );
        })}
      </div>
    </nav>
  );
}
