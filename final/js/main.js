// main.js — Showroom3D: nối renderer, camera, đèn, HDRI, loader, vật liệu, công cụ và giao diện lại với nhau.
//
// Đọc file này theo thứ tự các mục:
//   1. state + init()          tạo scene, camera, đèn, công cụ, giao diện; load sản phẩm đầu tiên
//   2. animate()               vòng lặp vẽ mỗi frame
//   3. Products                load sản phẩm / file / mẫu Sketchfab → showModel() → placeModel() → reframe()
//   4. Click trên canvas       chọn bộ phận hoặc đo (tuỳ chế độ)
//   5. actions                 mọi việc mà nút bấm / bảng / phím tắt gọi tới
//   6. Share config            đóng gói / áp dụng cấu hình từ link chia sẻ
//   7. Toolbar, drag & drop, helper giao diện (loading, toast, lỗi)
//   8. Teaser                  chế độ quay video không giao diện (?teaser=1)
//
// Giao diện: thanh công cụ bên phải mở 3 bảng (Màu sắc, Kích thước, Ánh sáng) do ui/panels.js dựng;
// các bảng chỉ gọi callback, mọi thay đổi 3D nằm trong `actions` ở file này.
import * as THREE from 'three';
import { CSS2DRenderer } from 'three/addons/renderers/CSS2DRenderer.js';

import { createRenderer } from './core/renderer.js';
import { createCamera, createControls, frameObject } from './core/camera.js';
import { createStudioLights, applyLightPreset, fitLightsToModel } from './core/lights.js';
import { createGround, fitGround } from './core/ground.js';
import { createEnvironment } from './env/environment.js';
import { backdropFor, applyBackdrop } from './env/backdrop.js';
import { loadModel, normalizeModel, disposeModel } from './model/loader.js';
import {
  collectParts, partFromHit, setPartColor, applyMaterialPreset, resetMaterials,
  getVariantNames, selectVariant, createHighlighter, getPartMaterial,
} from './model/materials.js';
import { pick, onStaticClick } from './tools/picker.js';
import { takeScreenshot } from './tools/screenshot.js';
import { Ruler } from './tools/ruler.js';
import { encodeConfig, decodeConfig, copyLink } from './tools/share.js';
import { openAR, downloadGLB } from './tools/ar.js';
import { unzipToFiles } from './tools/sketchfab.js';
import { t, setLang, getLang, pickLang } from './ui/i18n.js';
import {
  renderProductCard, renderProductBar, setActiveProduct, buildSheets, openSheet, closeSheets, isSheetOpen,
  renderVariants, updateColorSheet, updateSizeSheet, showWelcome, buildLightSheet, updateLightSheet,
} from './ui/panels.js';
import { setupSearch } from './ui/search.js';

const $ = (sel) => document.querySelector(sel);

// Các đối tượng chính, tạo 1 lần trong init():
let renderer, labelRenderer, scene, camera, controls, lights, ground, env;     // 3D cơ bản
let highlighter, ruler;                                                      // công cụ
let products = [];                                                            // danh sách ở thanh dưới
/** @type {null | { pivot, object, gltf, format, name, product, parts, selected }} */
let current = null;
let loadToken = 0;          // bỏ kết quả của lần load cũ nếu người dùng bấm model khác giữa chừng

