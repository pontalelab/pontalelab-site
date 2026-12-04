// 「かんさつ」画面：見つけた生き物を大きく表示し、指で回す・拡大縮小できる（AR なし）
import { buildModel } from './models.js';

const FIT_RADIUS = 0.72; // 生き物（いちばん長い辺 1）が画面に収まる半径
let START_DIST = 3.2, MIN_DIST = 1, MAX_DIST = 6;

/**
 * @param {HTMLElement} stage canvas を入れる要素
 * @param {{baseUrl?: string, onZoom?(level:number):void}} opts
 */
export async function createViewer(stage, { baseUrl = '', onZoom = () => {} } = {}) {
  const THREE = await import('three');
  const { OrbitControls } = await import('three/addons/controls/OrbitControls.js');

  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.shadowMap.enabled = true;
  stage.appendChild(renderer.domElement);

  const scene = new THREE.Scene();
  scene.add(new THREE.HemisphereLight(0xffffff, 0x9bc58a, 2.2));
  const sun = new THREE.DirectionalLight(0xffffff, 2.4);
  sun.position.set(2, 4, 3); sun.castShadow = true;
  sun.shadow.mapSize.set(1024, 1024);
  Object.assign(sun.shadow.camera, { left: -1.5, right: 1.5, top: 1.5, bottom: -1.5, near: 0.5, far: 12 });
  scene.add(sun);
  // 地面：やわらかい影だけ見える丸い台
  const ground = new THREE.Mesh(new THREE.CircleGeometry(1.4, 48), new THREE.ShadowMaterial({ opacity: 0.22 }));
  ground.rotation.x = -Math.PI / 2; ground.receiveShadow = true; scene.add(ground);
  const disc = new THREE.Mesh(new THREE.CylinderGeometry(1.15, 1.2, 0.08, 48), new THREE.MeshLambertMaterial({ color: 0xffffff, transparent: true, opacity: 0.55 }));
  disc.position.y = -0.045; scene.add(disc);

  const camera = new THREE.PerspectiveCamera(35, 1, 0.05, 50);
  const controls = new OrbitControls(camera, renderer.domElement);
  Object.assign(controls, {
    enableDamping: true, dampingFactor: 0.08, enablePan: false,
    minPolarAngle: 0.25, maxPolarAngle: Math.PI / 2 - 0.05,
    autoRotate: true, autoRotateSpeed: 1.6, rotateSpeed: 0.9,
  });
  controls.target.set(0, 0.45, 0);
  let current = null, running = false, wantDist = START_DIST, token = 0, touching = false;
  // 指で操作している間は ＋／− のなめらか移動を止め、離したらその距離を目標にする
  controls.addEventListener('start', () => { controls.autoRotate = false; touching = true; });
  controls.addEventListener('end', () => { touching = false; wantDist = dist(); });
  const clock = new THREE.Clock();

  function resize() {
    const w = stage.clientWidth || 1, h = stage.clientHeight || 1;
    renderer.setSize(w, h, false);
    camera.aspect = w / h; camera.updateProjectionMatrix();
    // 縦長の画面でも全身が入る距離を計算（横の視野が狭いほど遠くから）
    const vHalf = THREE.MathUtils.degToRad(camera.fov / 2);
    const hHalf = Math.atan(Math.tan(vHalf) * camera.aspect);
    START_DIST = FIT_RADIUS / Math.sin(Math.min(vHalf, hHalf));
    MIN_DIST = START_DIST * 0.28; MAX_DIST = START_DIST * 1.5;
    controls.minDistance = MIN_DIST; controls.maxDistance = MAX_DIST;
  }
  window.addEventListener('resize', resize);

  const dist = () => camera.position.distanceTo(controls.target);
  /** 1（いちばん遠い）〜 小さいほど遠い。テストと表示用の拡大率 */
  const zoomLevel = () => Math.round((START_DIST / dist()) * 100) / 100;

  function loop() {
    if (!running) return;
    requestAnimationFrame(loop);
    const t = clock.getElapsedTime();
    current?.userData.idle(t);
    // ＋／− ボタンの拡大縮小をなめらかに
    const d = dist();
    if (!touching && Math.abs(d - wantDist) > 0.005) {
      const nd = d + (wantDist - d) * 0.18;
      camera.position.sub(controls.target).setLength(nd).add(controls.target);
    }
    controls.update();
    renderer.render(scene, camera);
    onZoom(zoomLevel());
  }

  async function show(creature) {
    const my = ++token;
    const m = await buildModel(creature.model, baseUrl);
    if (my !== token) return; // 切りかえが速かったら捨てる
    if (current) scene.remove(current);
    m.traverse(o => { if (o.isMesh) { o.castShadow = true; } });
    current = m;
    scene.add(m);
    camera.position.set(1.6, 1.5, 2.6).setLength(START_DIST);
    wantDist = START_DIST;
    controls.autoRotate = true;
  }

  return {
    async open(creature) {
      resize();
      if (!running) { running = true; clock.start(); loop(); }
      await show(creature);
    },
    show,
    close() { running = false; token++; if (current) { scene.remove(current); current = null; } },
    zoom(factor) { wantDist = Math.min(MAX_DIST, Math.max(MIN_DIST, dist() / factor)); controls.autoRotate = false; },
    get zoomLevel() { return zoomLevel(); },
  };
}
