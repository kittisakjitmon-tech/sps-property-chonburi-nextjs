'use client';

import { useEffect, useRef } from 'react';
import Link from 'next/link';
import { animate } from 'animejs';
import {
  AdditiveBlending,
  BoxGeometry,
  BufferGeometry,
  Color,
  CylinderGeometry,
  Float32BufferAttribute,
  HemisphereLight,
  IcosahedronGeometry,
  InstancedMesh,
  Matrix4,
  Mesh,
  MeshBasicMaterial,
  MeshStandardMaterial,
  NeutralToneMapping,
  PCFShadowMap,
  PerspectiveCamera,
  PlaneGeometry,
  Quaternion,
  Scene,
  SpotLight,
  Vector3,
  WebGLRenderer,
} from 'three';

/**
 * โมเดลโครงการ 3 มิติ (three.js) — หมู่บ้านจำลองแบบโมเดลกระดาษในเซลส์แกลเลอรี
 * - บ้านทุกหลังสร้างจากโค้ด (instanced) ไม่ต้องโหลดไฟล์โมเดล
 * - เลื่อนมาถึง บ้านค่อย ๆ ผุดขึ้นจากแปลง ไล่จากกลางวงไฟออกไป (anime.js)
 * - เลื่อนหน้าลงต่อ = เวลาเย็นลง กล้องหมุนช้า ๆ ไฟส่องหรี่ หน้าต่างทยอยเปิดไฟทีละบาน
 *   (ระยะเลื่อนวัดจากกล่อง [data-estate-track] ใน EstateStage)
 * - ขยับเมาส์ = มุมกล้องขยับตามเล็กน้อย
 * - วาดใหม่เฉพาะตอนมีอะไรเปลี่ยน หยุดเมื่อเลื่อนพ้นจอ และลดความละเอียดเองถ้าเครื่องวาดไม่ทัน
 */

export type EstatePin = { href: string; label: string; price: string };

const INK = 0x0a1b45;
const SLAB_H = 0.06;
const BLOCK_W = 10.6;
const BLOCK_D = 4.6;
const PITCH_X = 12;
const PITCH_Z = 6;
/** บ้านในรัศมีนี้จากกลางวงไฟจะมีแอนิเมชันผุดขึ้น ที่ไกลกว่านั้นอยู่ในเงามืดอยู่แล้ว */
const GROW_RADIUS = 19;
const SPOT_DAY = 5.2;
const SKY_DAY = 1.0;
const WINDOW_TINTS = [0xffd24a, 0xffc23a, 0xffe08a, 0xffb347];

type House = { x: number; z: number; w: number; d: number; h: number; roof: number; rot: number; side: boolean; g: number; dist: number };
type Win = { house: number; x: number; y: number; z: number; ry: number; on: number; tint: number };
type Tree = { x: number; z: number; s: number; g: number; dist: number };
type Slab = { x: number; z: number; park: boolean };

