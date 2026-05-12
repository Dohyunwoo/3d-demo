'use client';

// 배포 후 GitHub repo URL로 교체하세요. 빈 문자열이면 아이콘이 숨겨집니다.
const GITHUB_URL = '';

export function Header() {
  return (
    <header className="sticky top-0 z-20 bg-bg-base/80 backdrop-blur border-b border-bg-line">
      <div className="px-4 md:px-8 h-14 flex items-center justify-between gap-4">
        <div className="flex items-center gap-3 min-w-0">
          <div className="w-7 h-7 rounded-md bg-gradient-to-br from-accent to-accent-soft shrink-0" />
          <p className="text-sm md:text-[13px] text-white/80 truncate">
            <span className="text-white font-semibold">Three.js / WebGPU / Shader</span>{' '}
            <span className="text-white/55">빠른 학습 노트 — by James (도현우)</span>
          </p>
        </div>
        {GITHUB_URL && (
          <a
            href={GITHUB_URL}
            target="_blank"
            rel="noreferrer"
            aria-label="GitHub repository"
            className="shrink-0 w-10 h-10 grid place-items-center rounded-md text-white/70 hover:text-white hover:bg-white/5 transition-colors"
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden>
              <path d="M12 .5C5.7.5.7 5.5.7 11.8c0 5 3.2 9.3 7.7 10.8.6.1.8-.2.8-.5v-2c-3.1.7-3.8-1.3-3.8-1.3-.5-1.3-1.2-1.7-1.2-1.7-1-.7.1-.7.1-.7 1.1.1 1.7 1.2 1.7 1.2 1 1.7 2.6 1.2 3.2.9.1-.7.4-1.2.7-1.5-2.5-.3-5.1-1.2-5.1-5.5 0-1.2.4-2.2 1.2-3-.1-.3-.5-1.4.1-3 0 0 .9-.3 3.1 1.1.9-.3 1.9-.4 2.9-.4s2 .1 2.9.4c2.2-1.5 3.1-1.1 3.1-1.1.6 1.6.2 2.7.1 3 .8.8 1.2 1.8 1.2 3 0 4.3-2.6 5.2-5.1 5.5.4.4.8 1.1.8 2.2v3.3c0 .3.2.6.8.5 4.5-1.5 7.7-5.8 7.7-10.8C23.3 5.5 18.3.5 12 .5z" />
            </svg>
          </a>
        )}
      </div>
    </header>
  );
}
