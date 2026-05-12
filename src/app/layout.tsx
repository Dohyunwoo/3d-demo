import type { Metadata, Viewport } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'Three.js / WebGPU / Shader 학습 노트 — by James',
  description:
    'RebuilderAI 면접용 데모 — Three.js, WebGL/WebGPU, Shader 핵심 개념을 한 페이지에 정리한 인터랙티브 학습 노트.',
};

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  maximumScale: 1,
  themeColor: '#0b0d12',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ko">
      <body className="min-h-screen bg-bg-base text-[#e6e8ef]">{children}</body>
    </html>
  );
}
