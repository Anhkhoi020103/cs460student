// picker.js — raycast dùng chung cho chọn bộ phận / đo.
// Chỉ tính là "click" khi chuột không kéo (< 5px) để không đụng OrbitControls.
import * as THREE from 'three';

const raycaster = new THREE.Raycaster();
const ndc = new THREE.Vector2();

/**
 * Raycast từ vị trí chuột vào danh sách object.
 * @returns {THREE.Intersection | null} giao điểm đầu tiên với mesh đang hiện
 */
export function pick(event, camera, targets, domElement) {
  const rect = domElement.getBoundingClientRect();
  ndc.set(((event.clientX - rect.left) / rect.width) * 2 - 1, -((event.clientY - rect.top) / rect.height) * 2 + 1);
  raycaster.setFromCamera(ndc, camera);
  const hits = raycaster.intersectObjects(targets, true);
  return hits.find((h) => h.object.isMesh && isVisible(h.object)) ?? null;
}

function isVisible(obj) {
  for (let o = obj; o; o = o.parent) if (!o.visible) return false;
  return true;
}

/**
 * Gắn listener click-không-kéo lên canvas.
 * @param {HTMLElement} domElement
 * @param {(event: PointerEvent) => void} onClick
 * @param {number} [threshold=5] px
 * @returns {() => void} hàm gỡ listener
 */
export function onStaticClick(domElement, onClick, threshold = 5) {
  let down = null;
  const pd = (e) => { if (e.button === 0) down = { x: e.clientX, y: e.clientY }; };
  const pu = (e) => {
    if (!down || e.button !== 0) return;
    const moved = Math.hypot(e.clientX - down.x, e.clientY - down.y);
    down = null;
    if (moved < threshold) onClick(e);
  };
  domElement.addEventListener('pointerdown', pd);
  domElement.addEventListener('pointerup', pu);
  return () => { domElement.removeEventListener('pointerdown', pd); domElement.removeEventListener('pointerup', pu); };
}

