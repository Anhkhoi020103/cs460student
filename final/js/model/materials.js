// materials.js — bộ phận (part), đổi màu, preset vật liệu PBR, reset, colorway (KHR_materials_variants).
import * as THREE from 'three';

/**
 * Preset vật liệu. Dùng MeshPhysicalMaterial để có clearcoat/sheen.
 * keepMaps: giữ normal/ao/roughness map gốc để bề mặt vẫn có chi tiết.
 */
export const MATERIAL_PRESETS = {
  'Original':       null,
  'Matte plastic':  { roughness: 0.8,  metalness: 0 },
  'Glossy plastic': { roughness: 0.25, metalness: 0, clearcoat: 1, clearcoatRoughness: 0.08 },
  'Brushed metal':  { roughness: 0.35, metalness: 1 },
  'Chrome':         { roughness: 0.04, metalness: 1, color: 0xffffff },
  'Gold':           { roughness: 0.2,  metalness: 1, color: 0xffc35a },
  'Leather':        { roughness: 0.55, metalness: 0, clearcoat: 0.3, clearcoatRoughness: 0.5 },
  'Fabric':         { roughness: 0.95, metalness: 0, sheen: 1, sheenRoughness: 0.5, sheenColor: 0xffffff },
  'Rubber':         { roughness: 0.9,  metalness: 0, color: 0x222222 },
  'Glass':          { roughness: 0.02, metalness: 0, transmission: 1, thickness: 0.01, ior: 1.5, color: 0xffffff },
};

/**
 * Một "part" = 1 mesh (hoặc 1 slot trong mảng material của mesh).
 * @typedef {{ id: number, name: string, mesh: THREE.Mesh, slot: number|null, original: THREE.Material, preset: string, color: string|null }} Part
 */

/**
 * Duyệt model, clone material cho từng mesh (tránh đổi 1 chỗ ăn sang chỗ khác vì dùng chung material),
 * lưu bản gốc để reset.
 * @param {THREE.Object3D} model
 * @returns {Part[]}
 */
export function collectParts(model) {
  const parts = [];
  model.traverse((mesh) => {
    if (!mesh.isMesh) return;
    const slots = Array.isArray(mesh.material) ? mesh.material.map((_, i) => i) : [null];
    for (const slot of slots) {
      const mat = getMat(mesh, slot).clone();
      setMat(mesh, slot, mat);
      parts.push({
        id: parts.length,
        name: prettyName(mesh, mat, slot),
        mesh, slot,
        original: mat.clone(),
        preset: 'Original',
        color: null,
      });
    }
  });
  return parts;
}

const getMat = (mesh, slot) => (slot === null ? mesh.material : mesh.material[slot]);

/** Material hiện tại của 1 part (xử lý cả mesh có mảng material). */
export const getPartMaterial = (part) => getMat(part.mesh, part.slot);
function setMat(mesh, slot, mat) {
  if (slot === null) mesh.material = mat;
  else mesh.material[slot] = mat;
}

function prettyName(mesh, mat, slot) {
  const n = mesh.name || mat.name || 'part';
  return slot === null ? n : `${n} [${mat.name || slot}]`;
}

/** Tìm part ứng với 1 giao điểm raycast (hỗ trợ mesh nhiều material qua face.materialIndex). */
export function partFromHit(parts, hit) {
  if (!hit) return null;
  const slot = Array.isArray(hit.object.material) ? hit.face?.materialIndex ?? 0 : null;
  return parts.find((p) => p.mesh === hit.object && p.slot === slot) ?? null;
}

/**
 * Đổi màu. Nếu material có texture màu (map) thì màu sẽ NHÂN với texture → removeTexture để thấy đúng màu.
 */
export function setPartColor(part, hex, { removeTexture = false } = {}) {
  const mat = getMat(part.mesh, part.slot);
  mat.color?.set(hex);
  if (removeTexture && mat.map) { mat.map = null; mat.needsUpdate = true; }
  part.color = new THREE.Color(hex).getHexString();
}

/**
 * Áp preset: tạo MeshPhysicalMaterial mới, giữ lại normal/AO map của bản gốc để vẫn thấy đường may, vân...
 */
