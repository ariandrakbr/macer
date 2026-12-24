import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { Product } from '../types';

const LIQUID: Record<string, string> = {
  'macer-blue-haven': '#e8b552', 'macer-marine-noir': '#d9c27a', 'macer-amber-intense': '#a84e12',
  'macer-amber-wood': '#b86a1c', 'macer-royal-avant': '#cf9a35', 'macer-ambre-gold': '#e59a28',
};

function labelTexture(p: Product) {
  const c = document.createElement('canvas');
  c.width = 1024; c.height = 880;
  const g = c.getContext('2d')!;
  g.fillStyle = '#eee6d8'; g.fillRect(0, 0, 1024, 880);
  g.strokeStyle = '#9b8c74'; g.lineWidth = 3; g.strokeRect(24, 24, 976, 832);
  g.textAlign = 'center'; g.fillStyle = '#171513';
  g.font = '600 150px Georgia, serif'; g.fillText('MACER', 512, 260);
  g.font = '400 40px system-ui, sans-serif'; g.fillText('EXTRAIT DE PARFUM', 512, 340);
  g.fillStyle = '#8a6527'; g.font = '700 72px system-ui, sans-serif'; g.fillText(p.shortName, 512, 480);
  g.fillStyle = '#4a443c'; g.font = '400 36px system-ui, sans-serif';
  g.fillText(p.craftedFor.toLowerCase(), 512, 590);
  g.fillText(`30 ml · 1.0 fl.oz · batch ${p.batchCode}`, 512, 760);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  return t;
}

