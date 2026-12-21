// loader.js — load .glb/.gltf/.obj (URL hoặc File), chuẩn hoá vị trí/chiều/kích thước, giải phóng bộ nhớ.
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { DRACOLoader } from 'three/addons/loaders/DRACOLoader.js';
import { OBJLoader } from 'three/addons/loaders/OBJLoader.js';
import { MTLLoader } from 'three/addons/loaders/MTLLoader.js';

const draco = new DRACOLoader().setDecoderPath('https://www.gstatic.com/draco/versioned/decoders/1.5.7/');

export const SUPPORTED = ['glb', 'gltf', 'obj'];

const extOf = (name) => name.split('?')[0].split('.').pop().toLowerCase();

/**
 * Load model từ URL hoặc từ file người dùng kéo thả.
 * @param {string | File | File[]} source  URL, 1 File, hoặc mảng File (.obj + .mtl, hoặc .gltf + .bin + textures/, tên File có thể chứa đường dẫn tương đối)
 * @param {{ onProgress?: (ratio: number) => void }} [opts]
 * @returns {Promise<{ object: THREE.Object3D, gltf?: object, format: string, name: string }>}
 */
export async function loadModel(source, { onProgress } = {}) {
  const files = Array.isArray(source) ? source : source instanceof File ? [source] : null;
  const progress = (e) => onProgress && e.lengthComputable && onProgress(e.loaded / e.total);

  // Chọn file chính + URL tạm (blob:) cho file local.
  let url, name, mtlUrl = null;
  const blobUrls = [];
  const manager = new THREE.LoadingManager();
  if (files) {
    // Ưu tiên .glb/.gltf rồi mới tới .obj; bỏ qua file trong thư mục con nếu đã có file ở gốc.
    const mains = files.filter((f) => SUPPORTED.includes(extOf(f.name)))
      .sort((a, b) => a.name.split('/').length - b.name.split('/').length);
    const main = mains[0];
    if (!main) throw new Error(`Không hỗ trợ file này. Hãy thả .glb, .gltf hoặc .obj (kèm .mtl nếu có).`);
    url = URL.createObjectURL(main); blobUrls.push(url);
    name = main.name.split('/').pop();
    const mtl = files.find((f) => extOf(f.name) === 'mtl');
    if (mtl) { mtlUrl = URL.createObjectURL(mtl); blobUrls.push(mtlUrl); }
    // .gltf nhiều file (scene.bin, textures/...): đổi đường dẫn tương đối → blob URL của file tương ứng.
    if (files.length > 1) {
      const base = main.name.includes('/') ? main.name.slice(0, main.name.lastIndexOf('/') + 1) : '';
      const map = new Map();
      for (const f of files) {
        if (f === main) continue;
        const u = URL.createObjectURL(f); blobUrls.push(u);
        const relativePath = f.name.startsWith(base) ? f.name.slice(base.length) : f.name;
        const fileName = f.name.split('/').pop();
        map.set(relativePath, u);
        if (!map.has(fileName)) map.set(fileName, u); // dự phòng: khớp chỉ theo tên file nếu đường dẫn lệch
      }
      manager.setURLModifier((u) => resolveBlob(u, map));
    }
  } else {
    url = source;
    name = source.split('/').pop();
  }
  const format = extOf(name);

  try {
    if (format === 'glb' || format === 'gltf') {
      const gltf = await new GLTFLoader(manager).setDRACOLoader(draco).loadAsync(url, progress);
      const object = gltf.scene;
      prepareMeshes(object);
      return { object, gltf, format, name };
    }
    if (format === 'obj') {
      const objLoader = new OBJLoader(manager);
      // URL thường: thử tìm .mtl cùng tên bên cạnh (không bắt buộc).
      if (!files) mtlUrl = url.replace(/\.obj$/i, '.mtl');
      if (mtlUrl) {
        try {
          const mtlLoader = new MTLLoader(manager);
          if (!files) mtlLoader.setResourcePath(url.substring(0, url.lastIndexOf('/') + 1));
          const materials = await mtlLoader.loadAsync(mtlUrl);
          materials.preload();
          objLoader.setMaterials(materials);
        } catch { /* không có .mtl cũng được, dùng vật liệu mặc định */ }
      }
      const object = await objLoader.loadAsync(url, progress);
      prepareMeshes(object, { convertToStandard: true });
      return { object, format, name };
    }
    throw new Error(`Định dạng .${format} chưa hỗ trợ.`);
  } finally {
    // Ảnh texture đã được decode xong khi loadAsync resolve, có thể thu hồi blob URL.
    blobUrls.forEach((u) => URL.revokeObjectURL(u));
  }
}

/**
 * Tìm blob URL cho 1 đường dẫn tài nguyên mà loader yêu cầu (vd. "blob:http://x/textures/a.png" → file "textures/a.png").
 * @param {string} url
 * @param {Map<string,string>} map đường dẫn tương đối → blob URL
 */
