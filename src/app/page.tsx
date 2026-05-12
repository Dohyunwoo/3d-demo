'use client';

import { useState } from 'react';
import { Header } from '@/components/Header';
import { Sidebar } from '@/components/Sidebar';
import { MobileTabBar } from '@/components/MobileTabBar';
import { SECTIONS, type SectionId } from '@/lib/sections';
import { Section1 } from '@/sections/section1/Section1';
import { Section2 } from '@/sections/section2/Section2';
import { Section3 } from '@/sections/section3/Section3';
import { Section4 } from '@/sections/section4/Section4';
import { Section5 } from '@/sections/section5/Section5';

export default function HomePage() {
  const [active, setActive] = useState<SectionId>('s1');
  const meta = SECTIONS.find((s) => s.id === active)!;

  return (
    <div className="min-h-screen flex flex-col">
      <Header />
      <div className="flex flex-1 min-h-0">
        <Sidebar active={active} onSelect={setActive} />

        <main className="flex-1 min-w-0 px-4 md:px-8 py-6 pb-24 md:pb-10 overflow-x-hidden">
          <div className="mb-5">
            <p className="text-[11px] font-mono text-accent-glow tracking-wider">
              SECTION 0{meta.index}
            </p>
            <h1 className="text-xl md:text-2xl text-white font-semibold mt-1">{meta.title}</h1>
            <p className="text-sm text-white/55 mt-1">{meta.subtitle}</p>
          </div>

          {active === 's1' && <Section1 />}
          {active === 's2' && <Section2 />}
          {active === 's3' && <Section3 />}
          {active === 's4' && <Section4 />}
          {active === 's5' && <Section5 />}
        </main>
      </div>
      <MobileTabBar active={active} onSelect={setActive} />
    </div>
  );
}
