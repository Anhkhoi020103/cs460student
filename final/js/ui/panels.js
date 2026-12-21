// panels.js — phần giao diện "thân thiện": thẻ sản phẩm (giới thiệu, điểm nổi bật, giá + nút Mua), thanh sản phẩm,
// 3 bảng mở từ thanh công cụ phải (Màu sắc, Kích thước, Ánh sáng) và hướng dẫn lần đầu.
// Không chứa logic 3D: mỗi nút chỉ gọi callback mà main.js truyền vào.
import { t, pickLang, formatPrice } from './i18n.js';

const $ = (sel) => document.querySelector(sel);
const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; };

/** Màu gợi ý cho người dùng phổ thông (đặt tên để có title khi hover). */
export const SWATCHES = [
  ['#111111', 'Black'], ['#f5f5f0', 'White'], ['#8a8f98', 'Grey'], ['#c0392b', 'Red'], ['#e67e22', 'Orange'],
  ['#f1c40f', 'Yellow'], ['#27ae60', 'Green'], ['#1abc9c', 'Teal'], ['#2f6bff', 'Blue'], ['#1f2a56', 'Navy'],
  ['#8e44ad', 'Purple'], ['#f4a7b9', 'Pink'], ['#8b5a2b', 'Brown'], ['#d9c3a5', 'Beige'], ['#b08d57', 'Bronze'],
  ['#556b2f', 'Olive'], ['#7b1e3a', 'Wine'],
];

/** Chất liệu đơn giản → tên preset trong materials.js. */
export const SIMPLE_MATERIALS = [
  ['m_original', 'Original'], ['m_matte', 'Matte plastic'], ['m_glossy', 'Glossy plastic'], ['m_metal', 'Brushed metal'],
  ['m_chrome', 'Chrome'], ['m_leather', 'Leather'], ['m_fabric', 'Fabric'],
];

/** Lựa chọn của bảng Ánh sáng: [khoá i18n, giá trị]. Giá trị khớp LIGHT_PRESETS / ENVIRONMENTS. */
export const LIGHT_CHOICES = [['l_studio', 'studio'], ['l_sunset', 'sunset'], ['l_dramatic', 'dramatic'], ['l_showroom', 'showroom']];
export const ENV_CHOICES = [['e_studio', 'studio'], ['e_sunset', 'sunset'], ['e_city', 'city'], ['e_quarry', 'quarry'], ['e_none', 'none']];
export const BG_CHOICES = [['bg_gradient', 'gradient'], ['bg_hdri', 'hdri'], ['bg_blurred', 'blurred']];

export const SIMPLE_REFERENCES = [['ref_none', 'none'], ['ref_can', 'can'], ['ref_phone', 'phone'], ['ref_desk', 'desk'], ['ref_person', 'person']];

// ---------- Thẻ sản phẩm ----------

/**
 * @param {object} product  từ products.json, hoặc { name, userFile, credit:{name,author,license,url} } cho mẫu Sketchfab/file riêng
 */
export function renderProductCard(product) {
  if (!product) return;
  $('#pc-name').textContent = pickLang(product.title) || product.name;
  $('#pc-summary').textContent = pickLang(product.summary) || (product.userFile && !product.credit ? t('your_file') : '');
  const hl = $('#pc-highlights');
  hl.textContent = '';
  for (const h of product.highlights ?? []) hl.appendChild(el('li', null, pickLang(h)));

  const buy = $('#pc-buy');
  const icon = $('#pc-buy-icon');
  const label = $('#pc-buy-label');
  buy.classList.remove('secondary');
  $('#pc-price-row').hidden = false;
  if (product.buy?.url) {
    // Sản phẩm trong danh mục: chỉ giá + nút Mua (không ghi chú thêm cho gọn).
    $('#pc-price').textContent = formatPrice(product.buy.price, product.buy.currency);
    $('#pc-store').textContent = '';
    buy.href = product.buy.url;
    label.dataset.i18n = 'buy';
    label.textContent = t('buy');
    icon.textContent = '🛒';
  } else if (product.credit?.url) {
    // Mẫu Sketchfab: không bán, nút dẫn về trang mẫu gốc (ghi công tác giả).
    $('#pc-price').textContent = '';
    $('#pc-store').textContent = t('not_for_sale');
    buy.href = product.credit.url;
    buy.classList.add('secondary');
    label.dataset.i18n = 'view_on_sketchfab';
    label.textContent = t('view_on_sketchfab');
    icon.textContent = '↗';
  } else {
    // File người dùng tự mở: không có giá, không có nút Mua (chỉ xem và chỉnh).
    $('#pc-price-row').hidden = true;
    buy.removeAttribute('href');
  }

  const credit = $('#pc-credit');
  credit.textContent = '';
  // Chỉ ghi công tác giả cho mẫu Sketchfab (bắt buộc theo license). Nguồn của sản phẩm trong danh mục nằm ở hộp hướng dẫn (?) và README.
  if (product.credit && typeof product.credit === 'object') credit.textContent = t('model_by', product.credit);
}

