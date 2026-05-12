'use client';

import { create } from 'zustand';

export type ShapeId = 'sphere' | 'box' | 'knot';

export interface ImageMeta {
  name: string;
  width: number;
  height: number;
  bytes: number;
  url: string;
}

interface State {
  shape: ShapeId;
  roughness: number;
  metalness: number;
  uvRepeat: number;
  autoRotate: boolean;

  imageMeta: ImageMeta | null;
  // imageVersion bumps whenever a new image is uploaded so Scene can refresh texture
  imageVersion: number;

  set: <K extends keyof Omit<State, 'set' | 'setImage' | 'clearImage'>>(
    key: K,
    value: State[K],
  ) => void;
  setImage: (meta: ImageMeta) => void;
  clearImage: () => void;
}

export const useSection5Store = create<State>((set) => ({
  shape: 'sphere',
  roughness: 0.45,
  metalness: 0.15,
  uvRepeat: 1,
  autoRotate: true,

  imageMeta: null,
  imageVersion: 0,

  set: (key, value) => set({ [key]: value } as Partial<State>),
  setImage: (meta) =>
    set((s) => {
      if (s.imageMeta) {
        try {
          URL.revokeObjectURL(s.imageMeta.url);
        } catch {}
      }
      return { imageMeta: meta, imageVersion: s.imageVersion + 1 };
    }),
  clearImage: () =>
    set((s) => {
      if (s.imageMeta) {
        try {
          URL.revokeObjectURL(s.imageMeta.url);
        } catch {}
      }
      return { imageMeta: null, imageVersion: s.imageVersion + 1 };
    }),
}));