function seeded(seed: number) {
  let s = seed;
  return () => {
    s = (s + 0x6d2b79f5) | 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** วางผังหมู่บ้าน: ถนนตัดเป็นบล็อก แต่ละบล็อกมีบ้านสองแถวหันหลังชนกัน */
function buildEstate() {
  const rand = seeded(20261211);
  const houses: House[] = [];
  const trees: Tree[] = [];
  const slabs: Slab[] = [];
  const wins: Win[] = [];
  let pool = { x: 0, z: 0 };

  const addHouse = (h: Omit<House, 'g' | 'dist'>) => houses.push({ ...h, g: 1, dist: Math.hypot(h.x, h.z) });
  const addTree = (x: number, z: number, s: number) => trees.push({ x, z, s, g: 1, dist: Math.hypot(x, z) });

  for (let bx = -3; bx <= 3; bx++) {
    for (let bz = -4; bz <= 4; bz++) {
      const cx = bx * PITCH_X;
      const cz = bz * PITCH_Z;
      const isPark = bx === -1 && bz === 1;
      const isClub = bx === 0 && bz === -1;
      const isRow = !isPark && !isClub && (((bx * 2 + bz * 3) % 4) + 4) % 4 === 0;
      slabs.push({ x: cx, z: cz, park: isPark });

      if (isPark) {
        for (let i = 0; i < 20; i++) {
          addTree(cx + (rand() - 0.5) * (BLOCK_W - 1), cz + (rand() - 0.5) * (BLOCK_D - 0.8), 0.28 + rand() * 0.2);
        }
        continue;
      }
      if (isClub) {
        // สโมสร + สระว่ายน้ำ
        addHouse({ x: cx - 2.9, z: cz, w: 2.3, d: 3.4, h: 0.82, roof: 0.5, rot: Math.PI / 2, side: true });
        pool = { x: cx + 1.9, z: cz };
        for (let i = 0; i < 5; i++) addTree(cx + 4.6, cz - 1.7 + i * 0.85, 0.26 + rand() * 0.1);
        continue;
      }

      for (const side of [-1, 1]) {
        const rowZ = cz + side * 1.2;
        if (isRow) {
          // ทาวน์โฮม: ยูนิตติดกันทั้งแถว สันหลังคายาวตามถนน
          const n = 7;
          const unit = BLOCK_W / n;
          for (let i = 0; i < n; i++) {
            addHouse({
              x: cx - BLOCK_W / 2 + unit * (i + 0.5),
              z: rowZ + (i % 2 ? 0.07 : -0.07),
              w: 1.55,
              d: unit,
              h: 1.0 + (i % 2 ? 0.06 : 0),
              roof: 0.4,
              rot: Math.PI / 2,
              side: i === n - 1,
            });
          }
        } else {
          // บ้านเดี่ยว/บ้านแฝด: แปลงละหลัง สลับชั้นเดียวกับสองชั้น
          const n = 6;
          const lot = BLOCK_W / n;
          for (let i = 0; i < n; i++) {
            const x = cx - BLOCK_W / 2 + lot * (i + 0.5);
            if (rand() < 0.06) { addTree(x, rowZ, 0.34 + rand() * 0.12); continue; }
            const two = rand() < 0.62;
            addHouse({
              x: x + (rand() - 0.5) * 0.12,
              z: rowZ + (rand() - 0.5) * 0.2,
              w: 0.95 + rand() * 0.28,
              d: 1.1 + rand() * 0.3,
              h: two ? 0.98 + rand() * 0.12 : 0.56 + rand() * 0.08,
              roof: 0.34 + rand() * 0.16,
              rot: rand() < 0.5 ? 0 : Math.PI / 2,
              side: true,
            });
          }
        }
      }
      // ต้นไม้แนวหลังบ้าน
      for (let i = 1; i < 6; i++) {
        if (rand() < 0.42) addTree(cx - BLOCK_W / 2 + (BLOCK_W / 6) * i, cz + (rand() - 0.5) * 0.3, 0.24 + rand() * 0.14);
      }
    }
  }

  // หน้าต่าง: เฉพาะสองด้านที่หันเข้ากล้อง (+z และ +x)
  houses.forEach((h, index) => {
    const ex = h.rot ? h.d : h.w;
    const ez = h.rot ? h.w : h.d;
    const levels = h.h > 0.9 ? [0.3, 0.76] : [0.3];
    const cols = ex > 2.4 ? [-0.36, -0.12, 0.12, 0.36] : [-0.23, 0.23];
    const add = (x: number, y: number, z: number, ry: number) => wins.push({
      house: index, x, y, z, ry,
      on: rand() < 0.62 ? rand() * 0.85 : 2,
      tint: Math.floor(rand() * WINDOW_TINTS.length),
    });
    for (const y of levels) {
      for (const c of cols) add(c * ex, y, ez / 2 + 0.012, 0);
      if (h.side) for (const c of [-0.23, 0.23]) add(ex / 2 + 0.012, y, c * ez, Math.PI / 2);
    }
  });

  return { houses, trees, slabs, wins, pool };
}

/** หลังคาจั่ว: ปริซึมสามเหลี่ยม ฐานอยู่ที่ y=0 สันอยู่ที่ y=1 ยาวตามแกน z */
function roofGeometry() {
  const A = [-0.5, 0, -0.5], B = [0.5, 0, -0.5], C = [0, 1, -0.5];
  const D = [-0.5, 0, 0.5], E = [0.5, 0, 0.5], F = [0, 1, 0.5];
  const tris = [A, D, F, A, F, C, B, C, F, B, F, E, D, E, F, B, A, C];
  const geometry = new BufferGeometry();
  geometry.setAttribute('position', new Float32BufferAttribute(tris.flat(), 3));
  geometry.computeVertexNormals();
  return geometry;
}

const smooth = (a: number, b: number, x: number) => {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
};
const mix = (a: number, b: number, t: number) => a + (b - a) * t;

export default function EstateScene({ pins = [], onUnavailable }: { pins?: EstatePin[]; onUnavailable?: () => void }) {
  const hostRef = useRef<HTMLDivElement>(null);
  const pinsRef = useRef<HTMLDivElement>(null);
  const unavailableRef = useRef(onUnavailable);

  useEffect(() => {
    const host = hostRef.current;
    if (!host) return;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const coarse = window.matchMedia('(pointer: coarse)').matches;

    let renderer: WebGLRenderer;
    try {
      renderer = new WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
    } catch {
      unavailableRef.current?.(); // ไม่มี WebGL: EstateStage แสดงภาพนิ่งแทน
      return;
    }
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, coarse ? 1.5 : 2));
    renderer.setClearColor(INK, 1);
    renderer.toneMapping = NeutralToneMapping;
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = PCFShadowMap;
    const canvas = renderer.domElement;
    canvas.setAttribute('aria-hidden', 'true');
    canvas.style.cssText = 'display:block;width:100%;height:100%;opacity:0;transition:opacity .6s ease-out';
    host.appendChild(canvas);

    const scene = new Scene();
    const camera = new PerspectiveCamera(20, 1, 1, 320);
    const estate = buildEstate();
    const disposables: { dispose: () => void }[] = [];
    const keep = <T extends { dispose: () => void }>(item: T) => { disposables.push(item); return item; };

    // ── แสง: สปอตไลต์ส่องโมเดลในห้องมืด + แสงฟ้าจาง ๆ ──
    const sky = new HemisphereLight(0x7f9cf0, 0x1a2f66, SKY_DAY);
    scene.add(sky);
    const spot = new SpotLight(0xfff0dc, SPOT_DAY, 0, 0.52, 1, 0);
    spot.position.set(-16, 18, 13);
    spot.target.position.set(0, 0, 0);
    spot.castShadow = true;
    spot.shadow.mapSize.setScalar(coarse ? 1024 : 2048);
    spot.shadow.camera.near = 6;
    spot.shadow.camera.far = 70;
    spot.shadow.bias = -0.0008;
    spot.shadow.normalBias = 0.05;
    spot.shadow.radius = 3.5;
    scene.add(spot, spot.target);
    const dayLight = new Color(0xfff0dc);
    const duskLight = new Color(0x8fa8ff);

    // ── พื้นถนน แปลงที่ดิน สระ ──
    const ground = new Mesh(
      keep(new PlaneGeometry(400, 400)),
      keep(new MeshStandardMaterial({ color: 0x8f9dbd, roughness: 1 })),
    );
    ground.rotation.x = -Math.PI / 2;
    ground.receiveShadow = true;
    scene.add(ground);

    const m4 = new Matrix4();
    const pos = new Vector3();
    const quat = new Quaternion();
    const scale = new Vector3();
    const up = new Vector3(0, 1, 0);
    const color = new Color();

    const slabMesh = new InstancedMesh(
      keep(new BoxGeometry(1, SLAB_H, 1).translate(0, SLAB_H / 2, 0)),
      keep(new MeshStandardMaterial({ color: 0xffffff, roughness: 1 })),
      estate.slabs.length,
    );
    estate.slabs.forEach((slab, i) => {
      m4.compose(pos.set(slab.x, 0, slab.z), quat.identity(), scale.set(BLOCK_W, 1, BLOCK_D));
      slabMesh.setMatrixAt(i, m4);
      slabMesh.setColorAt(i, color.set(slab.park ? 0xc2d0d6 : 0xd3dbea));
    });
    slabMesh.receiveShadow = true;
    scene.add(slabMesh);

    const poolMaterial = keep(new MeshStandardMaterial({ color: 0x2a55c0, roughness: 0.25, emissive: 0x2f6bff, emissiveIntensity: 0 }));
    const pool = new Mesh(keep(new BoxGeometry(4.4, 0.02, 2.1)), poolMaterial);
    pool.position.set(estate.pool.x, SLAB_H + 0.012, estate.pool.z);
    pool.receiveShadow = true;
    scene.add(pool);

    // ── บ้าน หลังคา หน้าต่าง ต้นไม้ (instanced) ──
    const wall = keep(new MeshStandardMaterial({ color: 0xf5f7fb, roughness: 0.92 }));
    const roofing = keep(new MeshStandardMaterial({ color: 0xe4e9f2, roughness: 0.85 }));
    const bodyMesh = new InstancedMesh(keep(new BoxGeometry(1, 1, 1).translate(0, 0.5, 0)), wall, estate.houses.length);
    const roofMesh = new InstancedMesh(keep(roofGeometry()), roofing, estate.houses.length);
    bodyMesh.castShadow = bodyMesh.receiveShadow = true;
    roofMesh.castShadow = roofMesh.receiveShadow = true;

    const glassMesh = new InstancedMesh(
      keep(new PlaneGeometry(1, 1)),
      keep(new MeshStandardMaterial({ color: 0x8795b6, roughness: 0.35 })),
      estate.wins.length,
    );
    const glowMesh = new InstancedMesh(
      keep(new PlaneGeometry(1, 1).translate(0, 0, 0.004)),
      keep(new MeshBasicMaterial({ color: 0xffffff, blending: AdditiveBlending, depthWrite: false, toneMapped: false })),
      estate.wins.length,
    );
    const tints = WINDOW_TINTS.map((hex) => new Color(hex));

    const crownMesh = new InstancedMesh(
      keep(new IcosahedronGeometry(1, 1)),
      keep(new MeshStandardMaterial({ color: 0xc3cedf, roughness: 1, flatShading: true })),
      estate.trees.length,
    );
    const trunkMesh = new InstancedMesh(
      keep(new CylinderGeometry(0.035, 0.035, 1, 5).translate(0, 0.5, 0)),
      keep(new MeshStandardMaterial({ color: 0xaab6cc, roughness: 1 })),
      estate.trees.length,
    );
    crownMesh.castShadow = trunkMesh.castShadow = true;
    // กล่องขอบเขตของ instance เปลี่ยนตามแอนิเมชัน จึงไม่ตัดทิ้งตามมุมกล้อง
    [bodyMesh, roofMesh, glassMesh, glowMesh, crownMesh, trunkMesh].forEach((mesh) => { mesh.frustumCulled = false; });
    scene.add(bodyMesh, roofMesh, glassMesh, glowMesh, crownMesh, trunkMesh);

    const writeGeometry = () => {
      estate.houses.forEach((h, i) => {
        const g = Math.max(h.g, 0.0001);
        quat.setFromAxisAngle(up, h.rot);
        m4.compose(pos.set(h.x, SLAB_H, h.z), quat, scale.set(h.w, h.h * g, h.d));
        bodyMesh.setMatrixAt(i, m4);
        m4.compose(pos.set(h.x, SLAB_H + h.h * g, h.z), quat, scale.set(h.w * 1.14, h.roof * g, h.d * 1.1));
        roofMesh.setMatrixAt(i, m4);
      });
      estate.wins.forEach((w, i) => {
        const h = estate.houses[w.house];
        const g = h.g < 0.05 ? 0 : h.g;
        quat.setFromAxisAngle(up, w.ry);
        m4.compose(pos.set(h.x + w.x, SLAB_H + w.y * g, h.z + w.z), quat, scale.set(0.2 * g, 0.24 * g, 1));
        glassMesh.setMatrixAt(i, m4);
        glowMesh.setMatrixAt(i, m4);
      });
      estate.trees.forEach((t, i) => {
        const g = Math.max(t.g, 0.0001);
        const s = t.s * g;
        m4.compose(pos.set(t.x, SLAB_H + t.s * 1.5 * g, t.z), quat.identity(), scale.set(s, s * 1.15, s));
        crownMesh.setMatrixAt(i, m4);
        m4.compose(pos.set(t.x, SLAB_H, t.z), quat.identity(), scale.set(g, t.s * 1.2 * g, g));
        trunkMesh.setMatrixAt(i, m4);
      });
      [bodyMesh, roofMesh, glassMesh, glowMesh, crownMesh, trunkMesh].forEach((mesh) => { mesh.instanceMatrix.needsUpdate = true; });
    };

    const litWindows = estate.wins.map((w, i) => ({ ...w, i })).filter((w) => w.on < 2);
    let paintedNight = -1;
    const writeWindows = (night: number) => {
      if (Math.abs(night - paintedNight) < 0.002) return;
      paintedNight = night;
      if (!glowMesh.instanceColor) {
        color.set(0x000000);
        for (let i = 0; i < estate.wins.length; i++) glowMesh.setColorAt(i, color);
      }
      for (const w of litWindows) {
        glowMesh.setColorAt(w.i, color.copy(tints[w.tint]).multiplyScalar(smooth(w.on, w.on + 0.1, night)));
      }
      glowMesh.instanceColor!.needsUpdate = true;
    };

    // ── หมุดทรัพย์จริง: ปักบนบ้านสองชั้นใกล้จุดที่กำหนด ──
    const pinEls = Array.from(pinsRef.current?.querySelectorAll<HTMLElement>('[data-pin]') ?? []);
    const pinSpots = [[-3.5, -4.2], [3.6, -5], [2.1, 0.2]];
    const pinHouses = pinEls.map((_, i) => {
      const [px, pz] = pinSpots[i % pinSpots.length];
      return estate.houses
        .filter((h) => h.h > 0.9)
        .reduce((best, h) => (Math.hypot(h.x - px, h.z - pz) < Math.hypot(best.x - px, best.z - pz) ? h : best));
    });

    // ── กล้อง ──
    const track = host.closest<HTMLElement>('[data-estate-track]') ?? host;
    let width = 1;
    let height = 1;
    const view = { az: 0.7, el: 0.64, dist: 50 };
    const pointer = { x: 0, y: 0, cx: 0, cy: 0 };
    const scroll = { target: 0, current: 0 };
    let dirtyGeometry = true;
    let needsRender = true;
    let growth: { cancel: () => void } | undefined;

    const resize = () => {
      width = Math.max(1, host.clientWidth);
      height = Math.max(1, host.clientHeight);
      renderer.setSize(width, height, false);
      camera.aspect = width / height;
      const wide = width >= 1024;
      // จอกว้าง: ดันโมเดลไปทางขวาให้พื้นที่หัวข้อ, จอแคบ: ดันลงใต้หัวข้อ
      if (wide) {
        view.dist = 50;
        camera.setViewOffset(width, height, -0.19 * width, -0.02 * height, width, height);
      } else {
        // จอแคบ: ถอยกล้องให้เห็นผังกว้างพอ (17–25 หน่วยตามความกว้างจอ) แล้ววางวงไฟไว้ใต้หัวข้อ
        const unitsWide = 17 + ((width - 375) / 650) * 8;
        view.dist = unitsWide / (2 * Math.tan((camera.fov * Math.PI) / 360) * camera.aspect);
        camera.setViewOffset(width, height, 0, 0.04 * height, width, height);
      }
      camera.updateProjectionMatrix();
      needsRender = true;
    };

    const placeCamera = () => {
      const p = scroll.current;
      const az = view.az - 0.2 + p * 0.42 + pointer.cx * 0.06;
      const el = view.el - p * 0.1 - pointer.cy * 0.025;
      const dist = view.dist * (1.04 - p * 0.1);
      camera.position.set(dist * Math.cos(el) * Math.sin(az), dist * Math.sin(el), dist * Math.cos(el) * Math.cos(az));
      camera.lookAt(0, 0.4, 0);
      camera.updateMatrixWorld();
    };

    const placePins = () => {
      pinEls.forEach((el, i) => {
        const h = pinHouses[i];
        pos.set(h.x, SLAB_H + (h.h + h.roof) * h.g + 0.1, h.z).project(camera);
        const x = (pos.x * 0.5 + 0.5) * width;
        const y = (-pos.y * 0.5 + 0.5) * height;
        el.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0)`;
      });
    };

    const render = () => {
      const night = smooth(0.08, 0.78, scroll.current);
      spot.intensity = mix(SPOT_DAY, 0.55, night);
      spot.color.copy(dayLight).lerp(duskLight, night);
      sky.intensity = mix(SKY_DAY, 0.85, night);
      poolMaterial.emissiveIntensity = night * 0.9;
      writeWindows(night);
      if (dirtyGeometry) { writeGeometry(); dirtyGeometry = false; }
      placeCamera();
      renderer.render(scene, camera);
      placePins();
    };

    let raf = 0;
    let ready = false;
    let visible = false;
    // วัดความลื่นระหว่างบ้านผุด ถ้าเฉลี่ยช้ากว่า ~30 เฟรม/วินาที ลดความละเอียดลง
    const pace = { last: 0, total: 0, frames: 0 };
    const checkPace = (now: number) => {
      const delta = now - pace.last;
      pace.last = now;
      if (delta > 250) return;
      pace.total += delta;
      if (++pace.frames < 24) return;
      if (pace.total / pace.frames > 33 && renderer.getPixelRatio() > 1) {
        renderer.setPixelRatio(1);
        resize();
      }
      pace.total = pace.frames = 0;
    };
    const frame = (now: number) => {
      raf = 0;
      if (growth) checkPace(now);
      const dp = scroll.target - scroll.current;
      const dx = pointer.x - pointer.cx;
      const dy = pointer.y - pointer.cy;
      const moving = Math.abs(dp) > 0.0004 || Math.abs(dx) > 0.0004 || Math.abs(dy) > 0.0004;
      if (moving) {
        scroll.current += reduced ? dp : dp * 0.12;
        pointer.cx += dx * 0.06;
        pointer.cy += dy * 0.06;
      }
      if (moving || needsRender || growth) {
        needsRender = false;
        render();
      }
      if (visible && (moving || growth)) raf = requestAnimationFrame(frame);
    };
    const wake = () => { if (!raf && visible && ready) raf = requestAnimationFrame(frame); };

    const onScroll = () => {
      const box = track.getBoundingClientRect();
      const travel = Math.max(1, box.height - height);
      scroll.target = Math.min(1, Math.max(0, (host.getBoundingClientRect().top - box.top) / travel));
      wake();
    };
    const onPointer = (event: PointerEvent) => {
      if (reduced || event.pointerType === 'touch') return;
      pointer.x = (event.clientX / window.innerWidth) * 2 - 1;
      pointer.y = (event.clientY / window.innerHeight) * 2 - 1;
      wake();
    };

    const resizeObserver = new ResizeObserver(() => { resize(); wake(); });
    resizeObserver.observe(host);
    // เข้าจอ = เริ่มวาด, เห็นเกินหนึ่งในสี่ของฉาก = เริ่มผุดบ้าน
    const viewObserver = new IntersectionObserver((entries) => {
      const entry = entries[entries.length - 1];
      visible = entry.isIntersecting;
      if (!visible) return;
      needsRender = true;
      onScroll();
      if (entry.intersectionRatio >= 0.25) startIntro();
    }, { threshold: [0, 0.25] });
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('pointermove', onPointer, { passive: true });

    // ── เปิดตัว: บ้านผุดขึ้นจากแปลง ไล่จากกลางวงไฟออกไป ──
    const growing = [...estate.houses, ...estate.trees].filter((item) => item.dist < GROW_RADIUS);
    let introGuard: number | undefined;
    let introStarted = false;
    const finishIntro = () => {
      growth = undefined;
      window.clearTimeout(introGuard);
      growing.forEach((item) => { item.g = 1; });
      dirtyGeometry = true;
      needsRender = true;
      if (pinsRef.current) pinsRef.current.style.opacity = '1';
      wake();
      // โมเดลนิ่งแล้ว แผนที่เงาไม่ต้องคำนวณซ้ำทุกเฟรม
      requestAnimationFrame(() => { renderer.shadowMap.autoUpdate = false; renderer.shadowMap.needsUpdate = true; });
    };
    const startIntro = () => {
      if (introStarted || !ready) return;
      introStarted = true;
      if (reduced) { finishIntro(); return; }
      growth = animate(growing, {
        g: 1,
        duration: 1000,
        delay: (target: unknown) => 80 + (target as House).dist * 52,
        ease: 'outBack(1.2)',
        onUpdate: () => { dirtyGeometry = true; },
        onComplete: finishIntro,
      });
      // กันโมเดลค้างครึ่งทางถ้าแท็บถูกพักระหว่างเล่น
      introGuard = window.setTimeout(() => { if (growth) { growth.cancel(); finishIntro(); } }, 4500);
      wake();
    };
    if (!reduced) growing.forEach((item) => { item.g = 0; });

    let disposed = false;
    resize();
    onScroll();
    scroll.current = scroll.target;
    // เตรียม shader นอกเธรดหลักก่อนวาดเฟรมแรก การเลื่อนหน้าจึงไม่สะดุด
    renderer.compileAsync(scene, camera).catch(() => undefined).then(() => {
      if (disposed) return;
      ready = true;
      canvas.style.opacity = '1';
      viewObserver.observe(host);
    });

    return () => {
      disposed = true;
      window.clearTimeout(introGuard);
      growth?.cancel();
      if (raf) cancelAnimationFrame(raf);
      resizeObserver.disconnect();
      viewObserver.disconnect();
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('pointermove', onPointer);
      disposables.forEach((item) => item.dispose());
      spot.shadow.map?.dispose();
      renderer.dispose();
      canvas.remove();
    };
  }, []);

  return (
    <div className="absolute inset-0">
      <div ref={hostRef} className="absolute inset-0" aria-hidden="true" />
      {pins.length > 0 && (
        <div ref={pinsRef} className="pointer-events-none absolute inset-0 z-[2] hidden opacity-0 transition-opacity duration-700 lg:block">
          {pins.map((pin) => (
            <div key={pin.href} data-pin className="absolute left-0 top-0 will-change-transform">
              <Link
                href={pin.href}
                className="estate-pin pointer-events-auto absolute bottom-0 left-0 flex -translate-x-1/2 flex-col items-center text-white no-underline"
              >
                <span className="estate-pin-tag flex flex-col whitespace-nowrap rounded-[12px] bg-ink px-3.5 py-2 shadow-[0_6px_18px_rgba(4,12,36,0.45)]">
                  <span className="text-[12px] leading-snug text-[#B9C7EA]">{pin.label}</span>
                  <span className="text-[15px] font-semibold leading-snug tabular-nums">{pin.price}</span>
                </span>
                <span className="h-9 w-px bg-ink" aria-hidden="true" />
                <span className="h-1.5 w-1.5 rounded-full bg-ink" aria-hidden="true" />
              </Link>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