// Toàn bộ trạng thái mà giao diện hiển thị/chỉnh được (các bảng bên phải đọc từ đây).
const state = {
  mode: 'select',           // chế độ click: 'select' (chọn bộ phận) | 'measure' (đo)
  // Xem + ánh sáng (bảng Ánh sáng)
  autoRotate: true,
  exposure: 1.0,            // độ sáng tổng (tone mapping exposure)
  lightPreset: 'studio',
  keyIntensity: 2.5,        // cường độ đèn chính
  shadows: true,
  envName: 'studio',        // HDRI đang dùng (xem env/environment.js)
  background: 'gradient',   // 'gradient' | 'hdri' | 'blurred'
  blurriness: 0.5,
  envIntensity: 0.8,
  // Model
  upAxis: 'y',              // 'z' cho file Z-up
  dimensions: '-',          // chuỗi "R × C × S cm" để hiển thị
  maxSizeCm: 0,             // cạnh dài nhất hiện tại (cm), điền sẵn vào ô Kích thước thật
  realSizeCm: null,         // cạnh dài nhất người dùng nhập cho file tự mở (null = dùng kích thước trong file)
  userFile: false,          // đang xem file tự mở / mẫu Sketchfab (hiện ô Kích thước thật)
  variant: '(default)',     // phiên bản màu (colorway) đang chọn
  // Bảng Màu sắc
  partColor: '#ffffff',     // màu của bộ phận đang chọn (để đánh dấu ô màu)
  keepTexture: true,        // đổi màu nhưng giữ hoa văn/chi tiết của texture (hợp với sản phẩm scan)
  // Bảng Kích thước + công cụ
  showDims: false,          // hiện thước W×H×D trên model
  reference: 'none',        // vật so sánh kích thước
  transparentShot: false,   // chụp ảnh nền trong suốt
};

// Chế độ quay teaser (index.html?teaser=1): ẩn toàn bộ giao diện, tự xoay, tự đổi sản phẩm (xem mục 8).
const TEASER = new URLSearchParams(location.search).has('teaser');
const TEASER_SECONDS = 3.75; // 4 sản phẩm × 3.75 s = 15 s

// Giá trị gốc của phần "Ánh sáng & nền" (nút Về mặc định trong bảng Ánh sáng).
const LOOK_DEFAULTS = Object.fromEntries(
  ['exposure', 'lightPreset', 'keyIntensity', 'shadows', 'envName', 'background', 'blurriness', 'envIntensity', 'transparentShot']
    .map((k) => [k, state[k]]),
);

async function init() {
  setLang(getLang());
  renderer = createRenderer($('#scene'));
  scene = new THREE.Scene();

  labelRenderer = new CSS2DRenderer();
  labelRenderer.setSize(window.innerWidth, window.innerHeight);
  labelRenderer.domElement.id = 'labels';
  document.body.appendChild(labelRenderer.domElement);

  env = createEnvironment(renderer, scene);
  env.setIntensity(state.envIntensity);
  await env.setEnvironment('studio');

  camera = createCamera();
  controls = createControls(camera, renderer.domElement);
  controls.autoRotate = state.autoRotate;

  lights = createStudioLights(scene);
  ground = createGround();
  scene.add(ground);

  highlighter = createHighlighter(scene);
  ruler = new Ruler(scene);

  buildSheets({
    onColor: actions.quickColor,
    onMaterial: actions.quickMaterial,
    onReset: actions.resetMaterials,
    onKeepTexture: (v) => { state.keepTexture = v; },
    onFlip: () => { state.upAxis = state.upAxis === 'y' ? 'z' : 'y'; actions.onUpAxis(); },
    onRealSize: (cm) => { state.realSizeCm = cm; placeModel(); toast(t('t_real_size', { cm })); },
    onDims: (v) => { state.showDims = v; actions.onDims(v); },
    onReference: (ref) => { state.reference = ref; actions.onReference(ref); },
  });
  buildLightSheet({
    onLightPreset: (name) => { state.lightPreset = name; actions.onLightPreset(name); updateLightSheet(state); },
    onExposure: (v) => { state.exposure = v; actions.onExposure(v); },
    onKeyIntensity: (v) => { state.keyIntensity = v; actions.onKeyIntensity(v); },
    onShadow: (v) => { state.shadows = v; actions.onShadow(v); },
    onEnvironment: async (name) => { await actions.onEnvironment(name); updateLightSheet(state); },
    onEnvIntensity: (v) => { state.envIntensity = v; actions.onEnvIntensity(v); },
    onBackground: (mode) => { state.background = mode; actions.onBackground(); updateLightSheet(state); },
    onBlur: (v) => { state.blurriness = v; actions.onBackground(); },
    onTransparent: (v) => { state.transparentShot = v; },
    onReset: actions.resetLook,
  });
  updateLightSheet(state);
  syncBackdrop();
  $('#chk-texture').checked = state.keepTexture;
  setupToolbar();
  setupDragAndDrop();
  setupSearch({ onLoad: loadSketchfab, setLoading, toast });
  onStaticClick(renderer.domElement, onCanvasClick);
  window.addEventListener('resize', onResize);
  window.addEventListener('keydown', onKey);

  renderer.setAnimationLoop(animate);

  products = await fetchProducts();
  renderProductBar(products, loadProduct);

  // Mở bằng link chia sẻ → load đúng sản phẩm + cấu hình.
  const cfg = decodeConfig(location.hash);
  const first = (cfg && products.find((p) => p.name === cfg.product)) ?? products[0];
  if (first) {
    await loadProduct(first);
    if (cfg && current) await applyConfig(cfg);
  }
  if (TEASER) startTeaser();
  else if (!cfg) showWelcome();
}


