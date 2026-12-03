// 生き物の3Dモデル。glb を読み込むか、three.js の基本図形でトゥーン調に組み立てる。
// どのモデルも「y が上・+z が正面・高さ 1・足元 y=0」に正規化して返す。
// 返す Object3D の userData.idle(t) を毎フレーム呼ぶと待機中の小さな動きをする。
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';

const INK = 0x2a1f17;

let gradient;
function gradientMap() {
  if (gradient) return gradient;
  const data = new Uint8Array([90, 90, 90, 255, 175, 175, 175, 255, 255, 255, 255, 255]);
  gradient = new THREE.DataTexture(data, 3, 1, THREE.RGBAFormat);
  gradient.minFilter = gradient.magFilter = THREE.NearestFilter;
  gradient.needsUpdate = true;
  return gradient;
}

const outlineMat = new THREE.MeshBasicMaterial({ color: INK, side: THREE.BackSide });

/** トゥーン調のメッシュ＋輪郭線（裏面を少し大きくした黒いメッシュ） */
function part(geo, color, { outline = 0.06, emissive = 0 } = {}) {
  const mesh = new THREE.Mesh(geo, new THREE.MeshToonMaterial({ color, gradientMap: gradientMap(), emissive }));
  if (outline) {
    geo.computeBoundingSphere();
    const r = geo.boundingSphere.radius || 1;
    const line = new THREE.Mesh(geo, outlineMat);
    line.scale.setScalar(1 + outline / r);
    line.position.copy(geo.boundingSphere.center).multiplyScalar(-(outline / r));
    mesh.add(line);
  }
  return mesh;
}
const sphere = (r, w = 32, h = 20) => new THREE.SphereGeometry(r, w, h);
function at(obj, x, y, z, sx = 1, sy = sx, sz = sx) { obj.position.set(x, y, z); obj.scale.set(sx, sy, sz); return obj; }

/** 白目＋黒目＋ハイライトの目 */
function eye(r = 0.12) {
  const g = new THREE.Group();
  g.add(part(sphere(r), 0xffffff, { outline: 0.025 }));
  g.add(at(part(sphere(r * 0.6), INK, { outline: 0 }), 0, 0, r * 0.55));
  g.add(at(new THREE.Mesh(sphere(r * 0.2, 12, 8), new THREE.MeshBasicMaterial({ color: 0xffffff })), r * 0.18, r * 0.22, r * 0.98));
  return g;
}
const cheek = () => new THREE.Mesh(sphere(0.07, 16, 10), new THREE.MeshBasicMaterial({ color: 0xff8fb4, transparent: true, opacity: 0.85 }));