export function applyMaterialPreset(part, presetName, { keepTexture = false } = {}) {
  const preset = MATERIAL_PRESETS[presetName];
  const old = getMat(part.mesh, part.slot);
  if (!preset) {
    setMat(part.mesh, part.slot, part.original.clone());
    part.preset = 'Original';
    part.color = null;
    old.dispose();
    return;
  }
  const o = part.original;
  const mat = new THREE.MeshPhysicalMaterial({
    name: `${o.name || 'part'} · ${presetName}`,
    color: preset.color ?? (part.color ? `#${part.color}` : o.color ?? 0xffffff),
    map: keepTexture ? o.map ?? null : null,
    normalMap: o.normalMap ?? null,
    normalScale: o.normalScale?.clone() ?? new THREE.Vector2(1, 1),
    aoMap: o.aoMap ?? null,
    side: o.side,
    roughness: preset.roughness,
    metalness: preset.metalness,
    clearcoat: preset.clearcoat ?? 0,
    clearcoatRoughness: preset.clearcoatRoughness ?? 0,
    sheen: preset.sheen ?? 0,
    sheenRoughness: preset.sheenRoughness ?? 1,
    sheenColor: preset.sheenColor ?? 0x000000,
    transmission: preset.transmission ?? 0,
    thickness: preset.thickness ?? 0,
    ior: preset.ior ?? 1.5,
  });
  setMat(part.mesh, part.slot, mat);
  if (old !== o) old.dispose();
  part.preset = presetName;
  if (preset.color !== undefined) part.color = null;
}

/** Trả mọi part về vật liệu gốc (sau colorway đang chọn). */
export function resetMaterials(parts) {
  for (const p of parts) applyMaterialPreset(p, 'Original');
}

// ---------- KHR_materials_variants (colorway có sẵn trong file glTF) ----------
// GLTFLoader của three r170 chưa tự xử lý extension này, nên đọc trực tiếp từ JSON của parser.

/** @returns {string[]} tên các colorway, rỗng nếu file không có */
export function getVariantNames(gltf) {
  return gltf?.parser?.json?.extensions?.KHR_materials_variants?.variants?.map((v) => v.name) ?? [];
}

/**
 * Chọn colorway. Với mỗi primitive có mapping cho variant đó → lấy material tương ứng;
 * không có mapping → material mặc định của primitive.
 * @param {object} gltf
 * @param {string|null} name  null = mặc định
 */
export async function selectVariant(gltf, name) {
  const { parser } = gltf;
  const json = parser.json;
  const index = getVariantNames(gltf).indexOf(name);
  const jobs = [];
  gltf.scene.traverse((mesh) => {
    if (!mesh.isMesh) return;
    const assoc = parser.associations.get(mesh);
    if (!assoc || assoc.meshes === undefined || assoc.primitives === undefined) return;
    const prim = json.meshes[assoc.meshes].primitives[assoc.primitives];
    const ext = prim.extensions?.KHR_materials_variants;
    if (!ext) return;
    const mapping = index >= 0 ? ext.mappings.find((m) => m.variants.includes(index)) : null;
    const matIndex = mapping ? mapping.material : prim.material;
    if (matIndex === undefined) return;
    jobs.push(parser.getDependency('material', matIndex).then((mat) => {
      mesh.material = mat;
      parser.assignFinalMaterial(mesh); // xử lý vertex color / flat shading giống lúc load
    }));
  });
  await Promise.all(jobs);
}

// ---------- Highlight bộ phận đang chọn ----------

/** Vẽ khung BoxHelper quanh mesh được chọn (không đụng vào material). */
export function createHighlighter(scene) {
  let helper = null;
  return {
    show(part) {
      this.clear();
      if (!part) return;
      helper = new THREE.BoxHelper(part.mesh, 0x2f80ff);
      helper.material.depthTest = false;
      helper.renderOrder = 999;
      scene.add(helper);
    },
    update() { helper?.update(); },
    clear() { if (helper) { helper.removeFromParent(); helper.geometry.dispose(); helper.material.dispose(); helper = null; } },
  };
}
