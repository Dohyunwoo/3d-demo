'use client';

import { create } from 'zustand';

export type Status = 'idle' | 'downloading' | 'parsing' | 'ready' | 'error';

interface State {
  status: Status;
  downloadRatio: number;
  loadedBytes: number;
  totalBytes: number;

  vertexCount: number;
  triangleCount: number;
  errorMsg: string | null;

  decimating: boolean;
  decimationRatio: number; // 0~1, target verts ratio
  simplifiedVertexCount: number | null;
  simplifiedTriangleCount: number | null;
  showSimplified: boolean;
  decimateMs: number | null;

  set: <K extends keyof Omit<State, 'set'>>(key: K, value: State[K]) => void;
}

export const useSection2Store = create<State>((set) => ({
  status: 'idle',
  downloadRatio: 0,
  loadedBytes: 0,
  totalBytes: 0,

  vertexCount: 0,
  triangleCount: 0,
  errorMsg: null,

  decimating: false,
  decimationRatio: 0.5,
  simplifiedVertexCount: null,
  simplifiedTriangleCount: null,
  showSimplified: false,
  decimateMs: null,

  set: (key, value) => set({ [key]: value } as Partial<State>),
}));
