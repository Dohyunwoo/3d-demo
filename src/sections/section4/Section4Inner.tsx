'use client';

import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { WebGPURenderer } from 'three/webgpu';
import { attachOrbitControls } from './orbitControls';

type Backend = 'webgl' | 'webgpu';
type WebgpuStatus = 'unknown' | 'init' | 'ready' | 'unsupported' | 'error';

const INSTANCE_COUNT = 250;

function buildScene() {
  const scene = new THREE.Scene();
  scene.background = new THREE.Color('#0d1018');

  const geom = new THREE.IcosahedronGeometry(0.22, 1);
  const mat = new THREE.MeshStandardMaterial({
    color: '#9aa6c7',
    metalness: 0.55,
    roughness: 0.32,
  });
  const mesh = new THREE.InstancedMesh(geom, mat, INSTANCE_COUNT);

  const dummy = new THREE.Object3D();
  for (let i = 0; i < INSTANCE_COUNT; i++) {
    const r = 1.6 + Math.random() * 2.0;
    const theta = Math.random() * Math.PI * 2;
    const phi = Math.acos(2 * Math.random() - 1);
    dummy.position.set(
      r * Math.sin(phi) * Math.cos(theta),
      r * Math.sin(phi) * Math.sin(theta),
      r * Math.cos(phi),
    );
    dummy.rotation.set(Math.random() * Math.PI, Math.random() * Math.PI, 0);
    const s = 0.4 + Math.random() * 0.9;
    dummy.scale.setScalar(s);
    dummy.updateMatrix();
    mesh.setMatrixAt(i, dummy.matrix);
  }
  scene.add(mesh);

  const ambient = new THREE.AmbientLight(0xffffff, 0.35);
  const dl = new THREE.DirectionalLight(0xffffff, 1.1);
  dl.position.set(4, 5, 3);
  scene.add(ambient, dl);

  const camera = new THREE.PerspectiveCamera(45, 1, 0.1, 100);
  camera.position.set(4, 3, 5);

  return {
    scene,
    camera,
    rotate: (dt: number) => {
      mesh.rotation.y += dt * 0.18;
      mesh.rotation.x += dt * 0.04;
    },
    dispose: () => {
      geom.dispose();
      mat.dispose();
    },
  };
}