function animate() {
  controls.update();
  highlighter.update();
  renderer.render(scene, camera);
  labelRenderer.render(scene, camera);
}

function onResize() {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.setSize(window.innerWidth, window.innerHeight);
  labelRenderer.setSize(window.innerWidth, window.innerHeight);
}

// ---------- Products ----------

async function fetchProducts() {
  try {
    const res = await fetch('assets/products.json');
    if (!res.ok) throw new Error(res.statusText);
    return await res.json();
  } catch (err) {
    showError(`assets/products.json: ${err.message}. ${t('file_hint')}`);
    return [];
  }
}

/** Load một sản phẩm (trong products.json, hoặc mẫu Sketchfab đã tải trong phiên này). */
function loadProduct(product) {
  setActiveProduct(product);
  return showModel(product.files ?? product.url, product);
}

/** Load file người dùng kéo thả / chọn (1 file, .obj + .mtl, .gltf + textures, hoặc 1 file .zip). */
async function loadFiles(files) {
  setActiveProduct(null);
  history.replaceState(null, '', location.pathname); // link chia sẻ cũ không còn đúng
  const zip = files.find((f) => f.name.toLowerCase().endsWith('.zip'));
  if (zip) files = unzipToFiles(new Uint8Array(await zip.arrayBuffer()));
  const main = files.find((f) => /\.(glb|gltf|obj)$/i.test(f.name)) ?? files[0];
  if (!main) { showError(t('load_error', { name: zip?.name ?? '?', msg: 'empty' })); return; }
  const fileName = main.name.split('/').pop();
  return showModel(files, { name: fileName.replace(/\.[^.]+$/, ''), title: fileName.replace(/\.[^.]+$/, ''), upAxis: 'y', userFile: true });
}

/** Mẫu tải từ Sketchfab: thêm vào thanh sản phẩm (trong phiên này) rồi hiển thị. */
async function loadSketchfab(files, meta) {
  const product = {
    name: meta.name, title: meta.name, files, userFile: true, thumbnail: meta.thumbnail,
    summary: { vi: `Mẫu miễn phí từ Sketchfab (${meta.license}).`, en: `Free model from Sketchfab (${meta.license}).` },
    credit: { name: meta.name, author: meta.author, license: meta.license, url: meta.url },
  };
  products.push(product);
  renderProductBar(products, loadProduct);
  history.replaceState(null, '', location.pathname);
  await loadProduct(product);
}

/**
 * Load → chuẩn hoá → thay model cũ → vật liệu, colorway, camera/đèn/sàn, giao diện.
 * @param {string | File[]} source
 * @param {object} product
 */
