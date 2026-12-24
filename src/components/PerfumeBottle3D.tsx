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
  c.width = 2048; c.height = 1500;
  const g = c.getContext('2d')!;
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 16;
  const text = (s: string, x: number, y: number, font: string, color = '#1b1815') => {
    g.font = font; g.fillStyle = color; g.fillText(s, x, y);
  };
  const rule = (x: number, y: number, w: number) => { g.fillStyle = '#b5a58a'; g.fillRect(x, y, w, 3); };

  g.fillStyle = '#f1eadb'; g.fillRect(0, 0, 2048, 1500);
  for (let i = 0; i < 14000; i++) { // paper grain
    g.fillStyle = 'rgba(120,100,70,0.07)'; g.fillRect(Math.random() * 2048, Math.random() * 1500, 3, 3);
  }
  g.strokeStyle = '#a8977b'; g.lineWidth = 4; g.strokeRect(34, 34, 1980, 1432);
  g.fillStyle = '#b5a58a'; g.fillRect(1300, 90, 3, 1320);

  const L = 110;
  text('MACER', L, 260, '500 190px Georgia, serif');
  text('EXTRAIT DE PARFUM', L, 350, '500 66px system-ui, sans-serif');
  text(p.shortName, L, 475, '600 96px system-ui, sans-serif', '#8a6527');
  text('℮ 30ml    1.0 FL.OZ.', L, 590, '400 60px monospace');
  [650, 850, 970, 1090, 1320].forEach((y) => rule(L, y, 1110));
  text('crafted for :', L, 725, '400 56px monospace');
  text(p.craftedFor.toLowerCase(), L, 800, '400 56px monospace');
  text(`batch no. : ${p.batchCode}`, L, 930, '400 56px monospace');
  text('made in indonesia', L, 1050, '400 56px monospace');
  text('Macer', L, 1260, 'italic 170px "Snell Roundhand", "Brush Script MT", cursive', '#9b7434');
  text('LONG LASTING  |  PREMIUM INGREDIENTS', L, 1400, '500 46px system-ui, sans-serif');

  const R = 1370;
  g.textAlign = 'center';
  text('SCENT PROFILE', 1660, 370, '600 52px system-ui, sans-serif');
  g.textAlign = 'left';
  let y = 450;
  ([['TOP NOTES', p.notes.top], ['MIDDLE / HEART', p.notes.middle], ['BASE NOTES', p.notes.base]] as const)
    .forEach(([title, list]) => {
      rule(R, y, 580); y += 75;
      text(title, R, y, '700 48px system-ui, sans-serif'); y += 66;
      list.split(', ').forEach((n) => { text(`•  ${n}`, R, y, '400 50px system-ui, sans-serif'); y += 58; });
      y += 14;
    });

  const logo = new Image();
  logo.onload = () => {
    g.globalCompositeOperation = 'multiply';
    g.drawImage(logo, 1550, 80, 220, 220);
    g.globalCompositeOperation = 'source-over';
    t.needsUpdate = true;
  };
  logo.src = '/assets/aistudio/image_9b682238.png';
  return t;
}