const BUILDERS = {
  frog() {
    const g = new THREE.Group();
    const body = at(part(sphere(0.5), 0x5fd068), 0, 0.42, 0, 1, 0.78, 0.92);
    const belly = at(part(sphere(0.38), 0xfff1a8, { outline: 0 }), 0, 0.34, 0.2, 1, 0.75, 0.7);
    const throat = at(part(sphere(0.16), 0xfff1a8, { outline: 0.02 }), 0, 0.3, 0.42, 1, 0.8, 0.8);
    g.add(body, belly, throat);
    for (const s of [-1, 1]) {
      g.add(at(part(sphere(0.17), 0x5fd068), s * 0.24, 0.76, 0.12));
      g.add(at(eye(0.12), s * 0.24, 0.8, 0.22));
      g.add(at(part(sphere(0.2), 0x4cbf57), s * 0.42, 0.14, 0.12, 1, 0.45, 1.3));
      g.add(at(part(sphere(0.13), 0x4cbf57), s * 0.24, 0.07, 0.38, 1.2, 0.4, 1));
      g.add(at(cheek(), s * 0.36, 0.52, 0.36));
    }
    const mouth = new THREE.Mesh(new THREE.TorusGeometry(0.2, 0.022, 8, 24, Math.PI), new THREE.MeshBasicMaterial({ color: INK }));
    mouth.rotation.z = Math.PI; g.add(at(mouth, 0, 0.56, 0.44));
    g.userData.idle = t => { const k = 1 + Math.max(0, Math.sin(t * 5)) * 0.35; throat.scale.set(k, 0.8 * k, 0.8 * k); };
    return g;
  },

  butterfly() {
    const g = new THREE.Group();
    const body = new THREE.Group(); g.add(body);
    body.add(at(part(new THREE.CapsuleGeometry(0.07, 0.5, 6, 16), 0x3a2a1f), 0, 0.55, 0));
    body.children[0].rotation.x = Math.PI / 2.2;
    body.add(at(part(sphere(0.1), 0x3a2a1f), 0, 0.62, 0.3));
    for (const s of [-1, 1]) {
      body.add(at(eye(0.05), s * 0.06, 0.67, 0.37));
      const ant = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.3), new THREE.MeshBasicMaterial({ color: INK }));
      ant.rotation.set(0.6, 0, -s * 0.4); body.add(at(ant, s * 0.07, 0.8, 0.42));
      body.add(at(part(sphere(0.035), 0xff5c8a, { outline: 0.01 }), s * 0.13, 0.93, 0.52));
    }
    const wingShape = (w, h) => { const sh = new THREE.Shape(); sh.moveTo(0, 0); sh.bezierCurveTo(w * 0.3, h, w, h * 1.1, w, h * 0.4); sh.bezierCurveTo(w, 0, w * 0.4, -h * 0.1, 0, 0); return sh; };
    const extrude = sh => new THREE.ExtrudeGeometry(sh, { depth: 0.02, bevelEnabled: false, curveSegments: 20 });
    const wings = [];
    for (const s of [-1, 1]) {
      const pivot = new THREE.Group(); pivot.position.set(0, 0.56, 0.05); g.add(pivot); wings.push([pivot, s]);
      const up = part(extrude(wingShape(0.72, 0.62)), 0xffb02e, { outline: 0.02 });
      up.rotation.set(-Math.PI / 2, 0, 0); up.scale.x = s; up.position.z = 0.05; pivot.add(up);
      const low = part(extrude(wingShape(0.5, -0.46)), 0xff5c8a, { outline: 0.02 });
      low.rotation.set(-Math.PI / 2, 0, 0); low.scale.x = s; low.position.z = -0.02; pivot.add(low);
      pivot.add(at(part(new THREE.CylinderGeometry(0.07, 0.07, 0.03, 20), 0xffffff, { outline: 0.012 }), s * 0.46, 0.03, -0.24));
      pivot.add(at(part(new THREE.CylinderGeometry(0.05, 0.05, 0.03, 20), 0xffd23f, { outline: 0.012 }), s * 0.26, 0.03, 0.24));
    }
    g.userData.idle = t => {
      const a = Math.sin(t * 9) * 0.6 + 0.25;
      for (const [p, s] of wings) p.rotation.z = s * a;
      g.position.y = 0.06 + Math.sin(t * 2.4) * 0.05;
    };
    return g;
  },

  snail() {
    const g = new THREE.Group();
    const foot = at(part(new THREE.CapsuleGeometry(0.16, 0.85, 8, 20), 0xffe08a), 0, 0.14, 0.05, 1, 0.7, 1);
    foot.rotation.x = Math.PI / 2; g.add(foot);
    const head = at(part(sphere(0.2), 0xffe08a), 0, 0.3, 0.5);
    g.add(head);
    const stalks = [];
    for (const s of [-1, 1]) {
      const st = new THREE.Group(); st.position.set(s * 0.09, 0.42, 0.55); st.rotation.set(0.35, 0, -s * 0.25); g.add(st); stalks.push(st);
      st.add(at(part(new THREE.CylinderGeometry(0.035, 0.045, 0.32, 12), 0xffe08a, { outline: 0.015 }), 0, 0.16, 0));
      st.add(at(eye(0.065), 0, 0.34, 0.02));
      g.add(at(cheek(), s * 0.15, 0.28, 0.66));
    }
    // 渦巻きのから：対数らせんに沿って小さくなる球を並べる
    const shell = new THREE.Group(); shell.position.set(0, 0.62, -0.1); g.add(shell);
    const N = 26;
    for (let i = 0; i < N; i++) {
      const k = i / N, ang = k * Math.PI * 3.2, r = 0.34 * Math.exp(-1.25 * k * 3.2 / Math.PI) ;
      const sr = 0.24 * (1 - k * 0.78);
      const c = i % 3 === 0 ? 0x9a6233 : 0xc98a4b;
      shell.add(at(part(sphere(sr, 20, 14), c, { outline: 0.03 }), 0, Math.cos(ang) * r, Math.sin(ang) * r));
    }
    shell.scale.setScalar(0.85);
    g.rotation.y = -0.75; // 斜め向きにして渦巻きが見えるようにする
    g.userData.idle = t => { const k = 1 + Math.sin(t * 2.2) * 0.18; for (const st of stalks) st.scale.y = k; };
    return g;
  },

  bird() {
    const g = new THREE.Group();
    const top = new THREE.Group(); g.add(top);
    top.add(at(part(sphere(0.42), 0x4fb3ff), 0, 0.5, 0, 1, 0.95, 1));
    top.add(at(part(sphere(0.3), 0xffffff, { outline: 0 }), 0, 0.4, 0.2, 1, 0.9, 0.7));
    const beak = part(new THREE.ConeGeometry(0.08, 0.2, 16), 0xffb02e, { outline: 0.015 });
    beak.rotation.x = Math.PI / 2; top.add(at(beak, 0, 0.56, 0.47));
    const tuft = part(new THREE.ConeGeometry(0.05, 0.18, 10), 0x2a8fe0, { outline: 0.012 });
    tuft.rotation.x = -0.4; top.add(at(tuft, 0, 0.95, 0.02));
    for (const s of [-1, 1]) {
      top.add(at(eye(0.085), s * 0.17, 0.65, 0.34));
      top.add(at(cheek(), s * 0.26, 0.5, 0.33));
      const w = at(part(sphere(0.2), 0x2a8fe0), s * 0.38, 0.45, -0.04, 0.4, 0.8, 1.1); w.rotation.z = s * 0.3; top.add(w);
      const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.14), new THREE.MeshBasicMaterial({ color: 0xff9f43 }));
      g.add(at(leg, s * 0.12, 0.07, 0.05));
      g.add(at(part(sphere(0.05), 0xff9f43, { outline: 0.01 }), s * 0.12, 0.01, 0.1, 1, 0.4, 1.5));
    }
    const tail = part(new THREE.ConeGeometry(0.14, 0.32, 12), 0x2a8fe0, { outline: 0.02 });
    tail.rotation.x = -Math.PI / 2 - 0.5; top.add(at(tail, 0, 0.52, -0.46));
    g.userData.idle = t => { top.rotation.z = Math.sin(t * 1.6) * 0.18; top.position.y = Math.abs(Math.sin(t * 3)) * 0.04; };
    return g;
  },

  turtle() {
    const g = new THREE.Group();
    const shellGeo = new THREE.SphereGeometry(0.5, 32, 16, 0, Math.PI * 2, 0, Math.PI / 2);
    const shell = at(part(shellGeo, 0x3fae8a), 0, 0.14, 0, 1, 0.75, 1.1);
    g.add(shell);
    g.add(at(part(new THREE.CylinderGeometry(0.52, 0.5, 0.08, 32), 0xfff1a8, { outline: 0.02 }), 0, 0.14, 0, 1, 1, 1.1));
    // こうらの模様（六角形のプレート）
    const plate = (x, y, z, rx, ry, s) => { const p = part(new THREE.CylinderGeometry(0.12 * s, 0.12 * s, 0.03, 6), 0x7fd3a8, { outline: 0.015 }); p.position.set(x, y, z); p.rotation.set(rx, 0, ry); g.add(p); };
    plate(0, 0.52, 0, 0, 0, 1.2);
    for (let i = 0; i < 6; i++) { const a = i / 6 * Math.PI * 2; plate(Math.sin(a) * 0.3, 0.42, Math.cos(a) * 0.33, Math.cos(a) * 0.7, -Math.sin(a) * 0.7, 0.9); }
    const neck = new THREE.Group(); neck.position.set(0, 0.2, 0.5); g.add(neck);
    neck.add(at(part(sphere(0.18), 0x9be06b), 0, 0.08, 0.12, 1, 0.9, 1.1));
    for (const s of [-1, 1]) {
      neck.add(at(eye(0.06), s * 0.08, 0.16, 0.26));
      neck.add(at(cheek(), s * 0.12, 0.06, 0.25));
      g.add(at(part(sphere(0.12), 0x9be06b), s * 0.36, 0.08, 0.32, 1, 0.55, 1.2));
      g.add(at(part(sphere(0.12), 0x9be06b), s * 0.36, 0.08, -0.32, 1, 0.55, 1.2));
    }
    const tail = part(new THREE.ConeGeometry(0.05, 0.15, 10), 0x9be06b, { outline: 0.01 });
    tail.rotation.x = -Math.PI / 2; g.add(at(tail, 0, 0.12, -0.6));
    g.userData.idle = t => { const k = (Math.sin(t * 1.4) + 1) / 2; neck.position.z = 0.42 + k * 0.12; neck.rotation.y = Math.sin(t * 0.9) * 0.3; };
    return g;
  },
};

