# RebuilderAI 면접용 3D 학습 데모

> Three.js / WebGPU / Shader 핵심 개념을 한 페이지에서 시각적으로 보여주는 인터랙티브 학습 노트.
> 면접 자리에서 "3D 도메인은 처음이지만 핵심을 빠르게 잡았다"는 점을 보여주기 위한 데모입니다.

**라이브 데모:** _(Vercel 배포 후 URL 붙여넣기)_

---

## 무엇이 들어 있나

좌측 사이드바(데스크탑) / 하단 탭바(모바일)로 5개 섹션을 전환합니다.

| # | 섹션 | 핵심 개념 |
|---|------|-----------|
| 01 | **Scene · Camera · Renderer** | Mesh = Geometry + Material, Ambient/Directional/Point Light, Material 3종 비교 |
| 02 | **GLB 로딩 + Decimation** | `fetch` 진행률 측정, `GLTFLoader` + Draco decoder, `SimplifyModifier`로 정점 감소 |
| 03 | **Custom Shader (GLSL)** | 직접 작성한 vertex/fragment shader 3종 (Leather / Metallic / Fabric), 실시간 uniform 동기화 |
| 04 | **WebGL vs WebGPU** | 동일 씬을 두 백엔드로 렌더링, 실시간 FPS 비교, 비지원 환경 fallback |
| 05 | **Image → Texture** | 이미지 업로드 → `THREE.Texture` → `MeshStandardMaterial.map`, Sphere/Box/Knot UV 비교 |

각 섹션은 우측 컨트롤 패널의 "?" 툴팁에 짧은 설명이 달려 있습니다.

### 의도적으로 포함하지 않은 것

회사 코어 기능인 **단일 이미지 → 3D 형상 추론 (image-to-3D AI)** 는 흉내내지 않았습니다.
TripoSR, Stable Zero123 같은 ML 모델 없이 그 부분을 모방하면 도메인 전문가에게 바로 들키기 때문에,
대신 그 직전 단계인 **텍스처 파이프라인 (UV 매핑)** 까지만 학습한 결과를 정직하게 보여주는 방향으로 설계했습니다.

---

## 기술 스택

- **Next.js 14** (App Router) + TypeScript
- **Three.js 0.169** + `@react-three/fiber` + `@react-three/drei`
  - Section 4는 `three/webgpu` 번들의 `WebGPURenderer` 사용 (R3F 우회, raw Three.js)
- **Tailwind CSS** 3.4
- **Zustand** (섹션별 로컬 스토어)
- 외부 의존성 0의 GLSL syntax highlighter (Section 3 코드 패널)
- `RoomEnvironment` + PMREM으로 인메모리 환경맵 (외부 HDRI fetch 없음)

---

## 로컬 실행

```bash
npm install
npm run dev
```

기본 포트는 `http://localhost:3000` 입니다. (개발 시 `npx next dev -p 3001` 같이 포트 변경 가능)

**프로덕션 빌드:**
```bash
npm run build
npm start
```

### 동작 환경

- Section 4의 WebGPU 비교는 Chrome 113+ / Edge 113+ / Safari 18+ 권장.
  비지원 브라우저에서는 명시적인 fallback 메시지가 표시됩니다.
- Section 2의 모델 (KhronosGroup `DamagedHelmet.glb`, ~3.6MB) 은 jsDelivr CDN에서 fetch.
  최초 진입 시 1-3초 정도의 다운로드 진행률이 표시됩니다.

---

## Vercel 배포

GitHub repo와 연동하는 게 가장 간단합니다.

### 1) GitHub repo로 push

```bash
cd rebuilderai-demo
git init
git add .
git commit -m "feat: RebuilderAI 면접용 3D 학습 데모"
gh repo create rebuilderai-demo --public --source=. --push
# 또는 GitHub 웹에서 repo 생성 후
git remote add origin git@github.com:<USERNAME>/rebuilderai-demo.git
git branch -M main
git push -u origin main
```

### 2) Vercel에서 import

1. https://vercel.com/new 접속
2. 위 repo 선택 → Framework: **Next.js** (자동 감지)
3. Root Directory를 `rebuilderai-demo` 로 지정 (모노레포가 아니면 기본값 OK)
4. Build / Output 설정은 기본값 그대로 (`next build` / `.next`)
5. **Deploy** 클릭 — 1-2분 후 `<project>.vercel.app` URL 발급

### 3) 배포 후