export default function PerfumeBottle3D({ product }: { product: Product }) {
  const host = useRef<HTMLDivElement>(null);
  const api = useRef<{ spray: () => void; set: (p: Product) => void } | null>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    const el = host.current!;
    let renderer: THREE.WebGLRenderer;
    try { renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true }); }
    catch { setFailed(true); return; }
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    el.appendChild(renderer.domElement);
    Object.assign(renderer.domElement.style, { width: '100%', height: '100%' });

    const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(30, 1, 0.1, 50);
    camera.position.set(0, 0.55, 9.2); camera.lookAt(0, 0.4, 0);
    const pmrem = new THREE.PMREMGenerator(renderer);
    scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    const key = new THREE.DirectionalLight('#ffffff', 2); key.position.set(3, 4, 5); scene.add(key);
    const rim = new THREE.DirectionalLight('#9fc4ff', 2.5); rim.position.set(-4, 2, -3); scene.add(rim);

    const bottle = new THREE.Group(); bottle.position.y = -0.35; scene.add(bottle);
    const add = (geo: THREE.BufferGeometry, mat: THREE.Material, y: number, parent: THREE.Object3D = bottle) => {
      const m = new THREE.Mesh(geo, mat); m.position.y = y; parent.add(m); return m;
    };
    const liquidMat = new THREE.MeshStandardMaterial({ roughness: 0.15, metalness: 0.1, transparent: true, opacity: 0.88 });
    add(new THREE.CylinderGeometry(0.9, 0.9, 1.95, 64), liquidMat, -0.2);
    const profile = [[0, -1.5], [0.93, -1.5], [1, -1.4], [1, 0.95], [0.93, 1.1], [0.42, 1.2], [0.36, 1.35]]
      .map(([x, y]) => new THREE.Vector2(x, y));
    add(new THREE.LatheGeometry(profile, 64), new THREE.MeshPhysicalMaterial({
      color: '#ffffff', roughness: 0.03, transparent: true, opacity: 0.2, clearcoat: 1,
      envMapIntensity: 2, depthWrite: false, side: THREE.DoubleSide,
    }), 0).renderOrder = 2;
    const labelMat = new THREE.MeshStandardMaterial({ roughness: 0.8 });
    add(new THREE.CylinderGeometry(1.012, 1.012, 1.85, 64, 1, true, -1.15, 2.3), labelMat, -0.25).renderOrder = 3;

    const metal = new THREE.MeshStandardMaterial({ color: '#d8d8dc', metalness: 1, roughness: 0.25 });
    add(new THREE.CylinderGeometry(0.4, 0.4, 0.14, 48), metal, 1.4);
    const nozzle = new THREE.Group(); bottle.add(nozzle);
    add(new THREE.CylinderGeometry(0.2, 0.2, 0.34, 32), metal, 1.64, nozzle);
    add(new THREE.SphereGeometry(0.045, 12, 12), new THREE.MeshBasicMaterial({ color: '#000' }), 1.7, nozzle)
      .position.x = 0.2;
    const cap = add(new THREE.CylinderGeometry(0.62, 0.62, 1.1, 64),
      new THREE.MeshStandardMaterial({ color: '#151516', roughness: 0.42, metalness: 0.35 }), 1.9);

    // Mist
    const N = 700;
    const pos = new Float32Array(N * 3), col = new Float32Array(N * 4);
    const vel = new Float32Array(N * 3), life = new Float32Array(N);
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    geo.setAttribute('color', new THREE.BufferAttribute(col, 4));
    const dot = document.createElement('canvas'); dot.width = dot.height = 64;
    const dg = dot.getContext('2d')!;
    const grad = dg.createRadialGradient(32, 32, 0, 32, 32, 32);
    grad.addColorStop(0, '#fff'); grad.addColorStop(1, 'rgba(255,255,255,0)');
    dg.fillStyle = grad; dg.fillRect(0, 0, 64, 64);
    const mist = new THREE.Points(geo, new THREE.PointsMaterial({
      size: 0.11, map: new THREE.CanvasTexture(dot), vertexColors: true, transparent: true,
      depthWrite: false, blending: THREE.AdditiveBlending,
    }));
    mist.frustumCulled = false; mist.renderOrder = 4; scene.add(mist);

    let next = 0, sprayAt = -10, now = 0, open = 0, rotY = -0.25, targetY = -0.25, drag = false, lastX = 0, moved = 0;
    const tint = new THREE.Color();
    const emit = (count: number) => {
      for (let n = 0; n < count; n++) {
        const i = next++ % N;
        pos.set([0.24, 1.35, 0], i * 3);
        const s = 2.5 + Math.random() * 3.5;
        vel.set([s, s * (0.12 + (Math.random() - 0.5) * 0.45), s * (Math.random() - 0.5) * 0.4], i * 3);
        life[i] = 1;
      }
    };

    api.current = {
      spray: () => {
        sprayAt = now;
        targetY = Math.round(rotY / (Math.PI * 2)) * Math.PI * 2; // turn to face front
      },
      set: (p) => {
        labelMat.map?.dispose(); labelMat.map = labelTexture(p); labelMat.needsUpdate = true;
        liquidMat.color.set(LIQUID[p.id] ?? '#d9a441');
        tint.set(LIQUID[p.id] ?? '#d9a441').lerp(new THREE.Color('#ffffff'), 0.7);
        targetY += Math.PI * 2; if (reduce) rotY = targetY;
      },
    };

    const canvas = renderer.domElement;
    canvas.style.touchAction = 'pan-y'; canvas.style.cursor = 'grab';
    canvas.onpointerdown = (e) => { drag = true; lastX = e.clientX; moved = 0; canvas.setPointerCapture(e.pointerId); };
    canvas.onpointermove = (e) => {
      if (!drag) return;
      const dx = e.clientX - lastX; lastX = e.clientX; moved += Math.abs(dx);
      rotY += dx * 0.01; targetY = rotY + dx * 0.08; // carries momentum on release
    };
    canvas.onpointerup = () => { drag = false; if (moved < 6) api.current?.spray(); };
    canvas.onpointercancel = () => { drag = false; };

    const resize = () => {
      const w = el.clientWidth, h = el.clientHeight;
      renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix();
    };
    const ro = new ResizeObserver(resize); ro.observe(el); resize();

    let last = performance.now();
    const frame = (t: number) => {
      const dt = Math.min((t - last) / 1000, 0.05); last = t; now += dt;
      const k = (r: number) => 1 - Math.exp(-r * dt);
      const age = now - sprayAt;
      // Chases from the current value, so a second click never jumps.
      open += ((age < 1.6 ? 1 : 0) - open) * k(11);
      cap.position.set(-1.5 * open * open, 1.9 + 0.8 * open, 0);
      cap.rotation.z = 0.45 * open;
      nozzle.position.y = age > 0.25 && age < 0.65 ? -0.09 : 0;
      if (age > 0.28 && age < 0.65) emit(reduce ? 3 : 14);
      if (!drag) rotY += (targetY - rotY) * k(6);
      bottle.rotation.y = rotY;
      for (let i = 0; i < N; i++) {
        if (life[i] <= 0) { col[i * 4 + 3] = 0; continue; }
        life[i] -= dt * 0.7;
        for (let a = 0; a < 3; a++) { vel[i * 3 + a] *= Math.exp(-2.8 * dt); pos[i * 3 + a] += vel[i * 3 + a] * dt; }
        pos[i * 3 + 1] -= 0.12 * dt;
        col.set([tint.r, tint.g, tint.b, Math.max(0, life[i]) * 0.6], i * 4);
      }
      // Particles start at the nozzle in bottle space
      mist.position.y = bottle.position.y + 0.35;
      geo.attributes.position.needsUpdate = geo.attributes.color.needsUpdate = true;
      renderer.render(scene, camera);
    };
    const io = new IntersectionObserver(([e]) => {
      last = performance.now();
      renderer.setAnimationLoop(e.isIntersecting ? frame : null);
    });
    io.observe(el);

    return () => {
      io.disconnect(); ro.disconnect(); renderer.setAnimationLoop(null);
      labelMat.map?.dispose(); pmrem.dispose(); renderer.dispose(); canvas.remove(); api.current = null;
    };
  }, []);

  useEffect(() => { api.current?.set(product); }, [product]);

  if (failed) return <img src={product.image} alt={product.title} className="w-full h-full object-contain" />;

  return (
    <div className="relative w-full h-full">
      <div ref={host} className="absolute inset-0" role="img" aria-label={`Botol 3D ${product.title}`} />
      <button
        type="button"
        onClick={() => api.current?.spray()}
        className="absolute bottom-2 left-1/2 -translate-x-1/2 px-4 py-2 rounded-full bg-white/10 backdrop-blur-md text-white text-[13px] whitespace-nowrap cursor-pointer"
      >
        Semprot · geser untuk memutar
      </button>
    </div>
  );
}