export default function Section4Inner() {
  const webglRef = useRef<HTMLDivElement>(null);
  const webgpuRef = useRef<HTMLDivElement>(null);

  const [active, setActive] = useState<Backend>('webgl');
  const activeRef = useRef<Backend>('webgl');
  useEffect(() => {
    activeRef.current = active;
  }, [active]);

  const [webgpuStatus, setWebgpuStatus] = useState<WebgpuStatus>('unknown');
  const [webgpuError, setWebgpuError] = useState<string | null>(null);
  const [fps, setFps] = useState<{ webgl: number; webgpu: number }>({ webgl: 0, webgpu: 0 });

  // WebGL renderer
  useEffect(() => {
    const container = webglRef.current;
    if (!container) return;

    const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
    const dprMax = window.innerWidth < 768 ? 1.5 : 2;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, dprMax));
    renderer.setSize(container.clientWidth, container.clientHeight);
    container.appendChild(renderer.domElement);

    const built = buildScene();
    const detach = attachOrbitControls(built.camera, renderer.domElement);
    built.camera.aspect = container.clientWidth / container.clientHeight;
    built.camera.updateProjectionMatrix();

    let raf = 0;
    let prev = performance.now();
    let frames = 0;
    let fpsTs = performance.now();

    const tick = () => {
      raf = requestAnimationFrame(tick);
      const now = performance.now();
      const dt = (now - prev) / 1000;
      prev = now;
      if (activeRef.current !== 'webgl') return;

      built.rotate(dt);
      renderer.render(built.scene, built.camera);

      frames++;
      if (now - fpsTs >= 500) {
        setFps((f) => ({ ...f, webgl: Math.round((frames * 1000) / (now - fpsTs)) }));
        frames = 0;
        fpsTs = now;
      }
    };
    tick();

    const ro = new ResizeObserver(() => {
      const w = container.clientWidth;
      const h = container.clientHeight;
      built.camera.aspect = w / h;
      built.camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    });
    ro.observe(container);

    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      detach();
      renderer.dispose();
      renderer.domElement.remove();
      built.dispose();
    };
  }, []);

  // WebGPU renderer
  useEffect(() => {
    const container = webgpuRef.current;
    if (!container) return;

    let cancelled = false;
    let cleanup: (() => void) | null = null;

    (async () => {
      if (typeof navigator === 'undefined' || !('gpu' in navigator)) {
        setWebgpuStatus('unsupported');
        return;
      }

      setWebgpuStatus('init');
      try {
        const renderer = new WebGPURenderer({ antialias: true });
        const dprMax = window.innerWidth < 768 ? 1.5 : 2;
        renderer.setPixelRatio(Math.min(window.devicePixelRatio, dprMax));
        renderer.setSize(container.clientWidth, container.clientHeight);
        await renderer.init();
        if (cancelled) {
          renderer.dispose();
          return;
        }
        container.appendChild(renderer.domElement);

        const built = buildScene();
        const detach = attachOrbitControls(built.camera, renderer.domElement);
        built.camera.aspect = container.clientWidth / container.clientHeight;
        built.camera.updateProjectionMatrix();

        let raf = 0;
        let prev = performance.now();
        let frames = 0;
        let fpsTs = performance.now();

        const tick = () => {
          raf = requestAnimationFrame(tick);
          const now = performance.now();
          const dt = (now - prev) / 1000;
          prev = now;
          if (activeRef.current !== 'webgpu') return;

          built.rotate(dt);
          renderer.renderAsync(built.scene, built.camera);

          frames++;
          if (now - fpsTs >= 500) {
            setFps((f) => ({ ...f, webgpu: Math.round((frames * 1000) / (now - fpsTs)) }));
            frames = 0;
            fpsTs = now;
          }
        };
        tick();

        const ro = new ResizeObserver(() => {
          const w = container.clientWidth;
          const h = container.clientHeight;
          built.camera.aspect = w / h;
          built.camera.updateProjectionMatrix();
          renderer.setSize(w, h);
        });
        ro.observe(container);

        setWebgpuStatus('ready');

        cleanup = () => {
          cancelAnimationFrame(raf);
          ro.disconnect();
          detach();
          renderer.dispose();
          renderer.domElement.remove();
          built.dispose();
        };
      } catch (e) {
        if (cancelled) return;
        setWebgpuStatus('error');
        setWebgpuError((e as Error).message ?? 'unknown');
      }
    })();

    return () => {
      cancelled = true;
      cleanup?.();
    };
  }, []);

  return (
    <div className="space-y-4">
      <div className="rounded-xl border border-bg-line bg-bg-panel/40 overflow-hidden h-[55vh] lg:h-[calc(100vh-380px)] min-h-[420px] relative">
        {/* Backend toggle */}
        <div className="absolute top-3 left-3 z-10 flex gap-1 bg-bg-card/90 backdrop-blur border border-bg-line rounded-md p-1">
          <BackendBtn
            label="WebGL"
            active={active === 'webgl'}
            onClick={() => setActive('webgl')}
          />
          <BackendBtn
            label="WebGPU"
            active={active === 'webgpu'}
            onClick={() => setActive('webgpu')}
            disabled={webgpuStatus === 'unsupported' || webgpuStatus === 'error'}
          />
        </div>

        {/* FPS badge */}
        <div className="absolute top-3 right-3 z-10 px-3 py-1.5 rounded-md bg-bg-card/90 border border-bg-line backdrop-blur text-[11px] font-mono">
          <span className="text-white/55">{active.toUpperCase()}</span>
          <span className="ml-2 text-accent-glow tabular-nums">{fps[active] || '--'} FPS</span>
        </div>

        {/* Counters bottom */}
        <div className="absolute bottom-3 left-3 z-10 px-3 py-1.5 rounded-md bg-bg-card/90 border border-bg-line backdrop-blur text-[10px] font-mono text-white/55">
          {INSTANCE_COUNT} instances · IcosahedronGeometry · MeshStandardMaterial
        </div>

        {/* Renderer containers */}
        <div
          ref={webglRef}
          className={`absolute inset-0 ${active === 'webgl' ? '' : 'invisible pointer-events-none'}`}
        />
        <div
          ref={webgpuRef}
          className={`absolute inset-0 ${
            active === 'webgpu' && webgpuStatus === 'ready' ? '' : 'invisible pointer-events-none'
          }`}
        />

        {/* Overlays */}
        {active === 'webgpu' && webgpuStatus === 'init' && (
          <Overlay tone="info" message="WebGPU 디바이스 초기화 중…" />
        )}
        {active === 'webgpu' && webgpuStatus === 'unsupported' && (
          <Overlay
            tone="warn"
            message="이 브라우저는 WebGPU를 지원하지 않습니다. Chrome 113+ 또는 Edge 113+ 권장."
          />
        )}
        {active === 'webgpu' && webgpuStatus === 'error' && (
          <Overlay tone="error" message={`WebGPU 초기화 실패: ${webgpuError ?? 'unknown'}`} />
        )}
      </div>

      <ComparisonTable webgpuReady={webgpuStatus === 'ready'} />
    </div>
  );
}

