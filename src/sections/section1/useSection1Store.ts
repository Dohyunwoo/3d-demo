'use client';

import { create } from 'zustand';

export type MaterialType = 'basic' | 'standard' | 'physical';

interface State {
  ambientOn: boolean;
  ambientIntensity: number;

  directionalOn: boolean;
  directionalIntensity: number;
  directionalAngle: number; // radians around Y

  pointOn: boolean;
  pointIntensity: number;
  pointX: number;
  pointY: number;

  material: MaterialType;

  set: <K extends keyof Omit<State, 'set'>>(key: K, value: State[K]) => void;
}

export const useSection1Store = create<State>((set) => ({
  ambientOn: true,
  ambientIntensity: 0.35,

  directionalOn: true,
  directionalIntensity: 1.1,
  directionalAngle: Math.PI * 0.25,

  pointOn: false,
  pointIntensity: 1.4,
  pointX: 2.2,
  pointY: 1.5,

  material: 'standard',

  set: (key, value) => set({ [key]: value } as Partial<State>),
}));
