'use client';

import { useMemo } from 'react';
import dynamic from 'next/dynamic';
import { Section3Controls } from './Controls';
import { CodeView } from './CodeView';
import { useSection3Store } from './useSection3Store';
import { getPresetSpec } from './shaders';

const Section3Scene = dynamic(() => import('./Scene').then((m) => m.Section3Scene), {
  ssr: false,
  loading: () => (
    <div className="w-full h-full grid place-items-center text-white/40 text-sm">
      셰이더 컴파일 중…
    </div>
  ),
});

export function Section3() {
  const preset = useSection3Store((s) => s.preset);
  const spec = useMemo(() => getPresetSpec(preset), [preset]);

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_360px] gap-4">
        <div className="rounded-xl overflow-hidden border border-bg-line bg-bg-panel/40 h-[50vh] lg:h-[calc(100vh-520px)] min-h-[360px]">
          <Section3Scene />
        </div>
        <div className="lg:max-h-[calc(100vh-520px)] lg:overflow-y-auto scrollbar-thin pr-1">
          <Section3Controls />
        </div>
      </div>
      <CodeView vertex={spec.vertex} fragment={spec.fragment} />
    </div>
  );
}