async function showModel(source, product) {
  const token = ++loadToken;
  setLoading(0);
  try {
    const loaded = await loadModel(source, { onProgress: (r) => token === loadToken && setLoading(r) });
    if (token !== loadToken) { disposeModel(loaded.object); return; }

    selectPart(null);
    disposeModel(current?.pivot);
    state.upAxis = product.upAxis ?? 'y';
    state.realSizeCm = null;
    state.userFile = !!product.userFile;
    current = { ...loaded, product, pivot: null, parts: collectParts(loaded.object), selected: null };

    state.variant = '(default)';
    refreshVariants();
    placeModel();
    renderProductCard(product);
    refreshColorSheet();
    hideError();
  } catch (err) {
    if (token === loadToken) showError(t('load_error', { name: pickLang(product.title) || product.name, msg: err.message }));
    console.error(err);
  } finally {
    if (token === loadToken) setLoading(null);
  }
}

/** (Re)normalize model hiện tại theo state.upAxis rồi cập nhật kích thước, thước đo, camera, đèn, sàn. */
function placeModel() {
  if (!current) return;
  current.pivot?.removeFromParent();
  const { pivot, size } = normalizeModel(current.object, {
    upAxis: state.upAxis,
    realMaxCm: state.realSizeCm,
    realHeightCm: current.product.realHeightCm,
    format: current.format,
  });
  current.pivot = pivot;
  scene.add(pivot);

  const cm = (v) => (v * 100).toFixed(1);
  state.dimensions = `${cm(size.x)} × ${cm(size.y)} × ${cm(size.z)} cm`;
  state.maxSizeCm = +cm(Math.max(size.x, size.y, size.z));

  ruler.reset();
  ruler.showDimensions(pivot, state.showDims);
  ruler.setReference(state.reference, pivot);
  updateSizeSheet(state);
  reframe();
}

/** Canh camera/đèn/sàn theo model + vật tham chiếu (nếu có). */
function reframe() {
  if (!current?.pivot) return;
  const box = new THREE.Box3().setFromObject(current.pivot);
  if (state.reference !== 'none') box.expandByObject(ruler.refGroup);
  const { center, radius } = frameObject(box, camera, controls);
  fitLightsToModel(lights, center, radius);
  fitGround(ground, radius);
}

/** Nền "Trơn" đổi màu theo kiểu ánh sáng + môi trường đang chọn (env/backdrop.js). */
function syncBackdrop() {
  applyBackdrop(backdropFor(state.lightPreset, state.envName));
}

function refreshVariants() {
  renderVariants(getVariantNames(current?.gltf), state.variant, (name) => {
    state.variant = name;
    actions.onVariant(name);
  });
}

// ---------- Click trên canvas: chọn bộ phận / đo ----------

function onCanvasClick(e) {
  if (TEASER || !current?.pivot) return;
  const hit = pick(e, camera, [current.pivot], renderer.domElement);

  if (state.mode === 'select') {
    const part = partFromHit(current.parts, hit);
    selectPart(part);
    if (part && !isSheetOpen('colors')) openSheet('colors');
  } else if (state.mode === 'measure' && hit) {
    const d = ruler.addPoint(hit.point);
    toast(d === null ? t('t_point2') : t('t_distance', { d: (d * 100).toFixed(1) }));
  }
}

function selectPart(part) {
  if (current) current.selected = part;
  highlighter.show(part);
  if (!part) {
    $('#part').classList.remove('show');
    refreshColorSheet();
    return;
  }
  state.partColor = `#${getPartMaterial(part).color?.getHexString() ?? 'ffffff'}`;
  $('#part').textContent = `${t('part')}: ${partLabel(part)}`;
  $('#part').classList.add('show');
  updateColorSheet(part, state.partColor, partLabel(part));
}

/** Tên bộ phận để hiển thị. Bản scan chỉ có 1 mesh (tên kiểu "modelobj") → hiện "Cả sản phẩm". */
const partLabel = (part) => (current?.parts.length === 1 ? t('whole_product') : part.name);

/** Bảng Màu sắc khi chưa chọn gì: model 1 bộ phận thì coi như đã chọn sẵn cả sản phẩm. */
function refreshColorSheet() {
  const p = current?.selected ?? (current?.parts.length === 1 ? current.parts[0] : null);
  if (!p) { updateColorSheet(null); return; }
  updateColorSheet(p, `#${getPartMaterial(p).color?.getHexString() ?? 'ffffff'}`, partLabel(p));
}

