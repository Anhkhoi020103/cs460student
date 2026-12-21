// ar.js — "View in your room": xuất model ĐÚNG cấu hình hiện tại ra .glb rồi mở bằng <model-viewer> để xem AR.
// Android (Chrome + ARCore): WebXR ngay trong trình duyệt. iOS (Safari): Quick Look, model-viewer tự tạo USDZ.
// ar-scale="fixed" → sản phẩm hiện đúng kích thước thật trong phòng (glTF đơn vị mét).
import { GLTFExporter } from 'three/addons/exporters/GLTFExporter.js';
import { t } from '../ui/i18n.js';
import { downloadBlob } from './download.js';

const MODEL_VIEWER_URL = 'https://cdn.jsdelivr.net/npm/@google/model-viewer@4.0.0/dist/model-viewer.min.js';
let mvLoaded = null;

/** Xuất object ra GLB (Blob). */
export async function exportGLB(object) {
  const exporter = new GLTFExporter();
  const buffer = await exporter.parseAsync(object, { binary: true, onlyVisible: true, maxTextureSize: 2048 });
  return new Blob([buffer], { type: 'model/gltf-binary' });
}

/** Tải file .glb của cấu hình hiện tại (để nhúng vào web bán hàng / gửi khách). */
export async function downloadGLB(object, filename) {
  downloadBlob(await exportGLB(object), filename);
}

/**
 * Mở hộp thoại AR với model hiện tại.
 * @param {THREE.Object3D} object  pivot của model (đã chuẩn hoá, đơn vị mét)
 * @param {string} name
 */
export async function openAR(object, name) {
  mvLoaded ??= import(MODEL_VIEWER_URL);
  const [blob] = await Promise.all([exportGLB(object), mvLoaded]);
  const url = URL.createObjectURL(blob);

  const dlg = document.getElementById('ar-dialog');
  const slot = dlg.querySelector('.mv-slot');
  slot.innerHTML = '';
  const mv = document.createElement('model-viewer');
  Object.entries({
    src: url, alt: name, ar: '', 'ar-modes': 'webxr quick-look', 'ar-scale': 'fixed',
    'camera-controls': '', 'shadow-intensity': '1', exposure: '1', 'environment-image': 'neutral',
    'auto-rotate': '',
  }).forEach(([k, v]) => mv.setAttribute(k, v));
  mv.innerHTML = `<button slot="ar-button" class="ar-btn">${t('ar_place')}</button>`;
  slot.appendChild(mv);

  const status = dlg.querySelector('.ar-status');
  status.textContent = t('ar_checking');
  mv.addEventListener('load', () => {
    status.textContent = mv.canActivateAR ? t('ar_ok') : t('ar_no');
  });
  mv.addEventListener('ar-status', (e) => { if (e.detail.status === 'failed') status.textContent = t('ar_failed'); });

  dlg.querySelector('.close').onclick = () => { dlg.close(); slot.innerHTML = ''; URL.revokeObjectURL(url); };
  dlg.showModal();
}
