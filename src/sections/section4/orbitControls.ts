'use client';

interface CameraLike {
  position: { set: (x: number, y: number, z: number) => void; length: () => number };
  lookAt: (x: number, y: number, z: number) => void;
  updateProjectionMatrix?: () => void;
}

export function attachOrbitControls(camera: CameraLike, dom: HTMLElement) {
  const target = { x: 0, y: 0, z: 0 };
  // derive initial spherical coords from camera position
  const px = (camera as unknown as { position: { x: number; y: number; z: number } }).position;
  let radius = Math.hypot(px.x, px.y, px.z) || 5;
  let theta = Math.atan2(px.x, px.z);
  let phi = Math.acos(Math.min(1, Math.max(-1, px.y / radius)));

  const update = () => {
    const sinPhi = Math.sin(phi);
    camera.position.set(
      radius * sinPhi * Math.sin(theta),
      radius * Math.cos(phi),
      radius * sinPhi * Math.cos(theta),
    );
    camera.lookAt(target.x, target.y, target.z);
  };

  let pointerId: number | null = null;
  let lastX = 0;
  let lastY = 0;

  const onDown = (e: PointerEvent) => {
    pointerId = e.pointerId;
    lastX = e.clientX;
    lastY = e.clientY;
    dom.setPointerCapture(e.pointerId);
  };
  const onMove = (e: PointerEvent) => {
    if (pointerId !== e.pointerId) return;
    const dx = e.clientX - lastX;
    const dy = e.clientY - lastY;
    lastX = e.clientX;
    lastY = e.clientY;
    theta -= dx * 0.005;
    phi = Math.max(0.05, Math.min(Math.PI - 0.05, phi - dy * 0.005));
    update();
  };
  const onUp = (e: PointerEvent) => {
    if (pointerId === e.pointerId) {
      pointerId = null;
      try {
        dom.releasePointerCapture(e.pointerId);
      } catch {}
    }
  };
  const onWheel = (e: WheelEvent) => {
    e.preventDefault();
    radius = Math.max(2, Math.min(20, radius + e.deltaY * 0.005));
    update();
  };

  dom.addEventListener('pointerdown', onDown);
  dom.addEventListener('pointermove', onMove);
  dom.addEventListener('pointerup', onUp);
  dom.addEventListener('pointercancel', onUp);
  dom.addEventListener('wheel', onWheel, { passive: false });

  update();

  return () => {
    dom.removeEventListener('pointerdown', onDown);
    dom.removeEventListener('pointermove', onMove);
    dom.removeEventListener('pointerup', onUp);
    dom.removeEventListener('pointercancel', onUp);
    dom.removeEventListener('wheel', onWheel);
  };
}
