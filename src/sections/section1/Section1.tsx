'use client';

import dynamic from 'next/dynamic';
import { Section1Controls } from './Controls';

const Section1Scene = dynamic(() => import('./Scene').then((m) => m.Section1Scene), {
  ssr: false,
  loading: () => (
    <div className="w-full h-full grid place-items-center text-white/40 text-sm">
      Three.js 씬 초기화 중…
    </div>
  ),
});

export function Section1() {
  return (
    <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_360px] gap-4">
      <div className="rounded-xl overflow-hidden border border-bg-line bg-bg-panel/40 h-[60vh] lg:h-[calc(100vh-220px)] min-h-[420px]">
        <Section1Scene />
      </div>
      <div className="lg:max-h-[calc(100vh-220px)] lg:overflow-y-auto scrollbar-thin pr-1">
        <Section1Controls />
      </div>
    </div>
  );
}
