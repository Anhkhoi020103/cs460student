// environment.js — environment map (HDRI) cho phản chiếu PBR + chế độ nền.
import * as THREE from 'three';
import { RGBELoader } from 'three/addons/loaders/RGBELoader.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

/** Danh sách environment. 'studio' là RoomEnvironment (không cần tải file), 'none' để so sánh A/B. */
export const ENVIRONMENTS = {
  studio: { label: 'Studio (procedural)', url: null },
  sunset: { label: 'Venice sunset', url: 'assets/hdri/venice_sunset_1k.hdr' },
  city:   { label: 'Royal esplanade', url: 'assets/hdri/royal_esplanade_1k.hdr' },
  quarry: { label: 'Quarry (outdoor)', url: 'assets/hdri/quarry_01_1k.hdr' },
  none:   { label: 'None (A/B: no env map)', url: null },
};

/**
 * Tạo bộ quản lý environment. Texture PMREM được cache, đổi qua lại không tải lại.
 * @param {THREE.WebGLRenderer} renderer
 * @param {THREE.Scene} scene
 */
export function createEnvironment(renderer, scene) {
  const pmrem = new THREE.PMREMGenerator(renderer);
  const rgbe = new RGBELoader();
  const cache = new Map();
  let currentName = null;
  let backgroundMode = 'gradient';

  async function loadHDRI(url) {
    const hdr = await rgbe.loadAsync(url);
    const env = pmrem.fromEquirectangular(hdr).texture;
    hdr.dispose();
    return env;
  }

  async function getTexture(name) {
    if (name === 'none') return null;
    if (cache.has(name)) return cache.get(name);
    const def = ENVIRONMENTS[name] ?? ENVIRONMENTS.studio;
    const tex = def.url ? await loadHDRI(def.url) : pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    cache.set(name, tex);
    return tex;
  }

  /** Đổi environment. Lỗi tải HDRI → fallback về 'studio'. */
  async function setEnvironment(name) {
    let tex;
    try {
      tex = await getTexture(name);
    } catch (err) {
      console.warn(`HDRI "${name}" lỗi, dùng studio`, err);
      name = 'studio';
      tex = await getTexture('studio');
    }
    currentName = name;
    scene.environment = tex;
    applyBackground();
    return name;
  }

  /**
   * 'gradient' = nền CSS (canvas trong suốt), 'hdri' = thấy ảnh HDRI phía sau, 'blurred' = HDRI làm mờ.
   */
  function setBackground(mode, blurriness = 0.5) {
    backgroundMode = mode;
    scene.backgroundBlurriness = mode === 'blurred' ? blurriness : 0;
    applyBackground();
  }

  function applyBackground() {
    scene.background = backgroundMode === 'gradient' ? null : scene.environment;
  }

  function setIntensity(v) {
    scene.environmentIntensity = v;
    scene.backgroundIntensity = Math.max(v, 0.3);
  }

  return {
    setEnvironment, setBackground, setIntensity, loadHDRI,
    get name() { return currentName; },
    get backgroundMode() { return backgroundMode; },
    dispose() { cache.forEach((t) => t?.dispose()); cache.clear(); pmrem.dispose(); },
  };
}