export default function PerfumeBottle3D({ product, onSpray }: { product: Product; onSpray?: () => void }) {
  const notify = useRef(onSpray);
  notify.current = onSpray; // the scene is built once, so read the latest callback through a ref
  const host = useRef<HTMLDivElement>(null);
  const api = useRef<{ spray: () => void; set: (p: Product) => void } | null>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    const el = host.current!;
    let renderer: THREE.WebGLRenderer;
    try { renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true }); }
    catch { setFailed(true); return; }
    renderer.setPixelRatio(Math.min(Math.max(window.devicePixelRatio, 2), 3));
    el.appendChild(renderer.domElement);
    Object.assign(renderer.domElement.style, { width: '100%', height: '100%' });

    const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(30, 1, 0.1, 50);
    camera.position.set(0, 0.7, 10.6); camera.lookAt(0, 0.2, 0);
    const pmrem = new THREE.PMREMGenerator(renderer);
    scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    const key = new THREE.DirectionalLight('#ffffff', 2); key.position.set(3, 4, 5); scene.add(key);
    const rim = new THREE.DirectionalLight('#9fc4ff', 2.5); rim.position.set(-4, 2, -3); scene.add(rim);

    const bottle = new THREE.Group(); bottle.position.y = -0.35; scene.add(bottle);
    const add = (geo: THREE.BufferGeometry, mat: THREE.Material, y: number, parent: THREE.Object3D = bottle) => {
      const m = new THREE.Mesh(geo, mat); m.position.y = y; parent.add(m); return m;
    };
    const lathe = (pts: number[][], mat: THREE.Material, parent: THREE.Object3D = bottle) =>
      add(new THREE.LatheGeometry(pts.map(([x, y]) => new THREE.Vector2(x, y)), 128), mat, 0, parent);
    // Proportions traced from the blueprint: body radius = 1
    const glass = new THREE.MeshPhysicalMaterial({
      color: '#ffffff', roughness: 0.02, transparent: true, opacity: 0.16, clearcoat: 1, ior: 1.517,
      envMapIntensity: 2.4, depthWrite: false,
    });
    lathe([[0, -1.57], [0.86, -1.57], [0.95, -1.54], [0.99, -1.47], [1, -1.38], [1, 1.1], [0.98, 1.27],
      [0.91, 1.41], [0.8, 1.51], [0.66, 1.57], [0.5, 1.6], [0.48, 1.73]], glass).renderOrder = 3;
    // Thick glass base and punt ring
    lathe([[0, -1.52], [0.9, -1.5], [0.93, -1.35], [0.9, -1.12], [0.7, -1.07], [0, -1.06]], glass).renderOrder = 2;
    const edge = new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0.35 });
    add(new THREE.TorusGeometry(0.88, 0.012, 12, 128), edge, -1.5).rotation.x = Math.PI / 2;

    const liquidMat = new THREE.MeshPhysicalMaterial({
      roughness: 0.08, transparent: true, opacity: 0.68, depthWrite: false, clearcoat: 1,
    });
    lathe([[0, -1.04], [0.6, -1.03], [0.82, -0.94], [0.89, -0.76], [0.91, 1.08], [0, 1.08]], liquidMat).renderOrder = 1;

    const tube = new THREE.CatmullRomCurve3([[0, 1.55, 0], [-0.03, 0.6, 0], [-0.16, -0.3, 0], [-0.46, -0.98, 0]]
      .map(([x, y, z]) => new THREE.Vector3(x, y, z)));
    add(new THREE.TubeGeometry(tube, 64, 0.035, 16),
      new THREE.MeshStandardMaterial({ color: '#f4f4f4', roughness: 0.2, metalness: 0.2 }), 0);

    const labelMat = new THREE.MeshStandardMaterial({ color: '#b9b3a8', roughness: 0.9, envMapIntensity: 0.4 });
    add(new THREE.CylinderGeometry(1.008, 1.008, 2, 128, 1, true, -1.35, 2.7), labelMat, 0.04).renderOrder = 4;

    // Silver crimp pump with threaded stem
    const metal = new THREE.MeshStandardMaterial({ color: '#d8d8dc', metalness: 1, roughness: 0.22 });
    lathe([[0, 1.72], [0.46, 1.72], [0.48, 1.75], [0.48, 1.86], [0.45, 1.89], [0, 1.89]], metal);
    add(new THREE.CylinderGeometry(0.13, 0.13, 0.34, 48), metal, 1.5);
    [1.4, 1.47, 1.54].forEach((y) => { add(new THREE.TorusGeometry(0.135, 0.016, 10, 48), metal, y).rotation.x = Math.PI / 2; });

    const nozzle = new THREE.Group(); bottle.add(nozzle);
    add(new THREE.CylinderGeometry(0.15, 0.15, 0.2, 48), metal, 1.97, nozzle);
    lathe([[0, 2.05], [0.24, 2.05], [0.24, 2.36], [0.21, 2.39], [0, 2.39]], metal, nozzle);
    add(new THREE.SphereGeometry(0.04, 16, 16), new THREE.MeshBasicMaterial({ color: '#000' }), 2.22, nozzle)
      .position.x = 0.235;

    // Matte, micro-stippled cap with chamfered edges
    const grain = document.createElement('canvas'); grain.width = grain.height = 256;
    const gg = grain.getContext('2d')!;
    for (let i = 0; i < 65536; i++) {
      const v = 90 + Math.random() * 90;
      gg.fillStyle = `rgb(${v},${v},${v})`; gg.fillRect(i % 256, i >> 8, 1, 1);
    }
    const bump = new THREE.CanvasTexture(grain);
    bump.wrapS = bump.wrapT = THREE.RepeatWrapping; bump.repeat.set(5, 2);
    const cap = new THREE.Group(); bottle.add(cap);
    lathe([[0, -0.56], [0.56, -0.56], [0.595, -0.525], [0.595, 0.53], [0.56, 0.565], [0, 0.565]],
      new THREE.MeshStandardMaterial({ color: '#161617', roughness: 0.55, metalness: 0.3, bumpMap: bump, bumpScale: 0.6 }), cap);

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
        pos.set([0.26, 1.35, 0], i * 3);
        const s = 2.5 + Math.random() * 3.5;
        vel.set([s, s * (0.12 + (Math.random() - 0.5) * 0.45), s * (Math.random() - 0.5) * 0.4], i * 3);
        life[i] = 1;
      }
    };

    api.current = {
      spray: () => {
        sprayAt = now;
        notify.current?.();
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
      cap.position.set(-1.75 * open, 2.295 + 0.55 * Math.sin(open * Math.PI) - 0.25 * open, 0);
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
      mist.position.y = bottle.position.y + 0.87;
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
