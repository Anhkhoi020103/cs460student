// lights.js — đèn studio 3 điểm (key/fill/rim) + hemisphere, và các preset.
import * as THREE from 'three';

/**
 * @param {THREE.Scene} scene
 * @returns {{ key: THREE.DirectionalLight, fill: THREE.DirectionalLight, rim: THREE.DirectionalLight, hemi: THREE.HemisphereLight }}
 */
export function createStudioLights(scene) {
  const key = new THREE.DirectionalLight(0xffffff, 2.5);
  key.castShadow = true;
  key.shadow.mapSize.set(2048, 2048);
  key.shadow.bias = -0.0005;
  key.shadow.normalBias = 0.02;

  const fill = new THREE.DirectionalLight(0xdfe8ff, 0.8);
  const rim = new THREE.DirectionalLight(0xffffff, 1.6);
  const hemi = new THREE.HemisphereLight(0xffffff, 0x444444, 0.4);

  scene.add(key, key.target, fill, rim, hemi);
  // lights.userData sẽ giữ tâm + bán kính model (gán trong fitLightsToModel) để đổi preset xong đặt lại đèn đúng chỗ.
  const lights = { key, fill, rim, hemi };
  applyLightPreset(lights, 'studio');
  return lights;
}

// Hướng đèn tính theo đơn vị bán kính model (nhân với radius trong fitLightsToModel).
export const LIGHT_PRESETS = {
  studio:   { key: [ 1.0, 1.6,  1.2, 0xffffff, 2.5], fill: [-1.4, 0.8,  0.8, 0xdfe8ff, 0.8], rim: [-0.6, 1.2, -1.6, 0xffffff, 1.6], hemi: 0.4 },
  sunset:   { key: [ 1.6, 0.5,  0.6, 0xffa25c, 3.0], fill: [-1.2, 0.6,  1.0, 0x6b7cff, 0.5], rim: [-1.0, 0.8, -1.4, 0xffd2a0, 1.2], hemi: 0.25 },
  dramatic: { key: [ 0.4, 2.0,  0.6, 0xffffff, 3.5], fill: [-1.4, 0.4,  0.8, 0xffffff, 0.0], rim: [-0.4, 0.9, -1.8, 0x9fc7ff, 2.5], hemi: 0.05 },
  showroom: { key: [ 1.0, 2.0,  1.0, 0xffffff, 0.8], fill: [-1.4, 0.8,  0.8, 0xffffff, 0.2], rim: [-0.6, 1.2, -1.6, 0xffffff, 0.4], hemi: 0.2 },
};

/**
 * Đổi preset đèn: 'studio' | 'sunset' | 'dramatic' | 'showroom'.
 * Lưu hướng chuẩn hoá vào userData.dir; vị trí thật đặt trong fitLightsToModel().
 */
export function applyLightPreset(lights, name) {
  const p = LIGHT_PRESETS[name] ?? LIGHT_PRESETS.studio;
  for (const id of ['key', 'fill', 'rim']) {
    const [x, y, z, color, intensity] = p[id];
    lights[id].userData.dir = new THREE.Vector3(x, y, z);
    lights[id].color.set(color);
    lights[id].intensity = intensity;
  }
  lights.hemi.intensity = p.hemi;
  if (lights.userData?.center) fitLightsToModel(lights, lights.userData.center, lights.userData.radius);
}

/**
 * Đặt đèn quanh model theo tâm + bán kính, và co khung shadow camera vừa model
 * (bóng sắc nét cho cả chiếc giày 30 cm lẫn chiếc ghế 1 m).
 */
export function fitLightsToModel(lights, center, radius) {
  lights.userData = { center: center.clone(), radius };
  for (const id of ['key', 'fill', 'rim']) {
    const l = lights[id];
    l.position.copy(center).addScaledVector(l.userData.dir, radius * 3);
    l.target.position.copy(center);
    l.target.updateMatrixWorld();
  }
  const cam = lights.key.shadow.camera;
  const s = radius * 1.6;
  cam.left = -s; cam.right = s; cam.top = s; cam.bottom = -s;
  cam.near = radius * 0.1;
  cam.far = radius * 8;
  cam.updateProjectionMatrix();
}
