'use client';

import { useState } from 'react';

interface RowProps {
  label: string;
  hint?: string;
  children: React.ReactNode;
}

export function ControlRow({ label, hint, children }: RowProps) {
  const [open, setOpen] = useState(false);
  return (
    <div className="py-3 border-b border-bg-line/70 last:border-0">
      <div className="flex items-center justify-between gap-2 mb-2">
        <div className="flex items-center gap-1.5 min-w-0">
          <span className="text-[12px] font-medium text-white/85 truncate">{label}</span>
          {hint && (
            <button
              type="button"
              onClick={() => setOpen((v) => !v)}
              className="w-4 h-4 grid place-items-center rounded-full bg-white/5 text-[10px] text-white/55 hover:text-white hover:bg-white/10"
              aria-label="설명"
            >
              ?
            </button>
          )}
        </div>
      </div>
      {open && hint && (
        <p className="text-[11px] text-white/55 leading-relaxed mb-2 -mt-1">{hint}</p>
      )}
      {children}
    </div>
  );
}

interface ToggleProps {
  checked: boolean;
  onChange: (v: boolean) => void;
  label?: string;
}

export function Toggle({ checked, onChange, label }: ToggleProps) {
  return (
    <button
      type="button"
      onClick={() => onChange(!checked)}
      className={`relative inline-flex items-center gap-2 px-2 h-9 min-w-[88px] rounded-md border text-[12px] font-medium transition-colors ${
        checked
          ? 'border-accent/50 bg-accent/15 text-white'
          : 'border-bg-line bg-bg-card text-white/55 hover:text-white/80'
      }`}
      aria-pressed={checked}
    >
      <span
        className={`w-2 h-2 rounded-full ${checked ? 'bg-accent-glow' : 'bg-white/25'}`}
      />
      <span>{label ?? (checked ? 'ON' : 'OFF')}</span>
    </button>
  );
}

interface SliderProps {
  value: number;
  onChange: (v: number) => void;
  min: number;
  max: number;
  step?: number;
  format?: (v: number) => string;
  disabled?: boolean;
}

export function Slider({ value, onChange, min, max, step = 0.01, format, disabled }: SliderProps) {
  return (
    <div className="flex items-center gap-3">
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        disabled={disabled}
        onChange={(e) => onChange(parseFloat(e.target.value))}
        className="flex-1 h-1.5 accent-accent disabled:opacity-40"
      />
      <span className="text-[11px] font-mono text-white/60 w-12 text-right tabular-nums">
        {format ? format(value) : value.toFixed(2)}
      </span>
    </div>
  );
}

interface SegmentedProps<T extends string> {
  value: T;
  onChange: (v: T) => void;
  options: { value: T; label: string }[];
}

export function Segmented<T extends string>({ value, onChange, options }: SegmentedProps<T>) {
  return (
    <div className="grid grid-flow-col auto-cols-fr bg-bg-card rounded-md p-1 gap-1 border border-bg-line">
      {options.map((o) => {
        const active = value === o.value;
        return (
          <button
            key={o.value}
            type="button"
            onClick={() => onChange(o.value)}
            className={`min-h-[36px] px-2 text-[11px] rounded transition-colors ${
              active
                ? 'bg-accent/25 text-white border border-accent/40'
                : 'text-white/55 hover:text-white/85'
            }`}
          >
            {o.label}
          </button>
        );
      })}
    </div>
  );
}