- 발급된 URL을 이 README 상단 "라이브 데모" 부분에 추가
- 면접 자리에서 모바일 브라우저로 접속하면 하단 탭바 UI가 자동 활성화
- 헤더의 GitHub 아이콘을 활성화하려면 [`src/components/Header.tsx`](src/components/Header.tsx) 의 `GITHUB_URL` 상수에 repo URL을 채우세요. (빈 문자열이면 아이콘이 자동으로 숨겨집니다)

### 추가 설정 (선택)

- 별도 `vercel.json` 없이 Vercel이 Next.js를 자동 감지합니다.
- Section 2의 모델 fetch는 외부 CDN을 사용하므로 Vercel 자체 트래픽에는 영향 없음.

---

## 프로젝트 구조

```
rebuilderai-demo/
├── README.md
├── next.config.mjs           # Three.js transpile + .glsl asset loader
├── tailwind.config.ts        # 다크 팔레트, accent 컬러
├── tsconfig.json
├── package.json
└── src/
    ├── app/
    │   ├── layout.tsx        # 다크 테마 + viewport 메타
    │   ├── page.tsx          # 5섹션 라우팅 (state 기반)
    │   └── globals.css
    ├── components/
    │   ├── Header.tsx        # 한 줄 소개 + GitHub 아이콘
    │   ├── Sidebar.tsx       # 데스크탑 좌측 네비
    │   ├── MobileTabBar.tsx  # 모바일 하단 탭바
    │   └── ui/
    │       ├── Control.tsx   # Toggle / Slider / Segmented / ControlRow
    │       └── Panel.tsx
    ├── lib/sections.ts       # 섹션 메타 (단일 진실)
    └── sections/
        ├── section1/         # Scene / Camera / Renderer + Mesh + Light
        ├── section2/         # GLB 로딩 + Decimation
        ├── section3/         # Custom GLSL shader 3 presets
        ├── section4/         # WebGL vs WebGPU
        └── section5/         # Image → Texture (UV mapping)
```

각 섹션 폴더는 같은 패턴: `Scene.tsx` (3D), `Controls.tsx` (우측 패널), `useSection*Store.ts` (zustand), `Section*.tsx` (조립).

---

## 디자인 결정 노트

- **모바일 dpr 1.5 cap** — Section 1/2/3/5의 R3F Canvas는 `dpr=[1, 모바일이면 1.5 / 데스크탑이면 2]`로 픽셀비를 제한. 모바일에서 발열·프레임 안정화.
- **Section 4 raw Three.js** — `@react-three/fiber`는 r3f@8 기준 WebGPU 통합이 미완성. 두 백엔드를 정직하게 비교하려면 raw 컨트롤이 필요.
- **`three/webgpu` 번들 분리** — Section 4 진입 시에만 lazy chunk로 로드 (`dynamic(ssr:false)`). 다른 섹션 사용자는 영향 없음.
- **Inline orbit controls (40 line)** — Section 4에서 `OrbitControls` 임포트 시 'three' 모듈이 'three/webgpu' 와 중복 번들링됨. pointer 이벤트 기반 미니 컨트롤로 대체.
- **GLSL highlight 자체 토크나이저** — shiki/prism 의존성 없이 keyword/built-in/comment/number 4종만 색칠.
- **`RoomEnvironment` + PMREM** — drei `<Environment preset>` 대신 Three.js 내장 환경. 외부 HDRI 다운로드 0.
- **이미지 업로드는 `URL.createObjectURL`** — 서버 업로드 0, 메모리 내에서만 처리. 새 업로드/제거 시 이전 URL을 `revokeObjectURL`로 해제.

---

## 면접 자리에서 이야기하기 좋은 포인트

- Section 1: "왜 Material에 따라 같은 조명이 다르게 보이는지" → PBR과 Basic의 차이
- Section 2: "Draco 압축이 왜 모바일에서 중요한지" → 네트워크 비용과 정점 데이터 크기
- Section 3: "GPU 렌더링 비용의 90%가 왜 fragment shader에서 발생하는지" → 화면 픽셀 수 × 셰이더 복잡도
- Section 4: "WebGPU의 Compute Shader가 향후 어떻게 활용될 수 있는지" → onthe-fly mesh decimation, 파라메트릭 디자인
- Section 5: "왜 이걸 image-to-3D가 아니라고 라벨링했는지" → 도메인 정직성 + 그 영역은 회사의 코어

---

_by James (도현우)_