/** Bộ phận để đổi màu nhanh: đang chọn, hoặc bộ phận duy nhất của model. */
function targetPart() {
  if (!current) return null;
  if (current.selected) return current.selected;
  if (current.parts.length === 1) return current.parts[0];
  toast(t('t_pick_part'));
  return null;
}

// ---------- Actions (toolbar + bảng + phím tắt) ----------

const actions = {
  onAutoRotate: (v) => { controls.autoRotate = v; $('#btn-rotate')?.classList.toggle('active', v); },
  onExposure: (v) => { renderer.toneMappingExposure = v; },
  onLightPreset: (name) => {
    applyLightPreset(lights, name);
    state.keyIntensity = lights.key.intensity;
    syncBackdrop();
    if (name === 'showroom' && state.envName === 'none') actions.onEnvironment('studio');
  },
  onKeyIntensity: (v) => { lights.key.intensity = v; },
  onShadow: (v) => { lights.key.castShadow = v; ground.visible = v; },
  onEnvironment: async (name) => {
    setLoading(0);
    state.envName = await env.setEnvironment(name);
    setLoading(null);
    syncBackdrop();
  },
  /** Bảng Ánh sáng → "Về mặc định": đưa đèn, độ sáng, HDRI, nền về như lúc mở app. */
  resetLook: async () => {
    Object.assign(state, LOOK_DEFAULTS);
    renderer.toneMappingExposure = state.exposure;
    actions.onLightPreset(state.lightPreset);
    actions.onShadow(state.shadows);
    env.setIntensity(state.envIntensity);
    await actions.onEnvironment(state.envName);
    actions.onBackground();
    updateLightSheet(state);
  },
  onBackground: () => env.setBackground(state.background, state.blurriness),
  onEnvIntensity: (v) => env.setIntensity(v),
  onUpAxis: () => placeModel(),
  resetCamera: () => reframe(),

  onVariant: async (name) => {
    if (!current?.gltf) return;
    selectPart(null);
    await selectVariant(current.gltf, name === '(default)' ? null : name);
    current.parts = collectParts(current.object); // colorway mới = "gốc" mới để Reset quay về
    refreshVariants();
  },
  /** Bảng Màu sắc: đổi màu. keepTexture = nhuộm màu lên texture (giữ chi tiết), tắt = màu trơn đúng như ô màu. */
  quickColor: (hex) => {
    const p = targetPart();
    if (!p) return;
    setPartColor(p, hex, { removeTexture: !state.keepTexture });
    state.partColor = hex;
    updateColorSheet(p, hex, partLabel(p));
  },
  /** Bảng Màu sắc: đổi chất liệu, giữ texture nếu là "Gốc". */
  quickMaterial: (preset) => {
    const p = targetPart();
    if (!p) return;
    applyMaterialPreset(p, preset, { keepTexture: preset === 'Original' || state.keepTexture });
    if (current.selected === p) selectPart(p); else refreshColorSheet();
  },
  resetMaterials: () => {
    if (!current) return;
    resetMaterials(current.parts);
    selectPart(current.selected);
  },

  onDims: (v) => { ruler.showDimensions(current?.pivot, v); updateSizeSheet(state); },
  onReference: (type) => { ruler.setReference(type, current?.pivot); reframe(); updateSizeSheet(state); },
  clearMeasurements: () => ruler.clear(),

  screenshot: async () => {
    if (!current) return;
    await takeScreenshot(renderer, scene, camera, {
      transparent: state.transparentShot,
      filename: `showroom3d-${slug(current.product.name)}.png`,
    });
    toast(t('t_photo'));
  },
  share: async () => {
    if (!current) return;
    if (current.product.userFile) { toast(t('t_link_user')); return; }
    const url = encodeConfig(buildConfig());
    history.replaceState(null, '', url);
    toast((await copyLink(url)) ? t('t_link') : t('t_link_bar'));
  },
  ar: async () => {
    if (!current) return;
    selectPart(null);
    setLoading(0);
    try { await openAR(current.pivot, pickLang(current.product.title) || current.product.name); }
    catch (err) { showError(`AR: ${err.message}`); console.error(err); }
    finally { setLoading(null); }
  },
  downloadGLB: async () => {
    if (!current) return;
    selectPart(null);
    await downloadGLB(current.pivot, `${slug(current.product.name)}-configured.glb`);
  },
};