function BackendBtn({
  label,
  active,
  onClick,
  disabled = false,
}: {
  label: string;
  active: boolean;
  onClick: () => void;
  disabled?: boolean;
}) {
  return (
    <button
      onClick={onClick}
      disabled={disabled}
      className={`min-h-[36px] px-3 text-[12px] font-medium rounded transition-colors ${
        active
          ? 'bg-accent/25 text-white border border-accent/40'
          : disabled
          ? 'text-white/25 cursor-not-allowed'
          : 'text-white/65 hover:text-white border border-transparent'
      }`}
    >
      {label}
    </button>
  );
}

function Overlay({ tone, message }: { tone: 'info' | 'warn' | 'error'; message: string }) {
  const cls =
    tone === 'error'
      ? 'border-red-500/40 bg-red-500/10 text-red-200'
      : tone === 'warn'
      ? 'border-amber-500/40 bg-amber-500/10 text-amber-100'
      : 'border-bg-line bg-bg-card text-white/85';
  return (
    <div className="absolute inset-0 grid place-items-center bg-bg-base/65 backdrop-blur-sm pointer-events-none">
      <div className={`max-w-md px-4 py-3 rounded-md border text-[12px] font-mono leading-relaxed ${cls}`}>
        {message}
      </div>
    </div>
  );
}

function ComparisonTable({ webgpuReady }: { webgpuReady: boolean }) {
  const rows: { label: string; webgl: string; webgpu: string }[] = [
    {
      label: '기반 API',
      webgl: 'OpenGL ES 2/3 (2011)',
      webgpu: 'Vulkan / Metal / D3D12 (2023)',
    },
    {
      label: 'Compute Shader',
      webgl: '없음 (postprocess만)',
      webgpu: '✓ GPU 컴퓨트',
    },
    {
      label: 'CPU 오버헤드',
      webgl: 'draw call 당 비용 큼',
      webgpu: '명시적 리소스 — 훨씬 낮음',
    },
    {
      label: '셰이더 언어',
      webgl: 'GLSL ES',
      webgpu: 'WGSL (또는 TSL)',
    },
    {
      label: '브라우저',
      webgl: '거의 모든 브라우저',
      webgpu: 'Chrome 113+, Edge, Safari 18+',
    },
  ];

  return (
    <section className="rounded-xl border border-bg-line bg-bg-panel/70 overflow-hidden">
      <header className="px-4 py-3 border-b border-bg-line/80 flex items-center justify-between">
        <h3 className="text-[12px] uppercase tracking-[0.16em] text-white/55">
          WebGL vs WebGPU
        </h3>
        <span
          className={`text-[10px] font-mono ${
            webgpuReady ? 'text-accent-glow' : 'text-white/40'
          }`}
        >
          {webgpuReady ? 'WebGPU 활성' : 'WebGPU 미활성'}
        </span>
      </header>

      <div className="overflow-x-auto scrollbar-thin">
        <table className="w-full text-[12px]">
          <thead>
            <tr className="text-white/45 text-left">
              <th className="px-4 py-2 font-medium w-[28%]"></th>
              <th className="px-4 py-2 font-medium">WebGL</th>
              <th className="px-4 py-2 font-medium text-accent-glow">WebGPU</th>
            </tr>
          </thead>
          <tbody className="text-white/80">
            {rows.map((r) => (
              <tr key={r.label} className="border-t border-bg-line/70">
                <td className="px-4 py-2.5 text-white/55 font-medium">{r.label}</td>
                <td className="px-4 py-2.5 font-mono text-[11px]">{r.webgl}</td>
                <td className="px-4 py-2.5 font-mono text-[11px] text-white/95">{r.webgpu}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <footer className="px-4 py-3 border-t border-bg-line/80 text-[11px] text-white/55 leading-relaxed">
        제품 시각화 관점: 신발/가구처럼 instance 개수가 늘어나는 카탈로그 뷰에서, WebGPU는 같은 GPU로
        더 많은 객체를 안정적으로 처리합니다. 컴퓨트 셰이더는 향후 onthe-fly mesh decimation,
        파라메트릭 디자인 같은 무거운 처리에 활용 가능.
      </footer>
    </section>
  );
}
