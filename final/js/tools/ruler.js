// ruler.js — "Will it fit on my desk?": kích thước W×H×D tự động, đo tay 2 điểm, vật tham chiếu.
import * as THREE from 'three';
import { CSS2DObject } from 'three/addons/renderers/CSS2DRenderer.js';

const fmt = (m) => (m >= 1 ? `${(m * 100).toFixed(0)} cm` : `${(m * 100).toFixed(1)} cm`);

function label(text, cls = 'label') {
  const el = document.createElement('div');
  el.className = cls;
  el.textContent = text;
  return new CSS2DObject(el);
}

function line(a, b, color) {
  const geo = new THREE.BufferGeometry().setFromPoints([a, b]);
  const mat = new THREE.LineBasicMaterial({ color, depthTest: false, transparent: true });
  const l = new THREE.Line(geo, mat);
  l.renderOrder = 998;
  return l;
}

/** Tham chiếu kích thước thật (đơn vị mét). */
export const REFERENCES = {
  none:   'None',
  can:    'Soda can (12 cm)',
  phone:  'Phone (15 cm)',
  desk:   'Desk 120 × 60 × 75 cm',
  person: 'Person (170 cm)',
};

export class Ruler {
  /** @param {THREE.Scene} scene */
  constructor(scene) {
    this.scene = scene;
    this.dimGroup = new THREE.Group();     // kích thước tự động
    this.measureGroup = new THREE.Group(); // các phép đo tay
    this.refGroup = new THREE.Group();     // vật tham chiếu
    scene.add(this.dimGroup, this.measureGroup, this.refGroup);
    this.pending = null;  // điểm đầu của phép đo đang làm
    this.radius = 0.1;
    this.measurements = [];
  }

  /** Vẽ 3 cạnh W (x), H (y), D (z) của bounding box quanh model kèm nhãn cm. */
  showDimensions(model, visible = true) {
    clearGroup(this.dimGroup);
    if (!visible || !model) return;
    const box = new THREE.Box3().setFromObject(model);
    const { min, max } = box;
    const size = box.getSize(new THREE.Vector3());
    this.radius = size.length() / 2;
    const o = this.radius * 0.08; // khoảng hở để đường kích thước không dính vào model
    const col = 0x2f80ff;

    const w0 = new THREE.Vector3(min.x, 0.001, max.z + o), w1 = new THREE.Vector3(max.x, 0.001, max.z + o);
    const h0 = new THREE.Vector3(max.x + o, 0, max.z + o), h1 = new THREE.Vector3(max.x + o, max.y, max.z + o);
    const d0 = new THREE.Vector3(max.x + o, 0.001, min.z), d1 = new THREE.Vector3(max.x + o, 0.001, max.z);

    for (const [a, b, t] of [[w0, w1, `W ${fmt(size.x)}`], [h0, h1, `H ${fmt(size.y)}`], [d0, d1, `D ${fmt(size.z)}`]]) {
      this.dimGroup.add(line(a, b, col));
      const l = label(t, 'label dim');
      l.position.copy(a).lerp(b, 0.5);
      this.dimGroup.add(l);
    }
  }

  /**
   * Thêm 1 điểm đo. Điểm thứ 2 tạo đoạn thẳng + nhãn khoảng cách.
   * @param {THREE.Vector3} point toạ độ world
   * @returns {number|null} khoảng cách (m) khi hoàn tất 1 phép đo
   */
  addPoint(point) {
    const dotR = Math.max(this.radius * 0.012, 0.002);
    const dot = new THREE.Mesh(new THREE.SphereGeometry(dotR, 12, 8), new THREE.MeshBasicMaterial({ color: 0xff3b30, depthTest: false }));
    dot.renderOrder = 999;
    dot.position.copy(point);
    this.measureGroup.add(dot);

    if (!this.pending) { this.pending = point.clone(); return null; }
    const a = this.pending, b = point.clone();
    this.pending = null;
    const d = a.distanceTo(b);
    this.measureGroup.add(line(a, b, 0xff3b30));
    const l = label(fmt(d), 'label measure');
    l.position.copy(a).lerp(b, 0.5);
    this.measureGroup.add(l);
    this.measurements.push(d);
    return d;
  }

  /** Xoá mọi phép đo tay. */
  clear() {
    clearGroup(this.measureGroup);
    this.pending = null;
    this.measurements = [];
  }

  /**
   * Đặt vật tham chiếu cạnh model (bên phải, cách 1 khoảng) để so tỉ lệ.
   * @param {keyof REFERENCES} type
   * @param {THREE.Object3D} model
   */
  setReference(type, model) {
    clearGroup(this.refGroup);
    if (type === 'none' || !model) return;
    const box = new THREE.Box3().setFromObject(model);
    const obj = buildReference(type);
    const rb = new THREE.Box3().setFromObject(obj);
    const gap = 0.05 + box.getSize(new THREE.Vector3()).x * 0.1;
    obj.position.x = box.max.x + gap - rb.min.x;
    obj.position.z = (box.min.z + box.max.z) / 2 - (rb.min.z + rb.max.z) / 2;
    this.refGroup.add(obj);
    const l = label(REFERENCES[type], 'label ref');
    l.position.set(obj.position.x + (rb.min.x + rb.max.x) / 2, rb.max.y + 0.02, obj.position.z);
    this.refGroup.add(l);
  }

  /** Dọn sạch tất cả (khi đổi model). */
  reset() {
    clearGroup(this.dimGroup);
    clearGroup(this.refGroup);
    this.clear();
  }
}

function buildReference(type) {
  const g = new THREE.Group();
  const mat = (color, rough = 0.6, metal = 0) => new THREE.MeshStandardMaterial({ color, roughness: rough, metalness: metal });
  const add = (geo, m, x, y, z) => { const mesh = new THREE.Mesh(geo, m); mesh.position.set(x, y, z); mesh.castShadow = mesh.receiveShadow = true; g.add(mesh); return mesh; };

  if (type === 'can') {
    add(new THREE.CylinderGeometry(0.033, 0.033, 0.122, 32), mat(0xd62d20, 0.3, 0.6), 0, 0.061, 0);
  } else if (type === 'phone') {
    add(new THREE.BoxGeometry(0.0715, 0.147, 0.008), mat(0x1c1c1e, 0.2, 0.3), 0, 0.0735, 0);
  } else if (type === 'desk') {
    const wood = mat(0xb08158, 0.5), metal = mat(0x333333, 0.4, 0.8);
    add(new THREE.BoxGeometry(1.2, 0.025, 0.6), wood, 0, 0.7375, 0);
    for (const [x, z] of [[-0.56, -0.26], [0.56, -0.26], [-0.56, 0.26], [0.56, 0.26]]) {
      add(new THREE.BoxGeometry(0.04, 0.725, 0.04), metal, x, 0.3625, z);
    }
  } else if (type === 'person') {
    // Hình người tối giản: thân capsule + đầu, cao tổng 1.70 m.
    const m = mat(0x8a94a6, 0.8);
    add(new THREE.CapsuleGeometry(0.17, 1.1, 8, 16), m, 0, 0.72, 0); // đáy capsule chạm y = 0
    add(new THREE.SphereGeometry(0.11, 24, 16), m, 0, 1.59, 0);
  }
  return g;
}

function clearGroup(group) {
  for (const child of [...group.children]) {
    child.traverse((o) => {
      o.geometry?.dispose();
      o.material?.dispose();
    });
    child.removeFromParent(); // CSS2DObject tự gỡ element khi bị remove
  }
}