function setMode(mode) {
  state.mode = state.mode === mode ? 'select' : mode;
  document.body.dataset.mode = state.mode;
  document.querySelectorAll('[data-mode-btn]').forEach((b) => b.classList.toggle('active', b.dataset.modeBtn === state.mode));
  if (state.mode !== 'select') { selectPart(null); closeSheets(); }
  if (state.mode === 'measure') {
    if (current) ruler.radius = new THREE.Box3().setFromObject(current.pivot).getSize(new THREE.Vector3()).length() / 2;
    toast(t('t_measure'));
  }
}

function switchLanguage() {
  setLang(getLang() === 'vi' ? 'en' : 'vi');
  $('#btn-lang').textContent = getLang() === 'vi' ? 'EN' : 'VI';
  renderProductBar(products, loadProduct);
  setActiveProduct(current?.product);
  if (current) {
    renderProductCard(current.product);
    refreshVariants();
    selectPart(current.selected);
  }
}

function onKey(e) {
  if (e.target.closest?.('input, select, textarea, dialog')) return;
  switch (e.code) {
    case 'Space':
      e.preventDefault();
      state.autoRotate = !state.autoRotate;
      actions.onAutoRotate(state.autoRotate);
      break;
    case 'KeyR': actions.resetCamera(); break;
    case 'Escape': setMode('select'); selectPart(null); closeSheets(); break;
    case 'KeyU':
      state.upAxis = state.upAxis === 'y' ? 'z' : 'y';
      actions.onUpAxis();
      break;
    case 'KeyD':
      state.showDims = !state.showDims;
      actions.onDims(state.showDims);
      break;
    case 'KeyM': setMode('measure'); break;
    case 'KeyS': actions.screenshot(); break;
  }
}

// ---------- Share config ----------

function buildConfig() {
  return {
    product: current.product.name,
    variant: state.variant === '(default)' ? null : state.variant,
    parts: current.parts.map((p) => ({ id: p.id, preset: p.preset, color: p.color })),
    env: state.envName,
    bg: state.background,
    light: state.lightPreset,
    keepTexture: state.keepTexture,
    camera: { position: camera.position.toArray(), target: controls.target.toArray() },
  };
}

async function applyConfig(cfg) {
  if (cfg.variant && getVariantNames(current.gltf).includes(cfg.variant)) {
    state.variant = cfg.variant;
    await actions.onVariant(cfg.variant);
  }
  for (const { id, preset, color } of cfg.parts ?? []) {
    const part = current.parts[id];
    if (!part) continue;
    if (preset !== 'Original') applyMaterialPreset(part, preset, { keepTexture: !!cfg.keepTexture });
    if (color) setPartColor(part, `#${color}`, { removeTexture: !cfg.keepTexture });
  }
  if (cfg.light) { state.lightPreset = cfg.light; actions.onLightPreset(cfg.light); }
  if (cfg.env) await actions.onEnvironment(cfg.env);
  if (cfg.bg) { state.background = cfg.bg; actions.onBackground(); }
  updateLightSheet(state);
  if (cfg.camera) {
    state.autoRotate = false;
    actions.onAutoRotate(false);
    camera.position.fromArray(cfg.camera.position);
    controls.target.fromArray(cfg.camera.target);
    controls.update();
  }
}

// ---------- Toolbar, drag & drop ----------

