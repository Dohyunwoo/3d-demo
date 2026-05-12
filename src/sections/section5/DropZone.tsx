'use client';

import { useCallback, useRef, useState } from 'react';
import { useSection5Store, type ImageMeta } from './useSection5Store';

const MAX_BYTES = 8 * 1024 * 1024; // 8MB
const ACCEPT = ['image/png', 'image/jpeg', 'image/webp', 'image/gif'];

const fmtBytes = (n: number) => {
  if (n < 1024) return `${n} B`;
  if (n < 1024 * 1024) return `${(n / 1024).toFixed(1)} KB`;
  return `${(n / (1024 * 1024)).toFixed(2)} MB`;
};

async function readImage(file: File): Promise<ImageMeta> {
  const url = URL.createObjectURL(file);
  const img = await new Promise<HTMLImageElement>((resolve, reject) => {
    const el = new Image();
    el.onload = () => resolve(el);
    el.onerror = () => reject(new Error('이미지를 디코딩하지 못했습니다.'));
    el.src = url;
  });
  return {
    name: file.name,
    width: img.naturalWidth,
    height: img.naturalHeight,
    bytes: file.size,
    url,
  };
}

export function DropZone() {
  const setImage = useSection5Store((s) => s.setImage);
  const clearImage = useSection5Store((s) => s.clearImage);
  const imageMeta = useSection5Store((s) => s.imageMeta);
  const inputRef = useRef<HTMLInputElement>(null);
  const [drag, setDrag] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleFile = useCallback(
    async (file: File) => {
      setError(null);
      if (!ACCEPT.includes(file.type)) {
        setError(`지원하지 않는 형식: ${file.type || '(unknown)'}`);
        return;
      }
      if (file.size > MAX_BYTES) {
        setError(`파일이 너무 큽니다 (${fmtBytes(file.size)} > 8 MB).`);
        return;
      }
      try {
        const meta = await readImage(file);
        setImage(meta);
      } catch (e) {
        setError((e as Error).message);
      }
    },
    [setImage],
  );

  const onPick = (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0];
    if (f) handleFile(f);
    if (e.target) e.target.value = '';
  };

  const onDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setDrag(false);
    const f = e.dataTransfer.files?.[0];
    if (f) handleFile(f);
  };

  if (imageMeta) {
    return (
      <div className="rounded-md border border-bg-line bg-bg-card overflow-hidden">
        <div className="relative aspect-[4/3] bg-black">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={imageMeta.url}
            alt={imageMeta.name}
            className="absolute inset-0 w-full h-full object-contain"
          />
        </div>
        <div className="p-3 space-y-1.5">
          <p className="text-[12px] text-white/85 truncate font-mono">{imageMeta.name}</p>
          <p className="text-[10px] text-white/45 font-mono">
            {imageMeta.width} × {imageMeta.height} · {fmtBytes(imageMeta.bytes)}
          </p>
          <div className="flex gap-2 pt-1.5">
            <button
              onClick={() => inputRef.current?.click()}
              className="flex-1 min-h-[36px] text-[11px] rounded border border-bg-line bg-bg-panel text-white/75 hover:text-white hover:border-accent/40"
            >
              다른 이미지
            </button>
            <button
              onClick={clearImage}
              className="min-h-[36px] px-3 text-[11px] rounded border border-bg-line bg-bg-panel text-white/55 hover:text-white/85"
            >
              제거
            </button>
          </div>
          <input
            ref={inputRef}
            type="file"
            accept={ACCEPT.join(',')}
            onChange={onPick}
            className="hidden"
          />
        </div>
      </div>
    );
  }

  return (
    <div>
      <button
        onClick={() => inputRef.current?.click()}
        onDragEnter={(e) => {
          e.preventDefault();
          setDrag(true);
        }}
        onDragOver={(e) => {
          e.preventDefault();
          setDrag(true);
        }}
        onDragLeave={() => setDrag(false)}
        onDrop={onDrop}
        className={`w-full min-h-[140px] rounded-md border-2 border-dashed transition-colors px-4 py-6 text-center ${
          drag
            ? 'border-accent bg-accent/10 text-white'
            : 'border-bg-line bg-bg-card text-white/55 hover:border-accent/40 hover:text-white/85'
        }`}
      >
        <p className="text-[13px] font-medium text-white/85">이미지를 끌어놓거나 클릭</p>
        <p className="text-[11px] text-white/45 mt-1">PNG · JPG · WebP · GIF · 최대 8 MB</p>
        <p className="text-[10px] text-white/35 mt-3 font-mono">→ 3D 모델 표면에 즉시 적용</p>
      </button>
      <input
        ref={inputRef}
        type="file"
        accept={ACCEPT.join(',')}
        onChange={onPick}
        className="hidden"
      />
      {error && (
        <p className="text-[11px] text-red-300 mt-2 font-mono leading-snug">{error}</p>
      )}
    </div>
  );
}
