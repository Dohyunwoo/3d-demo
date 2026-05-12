'use client';

import { create } from 'zustand';

export type PresetId = 'leather' | 'metallic' | 'fabric';

interface State {
  preset: PresetId;
  autoRotate: boolean;

  leatherGrain: number; // 0.5 ~ 3
  metallicShine: number; // 0 ~ 3
  fabricDensity: number; // 0.5 ~ 3

  set: <K extends keyof Omit<State, 'set'>>(key: K, value: State[K]) => void;
}

export const useSection3Store = create<State>((set) => ({
  preset: 'leather',
  autoRotate: true,

  leatherGrain: 1.4,
  metallicShine: 1.6,
  fabricDensity: 1.2,

  set: (key, value) => set({ [key]: value } as Partial<State>),
}));
