interface PanelProps {
  title?: string;
  children: React.ReactNode;
  className?: string;
}

export function Panel({ title, children, className = '' }: PanelProps) {
  return (
    <section
      className={`rounded-xl border border-bg-line bg-bg-panel/70 backdrop-blur ${className}`}
    >
      {title && (
        <header className="px-4 py-3 border-b border-bg-line/80">
          <h3 className="text-[12px] uppercase tracking-[0.16em] text-white/55">{title}</h3>
        </header>
      )}
      <div className="p-4">{children}</div>
    </section>
  );
}

interface BadgeProps {
  children: React.ReactNode;
}

export function Badge({ children }: BadgeProps) {
  return (
    <span className="inline-flex items-center px-2 h-5 rounded text-[10px] font-mono uppercase tracking-wider bg-white/5 text-white/65 border border-bg-line">
      {children}
    </span>
  );
}
