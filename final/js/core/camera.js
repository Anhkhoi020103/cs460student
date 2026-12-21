// camera.js — camera phối cảnh, OrbitControls và frameObject() tự canh khung model.
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';

export function createCamera() {
  const camera = new THREE.PerspectiveCamera(40, window.innerWidth / window.innerHeight, 0.01, 100);
  camera.position.set(1.5, 1, 2.5);
  return camera;
}

/**
 * OrbitControls có damping, không cho chui xuống sàn, autoRotate bật/tắt được.
 */
export function createControls(camera, domElement) {
  const controls = new OrbitControls(camera, domElement);
  controls.enableDamping = true;
  controls.dampingFactor = 0.08;
  controls.maxPolarAngle = Math.PI / 2 - 0.05; // không nhìn từ dưới sàn lên
  controls.autoRotate = true;
  controls.autoRotateSpeed = 1.5;
  controls.screenSpacePanning = true;
  return controls;
}

/**
 * Đặt camera sao cho cả model nằm vừa khung hình.
 * Khoảng cách d = r / sin(fov/2) với r là bán kính bounding sphere
 * (dùng fov nhỏ hơn giữa chiều dọc và chiều ngang để không bị cắt khi màn hình dọc).
 * Đồng thời cập nhật near/far và giới hạn zoom theo kích thước model.
 *
 * @param {THREE.Object3D | THREE.Box3} object  object hoặc Box3 (vd. hợp của model + vật tham chiếu)
 * @param {THREE.PerspectiveCamera} camera
 * @param {OrbitControls} controls
 * @param {{ direction?: THREE.Vector3, padding?: number }} [opts]
 * @returns {{ center: THREE.Vector3, radius: number }}
 */
export function frameObject(object, camera, controls, opts = {}) {
  const { direction = new THREE.Vector3(0.6, 0.35, 1), padding = 1.15 } = opts;
  const box = object.isBox3 ? object : new THREE.Box3().setFromObject(object);
  const sphere = box.getBoundingSphere(new THREE.Sphere());
  const r = Math.max(sphere.radius, 1e-3);

  const vFov = THREE.MathUtils.degToRad(camera.fov);
  const hFov = 2 * Math.atan(Math.tan(vFov / 2) * camera.aspect);
  const fov = Math.min(vFov, hFov);
  const dist = (r / Math.sin(fov / 2)) * padding;

  const dir = direction.clone().normalize();
  camera.position.copy(sphere.center).addScaledVector(dir, dist);
  camera.near = dist / 100;
  camera.far = dist * 100;
  camera.updateProjectionMatrix();

  controls.target.copy(sphere.center);
  controls.minDistance = r * 0.5;
  controls.maxDistance = dist * 4;
  controls.update();

  return { center: sphere.center, radius: r };
}
