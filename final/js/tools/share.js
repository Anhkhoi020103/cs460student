// share.js — link chia sẻ cấu hình: sản phẩm + colorway + màu/vật liệu từng bộ phận + đèn/HDRI + góc camera.
// Tất cả nằm trong URL hash (#...), không cần server: gửi link là người nhận thấy đúng cấu hình.
import { MATERIAL_PRESETS } from '../model/materials.js';

const PRESET_NAMES = Object.keys(MATERIAL_PRESETS);
const r3 = (v) => +v.toFixed(3);

/**
 * @typedef {{ product: string, variant?: string|null,
 *   parts?: { id: number, preset: string, color: string|null }[],
 *   env?: string, bg?: string, light?: string,
 *   camera?: { position: number[], target: number[] } }} ShareConfig
 */

/** @param {ShareConfig} cfg @returns {string} URL đầy đủ */
export function encodeConfig(cfg) {
  const q = new URLSearchParams();
  q.set('p', cfg.product);
  if (cfg.variant) q.set('v', cfg.variant);
  const parts = (cfg.parts ?? [])
    .filter((p) => p.preset !== 'Original' || p.color)
    .map((p) => `${p.id}.${PRESET_NAMES.indexOf(p.preset)}.${p.color ?? ''}`);
  if (parts.length) q.set('m', parts.join('~'));
  if (cfg.env) q.set('e', cfg.env);
  if (cfg.bg) q.set('b', cfg.bg);
  if (cfg.light) q.set('l', cfg.light);
  if (cfg.keepTexture) q.set('t', '1');
  if (cfg.camera) q.set('c', [...cfg.camera.position, ...cfg.camera.target].map(r3).join(','));
  const base = location.href.split('#')[0];
  return `${base}#${q.toString()}`;
}

/** @param {string} hash location.hash @returns {ShareConfig|null} */
export function decodeConfig(hash) {
  const raw = hash.replace(/^#/, '');
  if (!raw) return null;
  const q = new URLSearchParams(raw);
  if (!q.get('p')) return null;
  const cfg = { product: q.get('p'), variant: q.get('v'), env: q.get('e'), bg: q.get('b'), light: q.get('l'), keepTexture: q.get('t') === '1' };
  cfg.parts = (q.get('m') ?? '').split('~').filter(Boolean).map((s) => {
    const [id, pi, color] = s.split('.');
    return { id: +id, preset: PRESET_NAMES[+pi] ?? 'Original', color: /^[0-9a-f]{6}$/i.test(color) ? color : null };
  });
  const c = (q.get('c') ?? '').split(',').map(Number);
  if (c.length === 6 && c.every(Number.isFinite)) cfg.camera = { position: c.slice(0, 3), target: c.slice(3) };
  return cfg;
}

/** Copy link vào clipboard (fallback: prompt để người dùng tự copy). */
export async function copyLink(url) {
  try {
    await navigator.clipboard.writeText(url);
    return true;
  } catch {
    window.prompt('Copy link này:', url);
    return false;
  }
}