// ---------- Thanh sản phẩm ----------

/**
 * @param {object[]} products
 * @param {(p: object) => void} onSelect
 */
export function renderProductBar(products, onSelect) {
  const bar = $('#products');
  bar.textContent = '';
  for (const p of products) {
    const btn = el('button', 'product');
    const thumb = el('span', 'thumb');
    if (p.thumbnail) { const img = el('img'); img.src = p.thumbnail; img.alt = ''; thumb.appendChild(img); }
    else thumb.textContent = p.icon ?? '📦';
    const text = el('span');
    text.append(el('b', null, pickLang(p.title) || p.name), el('small', null, p.buy ? formatPrice(p.buy.price, p.buy.currency) : p.credit?.author ?? ''));
    btn.append(thumb, text);
    btn.addEventListener('click', () => onSelect(p));
    p._button = btn;
    bar.appendChild(btn);
  }
}

export function setActiveProduct(product) {
  document.querySelectorAll('#products .product').forEach((b) => b.classList.toggle('active', b === product?._button));
}

// ---------- Bảng (sheet) ----------

export function openSheet(name) {
  for (const s of document.querySelectorAll('.sheet')) s.hidden = s.id !== `sheet-${name}` ? true : !s.hidden;
  document.querySelectorAll('[data-sheet]').forEach((b) => b.classList.toggle('active', !$(`#sheet-${b.dataset.sheet}`).hidden));
}

export function closeSheets() {
  document.querySelectorAll('.sheet').forEach((s) => { s.hidden = true; });
  document.querySelectorAll('[data-sheet]').forEach((b) => b.classList.remove('active'));
}

export const isSheetOpen = (name) => !$(`#sheet-${name}`).hidden;

/**
 * Dựng nội dung cố định của bảng Màu sắc + Kích thước (1 lần).
 * @param {{ onColor, onMaterial, onReset, onKeepTexture, onDims, onReference, onFlip, onRealSize }} cb
 */
export function buildSheets(cb) {
  const sw = $('#swatches');
  for (const [hex, name] of SWATCHES) {
    const b = el('button', 'swatch');
    b.style.background = hex;
    b.title = name;
    b.dataset.hex = hex;
    b.addEventListener('click', () => cb.onColor(hex));
    sw.appendChild(b);
  }
  const custom = el('label', 'swatch custom');
  custom.dataset.i18nTitle = 'custom_color';
  const input = el('input');
  input.type = 'color';
  input.addEventListener('input', () => cb.onColor(input.value));
  custom.appendChild(input);
  sw.appendChild(custom);

  const mc = $('#material-chips');
  for (const [key, preset] of SIMPLE_MATERIALS) {
    const b = el('button', 'chip', t(key));
    b.dataset.i18n = key;
    b.dataset.preset = preset;
    b.addEventListener('click', () => cb.onMaterial(preset));
    mc.appendChild(b);
  }
  $('#btn-reset-mat').addEventListener('click', cb.onReset);

  const rc = $('#ref-chips');
  for (const [key, ref] of SIMPLE_REFERENCES) {
    const b = el('button', 'chip', t(key));
    b.dataset.i18n = key;
    b.dataset.ref = ref;
    b.addEventListener('click', () => cb.onReference(ref));
    rc.appendChild(b);
  }
  $('#chk-dims').addEventListener('change', (e) => cb.onDims(e.target.checked));
  $('#chk-texture').addEventListener('change', (e) => cb.onKeepTexture(e.target.checked));
  $('#btn-flip').addEventListener('click', cb.onFlip);
  $('#real-size-form').addEventListener('submit', (e) => {
    e.preventDefault();
    const cm = parseFloat($('#real-size-input').value);
    if (cm > 0) cb.onRealSize(cm);
  });

  document.querySelectorAll('.sheet [data-close]').forEach((b) => b.addEventListener('click', closeSheets));
}