export function resolveBlob(url, map) {
  if (map.has(url)) return map.get(url);
  let path = url;
  try { path = decodeURIComponent(url); } catch { /* giữ nguyên */ }
  path = path.replace(/^blob:[^/]*\/\/[^/]*\//, '').replace(/^\.\//, '');
  if (map.has(path)) return map.get(path);
  let best = null;
  for (const [rel, u] of map) if (path.endsWith('/' + rel) && (!best || rel.length > best[0].length)) best = [rel, u];
  if (best) return best[1];
  return map.get(path.split('/').pop()) ?? url;
}

/**
 * Bật bóng cho mọi mesh; với OBJ thì tính normal nếu thiếu và đổi Phong → MeshStandardMaterial
 * để mọi model cùng dùng PBR (đẹp với environment map).
 */
function prepareMeshes(object, { convertToStandard = false } = {}) {
  object.traverse((o) => {
    if (!o.isMesh) return;
    o.castShadow = true;
    o.receiveShadow = true;
    if (!o.geometry.attributes.normal) o.geometry.computeVertexNormals();
    if (convertToStandard) {
      o.material = Array.isArray(o.material) ? o.material.map(phongToStandard) : phongToStandard(o.material);
    }
  });
}

function phongToStandard(m) {
  if (!m || m.isMeshStandardMaterial) return m;
  const shininess = m.shininess ?? 30;
  const std = new THREE.MeshStandardMaterial({
    name: m.name,
    color: m.color ? m.color.clone() : new THREE.Color(0xcccccc),
    map: m.map ?? null,
    normalMap: m.normalMap ?? null,
    transparent: m.transparent,
    opacity: m.opacity,
    // shininess 0..1000 của Phong → roughness 1..0 (xấp xỉ)
    roughness: THREE.MathUtils.clamp(1 - Math.sqrt(shininess / 1000) * 1.5, 0.05, 1),
    metalness: 0,
    side: THREE.DoubleSide, // OBJ hay có mặt bị lật chiều
  });
  m.dispose();
  return std;
}

/**
 * Chuẩn hoá model: (1) dựng đứng nếu file Z-up, (2) scale nếu cần, (3) đưa tâm về x = z = 0 và đáy về y = 0.
 * Model được bọc trong 1 Group "pivot" để các phép biến đổi người dùng (xoay, scale) không đụng tới offset.
 *
 * Quy ước đơn vị: 1 unit = 1 mét (giống glTF).
 *  - glTF: giữ nguyên kích thước (để Ruler ở Week 3 đo đúng).
 *  - Có realMaxCm: scale để cạnh dài nhất đúng bằng giá trị đó (người dùng nhập ở bảng Kích thước).
 *  - Có realHeightCm: scale để chiều cao thật đúng bằng giá trị đó.
 *  - OBJ không đơn vị: đoán đơn vị theo độ lớn (mm / cm / m).
 *
 * @param {THREE.Object3D} object
 * @param {{ upAxis?: 'y'|'z', realMaxCm?: number, realHeightCm?: number, format?: string }} [opts]
 * @returns {{ pivot: THREE.Group, size: THREE.Vector3, scaleFactor: number, unitGuess: string }}
 */
export function normalizeModel(object, { upAxis = 'y', realMaxCm, realHeightCm, format = 'glb' } = {}) {
  const pivot = new THREE.Group();
  pivot.name = 'ModelPivot';
  pivot.add(object);

  object.rotation.set(upAxis === 'z' ? -Math.PI / 2 : 0, 0, 0);
  object.scale.setScalar(1);
  object.position.set(0, 0, 0);
  object.updateMatrixWorld(true);

  let box = new THREE.Box3().setFromObject(object);
  let size = box.getSize(new THREE.Vector3());

  let scaleFactor = 1;
  let unitGuess = 'm';
  const maxDim = Math.max(size.x, size.y, size.z);
  if (realMaxCm > 0 && maxDim > 0) {
    scaleFactor = realMaxCm / 100 / maxDim;
    unitGuess = 'realMaxCm';
  } else if (realHeightCm && size.y > 0) {
    scaleFactor = realHeightCm / 100 / size.y;
    unitGuess = 'realHeightCm';
  } else if (format === 'obj') {
    if (maxDim > 100) { scaleFactor = 0.001; unitGuess = 'mm'; }
    else if (maxDim > 5) { scaleFactor = 0.01; unitGuess = 'cm'; }
  }
  object.scale.setScalar(scaleFactor);
  object.updateMatrixWorld(true);

  box = new THREE.Box3().setFromObject(object);
  const center = box.getCenter(new THREE.Vector3());
  object.position.set(-center.x, -box.min.y, -center.z);
  object.updateMatrixWorld(true);

  size = new THREE.Box3().setFromObject(object).getSize(new THREE.Vector3());
  return { pivot, size, scaleFactor, unitGuess };
}

/** Giải phóng geometry, material, texture của model (tránh rò bộ nhớ GPU khi đổi model). */
export function disposeModel(object) {
  if (!object) return;
  object.removeFromParent();
  object.traverse((o) => {
    if (!o.isMesh) return;
    o.geometry?.dispose();
    const mats = Array.isArray(o.material) ? o.material : [o.material];
    for (const m of mats) {
      if (!m) continue;
      for (const v of Object.values(m)) if (v?.isTexture) v.dispose();
      m.dispose();
    }
  });
}
