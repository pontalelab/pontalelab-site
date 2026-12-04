// MindAR（画像認識）＋ three.js のラッパー。
// 重いライブラリは start() の中で読み込む（読み込み失敗を onError('load-failed') で知らせるため）。
import { CREATURES } from './creatures.js';

const LOAD_TIMEOUT_MS = 20000;
const CREATURE_SIZE = 0.45; // カード幅に対する生き物の大きさ（いちばん長い辺）

/**
 * @param {HTMLElement} container
 * @param {{onFound(i:number):void, onError(kind:'camera-denied'|'no-camera'|'load-failed'):void, baseUrl?:string}} opts
 */
export function createAR(container, { onFound, onError, baseUrl = '' }) {
  let THREE, buildModel, mindar = null, running = false, starting = null;
  const slots = new Map(); // cardIndex -> { holder, model, anim }
  let cast = CREATURES.slice(0, 6).map((_, i) => i); // cast[カード番号] = 生き物の番号
  const effects = [];
  let clock;

  async function loadLibs() {
    [THREE, { buildModel }] = await Promise.all([import('three'), import('./models.js')]);
    const { MindARThree } = await import('../lib/mindar-image-three.prod.js');
    return MindARThree;
  }

  function setup(MindARThree) {
    mindar = new MindARThree({
      container, imageTargetSrc: baseUrl + 'assets/targets.mind', maxTrack: 1,
      uiLoading: 'no', uiScanning: 'no', uiError: 'no',
      filterMinCF: 0.0001, filterBeta: 0.001, missTolerance: 8, warmupTolerance: 3,
    });
    const { scene, renderer } = mindar;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    scene.add(new THREE.HemisphereLight(0xffffff, 0x8a7a66, 2.2));
    const sun = new THREE.DirectionalLight(0xffffff, 2.2); sun.position.set(0.5, 1, 2); scene.add(sun);
    for (let i = 0; i < 6; i++) {
      const anchor = mindar.addAnchor(i);
      // カード面は XY、手前が +z。生き物は y が上なので x 軸で 90° 起こす
      const holder = new THREE.Group();
      holder.rotation.x = Math.PI / 2;
      holder.visible = false;
      anchor.group.add(holder);
      slots.set(i, { holder, model: null, anim: null, anchor });
      anchor.onTargetFound = () => onFound(i);
    }
    clock = new THREE.Clock();
    renderer.setAnimationLoop(tick);
  }

  async function ensureModel(i) {
    const slot = slots.get(i);
    if (!slot.model) {
      const creature = CREATURES[cast[i]];
      const p = buildModel(creature.model, baseUrl).then(m => {
        m.scale.setScalar(CREATURE_SIZE);
        m.userData.creatureId = creature.id;
        if (slot.model === p) slot.holder.add(m); // setCast で入れかわっていたら捨てる
        return m;
      });
      slot.model = p;
    }
    return slot.model;
  }

  function burst(holder) {
    const geo = new THREE.OctahedronGeometry(0.03);
    const colors = [0xffd23f, 0xff5c8a, 0x5cc8ff, 0xffffff, 0x7fe087];
    for (let k = 0; k < 16; k++) {
      const m = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ color: colors[k % colors.length], transparent: true }));
      const a = (k / 16) * Math.PI * 2;
      m.userData.v = new THREE.Vector3(Math.cos(a) * 0.6, 0.6 + Math.random() * 0.6, Math.sin(a) * 0.6);
      m.position.set(0, 0.1, 0);
      holder.add(m);
      effects.push({ mesh: m, t: 0, holder });
    }
  }

  function tick() {
    const dt = Math.min(clock.getDelta(), 0.05), t = clock.elapsedTime;
    for (const slot of slots.values()) {
      const m = slot.ready;
      if (!m) continue;
      m.userData.idle(t);
      if (slot.anim) {
        slot.anim.t += dt;
        const p = Math.min(slot.anim.t / slot.anim.dur, 1);
        slot.anim.fn(m, p);
        if (p >= 1) slot.anim = null;
      }
    }
    for (let k = effects.length - 1; k >= 0; k--) {
      const e = effects[k]; e.t += dt;
      e.mesh.position.addScaledVector(e.mesh.userData.v, dt);
      e.mesh.userData.v.y -= 1.6 * dt;
      e.mesh.rotation.x += dt * 8; e.mesh.rotation.y += dt * 6;
      e.mesh.material.opacity = Math.max(0, 1 - e.t / 0.9);
      if (e.t > 0.9) { e.holder.remove(e.mesh); e.mesh.material.dispose(); effects.splice(k, 1); }
    }
    mindar.renderer.render(mindar.scene, mindar.camera);
  }

  const POP = (m, p) => {
    const e = p < 0.6 ? p / 0.6 : 1;
    const s = p < 0.6 ? 1.2 * (1 - Math.pow(1 - e, 3)) : 1.2 - 0.2 * ((p - 0.6) / 0.4);
    m.scale.setScalar(CREATURE_SIZE * s);
    m.position.y = Math.sin(Math.min(p / 0.7, 1) * Math.PI) * 0.15;
    m.rotation.y = Math.PI * 2 * (1 - Math.pow(1 - p, 3));
  };
  const HOP = (m, p) => {
    m.position.y = Math.sin(p * Math.PI) * 0.1;
    const sq = 1 + Math.sin(p * Math.PI * 2) * 0.1 * (1 - p);
    m.scale.set(CREATURE_SIZE / Math.sqrt(sq), CREATURE_SIZE * sq, CREATURE_SIZE / Math.sqrt(sq));
  };

  /** カメラの起動。エラーの種類を拾うため getUserMedia を一時的に包む（MindAR はエラー内容を捨てるため） */
  async function startCamera() {
    const md = navigator.mediaDevices;
    if (!md || !md.getUserMedia) throw Object.assign(new Error('no camera'), { kind: 'no-camera' });
    const orig = md.getUserMedia.bind(md);
    let camErr = null;
    md.getUserMedia = c => orig(c).catch(e => { camErr = e; throw e; });
    try {
      await mindar.start();
    } catch (e) {
      const name = camErr?.name;
      const kind = name === 'NotAllowedError' || name === 'SecurityError' ? 'camera-denied'
        : name === 'NotFoundError' || name === 'OverconstrainedError' || name === 'NotReadableError' ? 'no-camera'
        : 'load-failed';
      throw Object.assign(new Error('start failed'), { kind, cause: e });
    } finally {
      md.getUserMedia = orig;
    }
  }

  async function start() {
    if (running) return;
    if (starting) return starting;
    starting = (async () => {
      let timer;
      try {
        await Promise.race([
          (async () => {
            if (!navigator.mediaDevices?.getUserMedia) throw Object.assign(new Error('no camera'), { kind: 'no-camera' });
            if (!mindar) setup(await loadLibs());
            await startCamera();
          })(),
          new Promise((_, rej) => { timer = setTimeout(() => rej(Object.assign(new Error('timeout'), { kind: 'load-failed' })), LOAD_TIMEOUT_MS); }),
        ]);
        running = true;
        // 見つけた瞬間に待たせないよう、モデルを先に作っておく
        for (const i of slots.keys()) ensureModel(i).catch(() => {});
      } catch (e) {
        try { mindar?.stop(); } catch {}
        onError(e.kind || 'load-failed');
      } finally {
        clearTimeout(timer);
        starting = null;
      }
    })();
    return starting;
  }

  async function stop() {
    if (starting) await starting;
    if (!running) return;
    running = false;
    try { mindar.stop(); } catch {}
  }

  async function celebrate(i, variant) {
    const slot = slots.get(i);
    if (!slot) return;
    const m = await ensureModel(i);
    slot.ready = m;
    slot.holder.visible = true;
    if (variant === 'new') { slot.anim = { t: 0, dur: 0.9, fn: POP }; burst(slot.holder); }
    else slot.anim = { t: 0, dur: 0.5, fn: HOP };
  }

  /** ゲームごとの「カード → 生き物」の割り当て。出ていた生き物は片づける */
  function setCast(next) {
    cast = next.slice();
    for (const slot of slots.values()) {
      slot.holder.clear();
      slot.holder.visible = false;
      slot.model = null; slot.ready = null; slot.anim = null;
    }
    effects.length = 0;
  }

  return {
    start, stop, celebrate, setCast,
    /** テスト用: カードの上に置かれている生き物の id */
    modelIds: i => slots.get(i)?.holder.children.map(c => c.userData.creatureId).filter(Boolean) ?? [],
    get running() { return running; },
  };
}
