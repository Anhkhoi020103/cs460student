// ground.js — sàn chỉ nhận bóng (ShadowMaterial) để model "đứng" trên nền trong suốt.
import * as THREE from 'three';

export function createGround() {
  const ground = new THREE.Mesh(
    new THREE.PlaneGeometry(1, 1),
    new THREE.ShadowMaterial({ opacity: 0.25 }),
  );
  ground.rotation.x = -Math.PI / 2;
  ground.receiveShadow = true;
  ground.name = 'Ground';
  return ground;
}

/** Phóng sàn theo kích thước model (sàn luôn ở y = 0 vì normalizeModel đặt đáy ở đó). */
export function fitGround(ground, radius) {
  const s = radius * 12;
  ground.scale.set(s, s, 1);
}