/** 高さ1・足元0・中心x/z=0 に正規化したグループで包む */
function normalize(obj) {
  obj.updateMatrixWorld(true);
  const box = new THREE.Box3().setFromObject(obj);
  const size = box.getSize(new THREE.Vector3());
  const s = 1 / Math.max(size.y, size.x, size.z, 1e-6);
  const c = box.getCenter(new THREE.Vector3());
  const inner = new THREE.Group();
  inner.add(obj);
  obj.position.set(-c.x, -box.min.y, -c.z).add(obj.position);
  const wrap = new THREE.Group();
  inner.scale.setScalar(s);
  wrap.add(inner);
  wrap.userData.idle = obj.userData.idle || (() => {});
  return wrap;
}

const gltfCache = new Map();

/** @param {{type:'glb',src:string}|{type:'proc',build:string}} model @param {string} baseUrl */
export async function buildModel(model, baseUrl = '') {
  if (model.type === 'glb') {
    const url = baseUrl + model.src;
    if (!gltfCache.has(url)) gltfCache.set(url, new GLTFLoader().loadAsync(url));
    const gltf = await gltfCache.get(url);
    const obj = gltf.scene.clone(true);
    const g = new THREE.Group(); g.add(obj);
    g.userData.idle = t => { obj.rotation.y = Math.sin(t * 1.2) * 0.35; obj.position.y = Math.abs(Math.sin(t * 2.4)) * 0.03; };
    return normalize(g);
  }
  const build = BUILDERS[model.build];
  if (!build) throw new Error(`unknown model builder: ${model.build}`);
  return normalize(build());
}

export const MODEL_BUILDERS = Object.keys(BUILDERS);
