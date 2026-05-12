'use client';

import dynamic from 'next/dynamic';

const Section4Inner = dynamic(() => import('./Section4Inner'), {
  ssr: false,
  loading: () => (
    <div className="rounded-xl border border-bg-line bg-bg-panel/40 h-[55vh] min-h-[420px] grid place-items-center text-white/40 text-sm">
      WebGL / WebGPU 렌더러 초기화 중…
    </div>
  ),
});

export function Section4() {
  return <Section4Inner />;
}
