// backdrop.js — màu nền "Trơn" (gradient CSS phía sau canvas trong suốt) đổi theo ánh sáng và môi trường,
// để nền không phải lúc nào cũng trắng mà hợp với không khí của cảnh.
// Mỗi bảng màu: [tâm, giữa, viền] của radial-gradient (xem body trong style.css).

/** Theo kiểu ánh sáng (dùng khi phản chiếu là Studio hoặc Tắt). */
const BY_LIGHT = {
  studio:   ['#ffffff', '#eef0f4', '#d5d9e0'], // trắng xám như phòng chụp
  sunset:   ['#ffe6c9', '#f3b68a', '#8c5f7d'], // cam ấm → tím hoàng hôn
  dramatic: ['#3b414e', '#1f232b', '#0b0d11'], // tối, làm nổi sản phẩm
  showroom: ['#f8f2ea', '#e7ddd1', '#bdb1a3'], // xám ấm như cửa hàng
};

/** Theo ảnh môi trường (HDRI): màu chủ đạo của từng ảnh. */
const BY_ENV = {
  sunset: ['#ffdcb5', '#e6a47c', '#6e4b6c'], // Venice sunset: nắng chiều
  city:   ['#eef4ff', '#cbdaee', '#8ea5c3'], // Royal esplanade: trời xanh, đá sáng
  quarry: ['#eef2e6', '#cad6bf', '#8b9a7f'], // Quarry: ngoài trời, cỏ và đá
};

/** Bảng màu nền cho tổ hợp (kiểu ánh sáng, môi trường). Môi trường có màu riêng thì ưu tiên môi trường. */
export function backdropFor(lightPreset, envName) {
  return BY_ENV[envName] ?? BY_LIGHT[lightPreset] ?? BY_LIGHT.studio;
}

/** Áp màu vào biến CSS --bg1..3; nền tối thì thêm class để chữ trên nền đổi sang màu sáng. */
export function applyBackdrop([c1, c2, c3]) {
  const root = document.documentElement;
  root.style.setProperty('--bg1', c1);
  root.style.setProperty('--bg2', c2);
  root.style.setProperty('--bg3', c3);
  document.body.classList.toggle('dark-bg', luminance(c2) < 0.35);
}

/** Độ sáng tương đối 0..1 của màu hex (đủ để phân biệt nền sáng / tối). */
function luminance(hex) {
  const n = parseInt(hex.slice(1), 16);
  return (0.2126 * ((n >> 16) & 255) + 0.7152 * ((n >> 8) & 255) + 0.0722 * (n & 255)) / 255;
}
