// download.js — tải 1 Blob về máy dưới dạng file (dùng chung cho ảnh PNG, file .glb).

/**
 * Tạo link tạm trỏ tới Blob, "bấm" vào nó để trình duyệt tải về, rồi thu hồi link.
 * @param {Blob} blob
 * @param {string} filename
 */
export function downloadBlob(blob, filename) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000); // đợi 1 giây cho trình duyệt bắt đầu tải
}
