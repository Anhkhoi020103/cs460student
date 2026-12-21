// screenshot.js — render 1 frame rồi tải PNG (renderer có preserveDrawingBuffer).
import { downloadBlob } from './download.js';

/**
 * @param {THREE.WebGLRenderer} renderer
 * @param {THREE.Scene} scene
 * @param {THREE.Camera} camera
 * @param {{ transparent?: boolean, filename?: string, scale?: number }} [opts]
 *   transparent: nền trong suốt (bỏ background HDRI), scale: chụp độ phân giải cao hơn màn hình
 */
export async function takeScreenshot(renderer, scene, camera, { transparent = false, filename = 'showroom3d.png', scale = 2 } = {}) {
  const oldBg = scene.background;
  const oldRatio = renderer.getPixelRatio();
  if (transparent) scene.background = null;
  renderer.setPixelRatio(oldRatio * scale);
  renderer.render(scene, camera);

  let blob = await new Promise((r) => renderer.domElement.toBlob(r, 'image/png'));
  // Không trong suốt: ghép lên đúng nền gradient đang hiện (canvas alpha → PNG sẽ trong suốt nếu không ghép).
  if (!transparent && !oldBg) blob = await flattenOnBackground(renderer.domElement);

  scene.background = oldBg;
  renderer.setPixelRatio(oldRatio);
  renderer.render(scene, camera);

  downloadBlob(blob, filename);
  return blob;
}

function flattenOnBackground(canvas) {
  const c = document.createElement('canvas');
  c.width = canvas.width; c.height = canvas.height;
  const ctx = c.getContext('2d');
  const g = ctx.createRadialGradient(c.width / 2, c.height * 0.35, 0, c.width / 2, c.height * 0.35, Math.max(c.width, c.height) * 0.75);
  const css = getComputedStyle(document.documentElement);
  const color = (v, fallback) => css.getPropertyValue(v).trim() || fallback;
  g.addColorStop(0, color('--bg1', '#ffffff')); g.addColorStop(0.55, color('--bg2', '#eef0f4')); g.addColorStop(1, color('--bg3', '#d5d9e0'));
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, c.width, c.height);
  ctx.drawImage(canvas, 0, 0);
  return new Promise((r) => c.toBlob(r, 'image/png'));
}