function setupToolbar() {
  $('#btn-rotate').addEventListener('click', () => { state.autoRotate = !state.autoRotate; actions.onAutoRotate(state.autoRotate); });
  $('#btn-rotate').classList.toggle('active', state.autoRotate);
  document.querySelectorAll('[data-sheet]').forEach((b) => b.addEventListener('click', () => {
    if (state.mode !== 'select') setMode('select');
    openSheet(b.dataset.sheet);
  }));
  document.querySelectorAll('[data-mode-btn]').forEach((b) => b.addEventListener('click', () => setMode(b.dataset.modeBtn)));
  $('#btn-shot').addEventListener('click', actions.screenshot);
  $('#btn-reset-view').addEventListener('click', actions.resetCamera);
  $('#btn-download').addEventListener('click', actions.downloadGLB);
  $('#btn-share').addEventListener('click', actions.share);
  $('#btn-ar').addEventListener('click', actions.ar);
  $('#btn-lang').textContent = getLang() === 'vi' ? 'EN' : 'VI';
  $('#btn-lang').addEventListener('click', switchLanguage);
  $('#btn-help').addEventListener('click', () => showWelcome(true));
  $('#btn-clear-measure').addEventListener('click', () => { actions.clearMeasurements(); toast(t('t_cleared')); });
}

function setupDragAndDrop() {
  const overlay = $('#drop');
  let depth = 0;
  window.addEventListener('dragenter', (e) => { e.preventDefault(); depth++; overlay.classList.add('show'); });
  window.addEventListener('dragleave', () => { if (--depth <= 0) { depth = 0; overlay.classList.remove('show'); } });
  window.addEventListener('dragover', (e) => e.preventDefault());
  window.addEventListener('drop', (e) => {
    e.preventDefault();
    depth = 0;
    overlay.classList.remove('show');
    const files = [...(e.dataTransfer?.files ?? [])];
    if (files.length) loadFiles(files).catch((err) => showError(err.message));
  });

  const input = $('#file');
  $('#open').addEventListener('click', () => input.click());
  input.addEventListener('change', () => {
    if (input.files.length) loadFiles([...input.files]).catch((err) => showError(err.message));
    input.value = '';
  });
}

// ---------- UI helpers ----------

const slug = (s = 'model') => s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'model';

function setLoading(ratio) {
  const el = $('#loading');
  if (ratio === null) { el.classList.remove('show'); return; }
  el.classList.add('show');
  el.querySelector('span').textContent = ratio > 0 ? `${Math.round(ratio * 100)}%` : '';
}

let toastTimer = 0;
function toast(msg) {
  const el = $('#toast');
  el.textContent = msg;
  el.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.remove('show'), 2400);
}

function showError(msg) {
  const el = $('#error');
  el.textContent = msg;
  el.classList.add('show');
  clearTimeout(showError.timer);
  showError.timer = setTimeout(hideError, 8000);
}

function hideError() {
  $('#error').classList.remove('show');
}

// ---------- 8. Teaser (index.html?teaser=1) ----------

/** Teaser 15 giây: tải trước mọi model (để không thấy màn hình chờ), rồi xoay và đổi sản phẩm liên tục. */
async function startTeaser() {
  document.body.classList.add('teaser');
  controls.autoRotate = true;
  controls.autoRotateSpeed = 4;
  controls.enabled = false;
  state.background = 'blurred';
  state.blurriness = 0.35;
  await actions.onEnvironment('sunset');
  actions.onBackground();
  // Tải trước vào cache trình duyệt (OBJ kèm .mtl + texture cùng tên).
  const urls = products.flatMap((p) => (p.url.endsWith('.obj') ? [p.url, p.url.replace(/\.obj$/i, '.mtl'), p.url.replace(/\.obj$/i, '.png')] : [p.url]));
  await Promise.all(urls.map((u) => fetch(u).then((r) => r.blob()).catch(() => null)));
  let i = 0;
  setInterval(() => {
    i = (i + 1) % products.length;
    loadProduct(products[i]);
  }, TEASER_SECONDS * 1000);
}

// Gọi sau cùng để mọi const (vd. actions) đã được khởi tạo.
init();