/** Danh sách phiên bản màu (colorway) của model hiện tại. */
export function renderVariants(names, active, onVariant) {
  const box = $('#variant-chips');
  box.textContent = '';
  $('#variant-block').hidden = names.length === 0;
  for (const n of ['(default)', ...names]) {
    const b = el('button', 'chip', n === '(default)' ? t('m_original') : n);
    b.classList.toggle('active', n === active);
    b.addEventListener('click', () => onVariant(n));
    box.appendChild(b);
  }
}

/** Cập nhật bảng Màu sắc theo bộ phận đang chọn. label = tên hiển thị (vd. "Cả sản phẩm" cho bản scan 1 mesh). */
export function updateColorSheet(part, colorHex, label = part?.name) {
  $('#part-name').textContent = part ? label : '—';
  $('#part-hint').hidden = !!part;
  document.querySelectorAll('#swatches .swatch[data-hex]').forEach((b) => b.classList.toggle('active', !!part && b.dataset.hex === colorHex));
  document.querySelectorAll('#material-chips .chip').forEach((b) => b.classList.toggle('active', !!part && b.dataset.preset === part.preset));
}

export function updateSizeSheet({ dimensions, showDims, reference, maxSizeCm, userFile }) {
  $('#size-value').textContent = dimensions;
  // Ô "Kích thước thật" chỉ hiện cho file tự mở (sản phẩm trong danh mục là bản scan đúng kích thước).
  $('#real-size-block').hidden = !userFile;
  if (maxSizeCm && document.activeElement !== $('#real-size-input')) $('#real-size-input').value = maxSizeCm;
  $('#chk-dims').checked = showDims;
  document.querySelectorAll('#ref-chips .chip').forEach((b) => b.classList.toggle('active', b.dataset.ref === reference));
}

// ---------- Bảng Ánh sáng & nền ----------

const addChips = (box, choices, onPick, attr) => {
  for (const [key, value] of choices) {
    const b = el('button', 'chip', t(key));
    b.dataset.i18n = key;
    b.dataset[attr] = value;
    b.addEventListener('click', () => onPick(value));
    $(box).appendChild(b);
  }
};

/**
 * Dựng bảng Ánh sáng (1 lần). Thanh trượt gọi callback liên tục khi kéo.
 * @param {{ onLightPreset, onExposure, onKeyIntensity, onShadow, onEnvironment, onEnvIntensity, onBackground, onBlur, onTransparent, onReset }} cb
 */
export function buildLightSheet(cb) {
  addChips('#light-chips', LIGHT_CHOICES, cb.onLightPreset, 'value');
  addChips('#env-chips', ENV_CHOICES, cb.onEnvironment, 'value');
  addChips('#bg-chips', BG_CHOICES, cb.onBackground, 'value');
  const range = (id, fn) => $(id).addEventListener('input', (e) => fn(parseFloat(e.target.value)));
  range('#rng-exposure', cb.onExposure);
  range('#rng-key', cb.onKeyIntensity);
  range('#rng-env', cb.onEnvIntensity);
  range('#rng-blur', cb.onBlur);
  $('#chk-shadows').addEventListener('change', (e) => cb.onShadow(e.target.checked));
  $('#chk-transparent').addEventListener('change', (e) => cb.onTransparent(e.target.checked));
  $('#btn-light-reset').addEventListener('click', cb.onReset);
}

/** Đồng bộ bảng Ánh sáng với state (sau khi đổi preset, mở link chia sẻ, về mặc định…). */
export function updateLightSheet(s) {
  const mark = (box, v) => document.querySelectorAll(`${box} .chip`).forEach((b) => b.classList.toggle('active', b.dataset.value === v));
  mark('#light-chips', s.lightPreset);
  mark('#env-chips', s.envName);
  mark('#bg-chips', s.background);
  $('#rng-exposure').value = s.exposure;
  $('#rng-key').value = s.keyIntensity;
  $('#rng-env').value = s.envIntensity;
  $('#rng-blur').value = s.blurriness;
  $('#rng-blur').closest('label').hidden = s.background !== 'blurred';
  $('#chk-shadows').checked = s.shadows;
  $('#chk-transparent').checked = s.transparentShot;
}

// ---------- Hướng dẫn lần đầu ----------

export function showWelcome(force = false) {
  const seen = (() => { try { return localStorage.getItem('showroom3d_welcome') === '1'; } catch { return false; } })();
  if (seen && !force) return;
  const dlg = $('#welcome');
  dlg.addEventListener('close', () => { try { localStorage.setItem('showroom3d_welcome', '1'); } catch { /* bỏ qua */ } }, { once: true });
  dlg.showModal();
}
