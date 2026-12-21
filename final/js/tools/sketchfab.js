// sketchfab.js — tìm và tải mẫu 3D miễn phí (có thể tải về) từ Sketchfab Data API v3.
//  - Tìm kiếm: công khai, không cần đăng nhập.
//  - Tải về: cần mã API của người dùng (Sketchfab → Settings → Password & API → API Token).
//    Mã chỉ lưu trong localStorage của trình duyệt, không gửi đi đâu khác ngoài api.sketchfab.com.
// Tài liệu: https://sketchfab.com/developers/data-api/v3 , https://sketchfab.com/developers/download-api
import { unzipSync } from 'fflate';

const API = 'https://api.sketchfab.com/v3';
const TOKEN_KEY = 'sketchfab_token';

export class SketchfabError extends Error {
  /** @param {'TOKEN_MISSING'|'TOKEN_INVALID'|'NOT_DOWNLOADABLE'|'NETWORK'|'NO_MODEL'} code */
  constructor(code, message) { super(message ?? code); this.code = code; }
}

export const getToken = () => localStorage.getItem(TOKEN_KEY) ?? '';
export const setToken = (t) => (t ? localStorage.setItem(TOKEN_KEY, t.trim()) : localStorage.removeItem(TOKEN_KEY));

/**
 * Tìm mẫu có thể tải về.
 * @param {string} query
 * @param {{ next?: string, count?: number }} [opts]  next = URL trang tiếp theo từ lần tìm trước
 * @returns {Promise<{ results: SketchfabModel[], next: string|null }>}
 * @typedef {{ uid: string, name: string, author: string, license: string, thumbnail: string, viewerUrl: string, faces: number }} SketchfabModel
 */
export async function searchModels(query, { next, count = 24 } = {}) {
  const url = next ?? `${API}/search?${new URLSearchParams({ type: 'models', downloadable: 'true', q: query, count: String(count) })}`;
  let res;
  try { res = await fetch(url); } catch { throw new SketchfabError('NETWORK'); }
  if (!res.ok) throw new SketchfabError('NETWORK', `HTTP ${res.status}`);
  const data = await res.json();
  return { results: (data.results ?? []).map(toModel), next: data.next ?? null };
}

function toModel(r) {
  const imgs = [...(r.thumbnails?.images ?? [])].sort((a, b) => a.width - b.width);
  const thumb = imgs.find((i) => i.width >= 256) ?? imgs.at(-1);
  return {
    uid: r.uid,
    name: r.name,
    author: r.user?.displayName ?? r.user?.username ?? 'unknown',
    license: r.license?.label ?? r.license?.slug ?? (typeof r.license === 'string' ? r.license : 'see Sketchfab'),
    thumbnail: thumb?.url ?? '',
    viewerUrl: r.viewerUrl ?? `https://sketchfab.com/3d-models/${r.uid}`,
    faces: r.faceCount ?? 0,
  };
}

/** Gọi endpoint download. Thử "Token" (API token cá nhân) trước, rồi "Bearer" (OAuth) nếu bị 401. */
async function requestDownload(uid, token) {
  for (const scheme of ['Token', 'Bearer']) {
    let res;
    try { res = await fetch(`${API}/models/${uid}/download`, { headers: { Authorization: `${scheme} ${token}` } }); }
    catch { throw new SketchfabError('NETWORK'); }
    if (res.ok) return res.json();
    if (res.status === 401) continue;
    if (res.status === 403 || res.status === 404) throw new SketchfabError('NOT_DOWNLOADABLE');
    throw new SketchfabError('NETWORK', `HTTP ${res.status}`);
  }
  throw new SketchfabError('TOKEN_INVALID');
}

/** Tải 1 file và báo tiến trình (0..1): đọc từng "chunk" của response, cuối cùng ghép lại. */
async function fetchBytes(url, onProgress) {
  let res;
  try { res = await fetch(url); } catch { throw new SketchfabError('NETWORK'); }
  if (!res.ok) throw new SketchfabError('NETWORK', `HTTP ${res.status}`);
  const total = Number(res.headers.get('content-length')) || 0;
  if (!res.body || !total) return new Uint8Array(await res.arrayBuffer()); // không biết kích thước → tải 1 lần

  const reader = res.body.getReader();
  const chunks = [];
  let received = 0;
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    chunks.push(value);
    received += value.length;
    onProgress?.(Math.min(received / total, 1));
  }
  return new Uint8Array(await new Blob(chunks).arrayBuffer());
}

/**
 * Tải 1 mẫu → mảng File để đưa thẳng vào loadModel().
 * Ưu tiên bản .glb (1 file); nếu chỉ có .gltf thì giải nén zip (scene.gltf + scene.bin + textures/).
 * @param {string} uid
 * @param {{ token?: string, onProgress?: (r: number) => void }} [opts]
 * @returns {Promise<File[]>}
 */
export async function downloadModel(uid, { token = getToken(), onProgress } = {}) {
  if (!token) throw new SketchfabError('TOKEN_MISSING');
  const info = await requestDownload(uid, token);
  if (info.glb?.url) {
    const bytes = await fetchBytes(info.glb.url, onProgress);
    return [new File([bytes], 'scene.glb')];
  }
  if (info.gltf?.url) {
    const zip = await fetchBytes(info.gltf.url, onProgress);
    return unzipToFiles(zip);
  }
  throw new SketchfabError('NO_MODEL');
}

/** Giải nén zip trong bộ nhớ, giữ đường dẫn tương đối (vd. "textures/base.png") làm tên File. */
export function unzipToFiles(bytes) {
  const entries = unzipSync(bytes);
  return Object.entries(entries)
    .filter(([path, data]) => !path.endsWith('/') && data.length > 0 && !path.startsWith('__MACOSX'))
    .map(([path, data]) => new File([data], path));
}
