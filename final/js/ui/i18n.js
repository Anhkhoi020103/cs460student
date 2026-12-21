// i18n.js — song ngữ Tiếng Việt / English. Phần tử HTML dùng data-i18n="key" (text) hoặc data-i18n-title / data-i18n-placeholder.

const DICT = {
  vi: {
    tagline: 'Xoay thử trước khi mua',
    find: 'Tìm mẫu 3D', open: 'Mở file', help: 'Hướng dẫn',
    rotate: 'Xoay', colors: 'Màu sắc', size: 'Kích thước', ar: 'Đặt vào phòng', share: 'Chia sẻ',
    measure: 'Đo', clear_measure: 'Xoá số đo', t_cleared: 'Đã xoá các số đo', photo: 'Chụp ảnh',
    buy: 'Mua ngay', not_for_sale: 'Mẫu tham khảo, không bán',
    view_on_sketchfab: 'Xem trên Sketchfab', model_by: 'Mẫu 3D: {name} của {author} ({license})',
    your_file: 'Mô hình bạn tự mở: xoay, đổi màu, đo và xem AR như sản phẩm thật.',
    colorway: 'Phiên bản màu', part: 'Bộ phận', whole_product: 'Cả sản phẩm', tap_part: 'Chạm vào sản phẩm để chọn bộ phận',
    pick_color: 'Chọn màu', material: 'Chất liệu', reset: 'Về như cũ', custom_color: 'Màu khác',
    m_original: 'Gốc', m_matte: 'Nhám', m_glossy: 'Bóng', m_metal: 'Kim loại', m_chrome: 'Chrome', m_leather: 'Da', m_fabric: 'Vải',
    dims: 'Rộng × Cao × Sâu', show_dims: 'Hiện thước trên sản phẩm', compare_with: 'So với',
    ref_none: 'Không', ref_can: 'Lon nước', ref_phone: 'Điện thoại', ref_desk: 'Bàn làm việc', ref_person: 'Người 1m70',
    search_title: 'Tìm mẫu 3D miễn phí trên Sketchfab', search_ph: 'Ví dụ: sneaker, sofa, headphones…', search_btn: 'Tìm',
    searching: 'Đang tìm…', no_results: 'Không tìm thấy mẫu nào có thể tải.', load_more: 'Xem thêm', load_this: 'Mở mẫu này',
    token_label: 'Mã API Sketchfab (cần để tải mẫu)', token_help: 'Lấy miễn phí: đăng nhập Sketchfab → Settings → Password & API → API Token. Mã chỉ lưu trong trình duyệt của bạn.',
    token_save: 'Lưu mã', token_saved: 'Đã lưu mã API', need_token: 'Cần mã API Sketchfab để tải mẫu. Dán mã ở ô bên dưới.',
    token_invalid: 'Mã API không đúng hoặc đã hết hạn.', not_downloadable: 'Mẫu này không cho tải về.', downloading: 'Đang tải mẫu… {pct}',
    network_error: 'Không kết nối được Sketchfab. Kiểm tra mạng rồi thử lại.',
    welcome_title: 'Chào mừng đến Showroom3D!',
    w1: 'Kéo chuột (hoặc vuốt) để xoay sản phẩm', w2: 'Cuộn chuột (hoặc chụm 2 ngón) để phóng to', w3: 'Bấm "Màu sắc" để đổi màu và chất liệu',
    w4: 'Bấm "Đặt vào phòng" trên điện thoại để xem sản phẩm trong nhà bạn', start: 'Bắt đầu',
    shortcuts: 'Phím tắt: Space xoay · R góc ban đầu · D thước · M đo · S chụp · U lật trục · Esc thoát',
    t_pick_part: 'Hãy chạm vào một bộ phận của sản phẩm trước', t_measure: 'Đo: chạm 2 điểm trên sản phẩm. Bấm "Xoá số đo" để xoá', t_point2: 'Chọn điểm thứ 2…',
    t_distance: 'Khoảng cách: {d} cm', t_photo: 'Đã lưu ảnh',
    t_link: 'Đã copy link, gửi cho bạn bè nhé!', t_link_bar: 'Link nằm trên thanh địa chỉ', t_link_user: 'Chỉ chia sẻ được sản phẩm trong danh sách',
    load_error: 'Không mở được "{name}": {msg}', file_hint: 'Bạn đang mở bằng file:// ? Hãy chạy "python -m http.server".',
    drop: 'Thả file .glb / .gltf / .obj vào đây',
    real_size: 'Kích thước thật', real_size_hint: 'File tự mở có thể sai tỉ lệ. Nhập chiều dài cạnh lớn nhất của sản phẩm thật:', apply: 'Áp dụng', t_real_size: 'Đã chỉnh cạnh dài nhất thành {cm} cm',
    credits_line: 'Mô hình 3D: Google Scanned Objects (CC-BY 4.0). Giá chỉ để tham khảo.',
    light: 'Ánh sáng', reset_view: 'Góc ban đầu', download: 'Tải file 3D', keep_texture: 'Giữ hoa văn gốc khi đổi màu',
    lying_q: 'Sản phẩm bị nằm nghiêng?', flip: 'Dựng đứng lại', light_title: 'Ánh sáng & nền', light_style: 'Kiểu ánh sáng',
    brightness: 'Độ sáng', key_light: 'Đèn chính', shadows: 'Đổ bóng xuống sàn', reflection: 'Phản chiếu (ảnh môi trường)',
    reflection_strength: 'Độ phản chiếu', background: 'Nền', blur: 'Độ mờ nền', transparent_shot: 'Chụp ảnh nền trong suốt', light_reset: 'Về mặc định',
    l_studio: 'Studio', l_sunset: 'Hoàng hôn', l_dramatic: 'Tương phản', l_showroom: 'Cửa hàng',
    e_studio: 'Phòng chụp', e_sunset: 'Hoàng hôn', e_city: 'Quảng trường', e_quarry: 'Ngoài trời', e_none: 'Tắt',
    bg_gradient: 'Trơn', bg_hdri: 'Ảnh thật', bg_blurred: 'Ảnh mờ',
    close: 'Đóng',
    ar_place: '📱 Đặt vào phòng của tôi', ar_checking: 'Đang kiểm tra thiết bị…',
    ar_ok: 'Bấm "Đặt vào phòng của tôi" để xem sản phẩm với kích thước thật.',
    ar_no: 'Máy này không hỗ trợ AR. Mở trang trên điện thoại (Android Chrome / iPhone Safari) để thử.',
    ar_failed: 'Không mở được AR trên thiết bị này.',
  },
  en: {
    tagline: 'Spin it before you buy it',
    find: 'Find 3D models', open: 'Open file', help: 'Help',
    rotate: 'Rotate', colors: 'Colors', size: 'Size', ar: 'View in room', share: 'Share',
    measure: 'Measure', clear_measure: 'Clear', t_cleared: 'Measurements cleared', photo: 'Photo',
    buy: 'Buy now', not_for_sale: 'Sample model, not for sale',
    view_on_sketchfab: 'View on Sketchfab', model_by: '3D model: {name} by {author} ({license})',
    your_file: 'Your own model: spin, recolor, measure and view it in AR like any product.',
    colorway: 'Colorway', part: 'Part', whole_product: 'Whole product', tap_part: 'Tap the product to pick a part',
    pick_color: 'Pick a color', material: 'Material', reset: 'Reset', custom_color: 'Custom',
    m_original: 'Original', m_matte: 'Matte', m_glossy: 'Glossy', m_metal: 'Metal', m_chrome: 'Chrome', m_leather: 'Leather', m_fabric: 'Fabric',
    dims: 'Width × Height × Depth', show_dims: 'Show ruler on product', compare_with: 'Compare with',
    ref_none: 'None', ref_can: 'Soda can', ref_phone: 'Phone', ref_desk: 'Desk', ref_person: '170 cm person',
    search_title: 'Find free 3D models on Sketchfab', search_ph: 'e.g. sneaker, sofa, headphones…', search_btn: 'Search',
    searching: 'Searching…', no_results: 'No downloadable models found.', load_more: 'Load more', load_this: 'Open this model',
    token_label: 'Sketchfab API token (needed to download)', token_help: 'Free: log in to Sketchfab → Settings → Password & API → API Token. Stored only in your browser.',
    token_save: 'Save token', token_saved: 'Token saved', need_token: 'A Sketchfab API token is needed to download. Paste it below.',
    token_invalid: 'The API token is wrong or expired.', not_downloadable: 'This model cannot be downloaded.', downloading: 'Downloading model… {pct}',
    network_error: 'Could not reach Sketchfab. Check your connection and try again.',
    welcome_title: 'Welcome to Showroom3D!',
    w1: 'Drag (or swipe) to rotate the product', w2: 'Scroll (or pinch) to zoom', w3: 'Press "Colors" to change the color and material',
    w4: 'Tap "View in room" on your phone to see it in your home', start: 'Start',
    shortcuts: 'Shortcuts: Space rotate · R reset view · D ruler · M measure · S photo · U flip axis · Esc exit',
    t_pick_part: 'Tap a part of the product first', t_measure: 'Measure: tap 2 points on the product. Press "Clear" to remove them', t_point2: 'Pick the 2nd point…',
    t_distance: 'Distance: {d} cm', t_photo: 'Photo saved',
    t_link: 'Link copied, send it to a friend!', t_link_bar: 'The link is in the address bar', t_link_user: 'Only products from the list can be shared',
    load_error: 'Could not open "{name}": {msg}', file_hint: 'Opened via file:// ? Run "python -m http.server".',
    drop: 'Drop .glb / .gltf / .obj here',
    real_size: 'Real size', real_size_hint: 'Your own file may have the wrong scale. Enter the longest side of the real product:', apply: 'Apply', t_real_size: 'Longest side set to {cm} cm',
    credits_line: '3D models: Google Scanned Objects (CC-BY 4.0). Prices are for reference only.',
    light: 'Lighting', reset_view: 'Reset view', download: 'Download 3D', keep_texture: 'Keep original pattern when recoloring',
    lying_q: 'Product lying on its side?', flip: 'Stand it up', light_title: 'Lighting & background', light_style: 'Light style',
    brightness: 'Brightness', key_light: 'Main light', shadows: 'Shadow on the floor', reflection: 'Reflections (environment)',
    reflection_strength: 'Reflection', background: 'Background', blur: 'Blur', transparent_shot: 'Transparent photo background', light_reset: 'Reset',
    l_studio: 'Studio', l_sunset: 'Sunset', l_dramatic: 'Dramatic', l_showroom: 'Showroom',
    e_studio: 'Studio', e_sunset: 'Sunset', e_city: 'City square', e_quarry: 'Outdoor', e_none: 'Off',
    bg_gradient: 'Plain', bg_hdri: 'Photo', bg_blurred: 'Blurred photo',
    close: 'Close',
    ar_place: '📱 Place in my room', ar_checking: 'Checking your device…',
    ar_ok: 'Tap "Place in my room" to see the product at real size.',
    ar_no: 'This device has no AR. Open the page on a phone (Android Chrome / iPhone Safari).',
    ar_failed: 'Could not start AR on this device.',
  },
};

let lang = (typeof localStorage !== 'undefined' && localStorage.getItem('showroom3d_lang')) || 'vi';

export const getLang = () => lang;

/** Dịch 1 key, thay {biến}. Key không có → trả lại chính key. */
export function t(key, vars = {}) {
  const s = DICT[lang]?.[key] ?? DICT.en[key] ?? key;
  return s.replace(/\{(\w+)\}/g, (_, k) => vars[k] ?? '');
}

/** Lấy chuỗi theo ngôn ngữ từ dữ liệu dạng { vi, en } hoặc chuỗi thường. */
export const pickLang = (v) => (v && typeof v === 'object' ? v[lang] ?? v.en ?? v.vi ?? '' : v ?? '');

/** Đổi ngôn ngữ và cập nhật mọi phần tử có data-i18n. */
export function setLang(next, root = document) {
  lang = DICT[next] ? next : 'vi';
  try { localStorage.setItem('showroom3d_lang', lang); } catch { /* chế độ riêng tư */ }
  root.documentElement && (root.documentElement.lang = lang);
  root.querySelectorAll('[data-i18n]').forEach((el) => { el.textContent = t(el.dataset.i18n); });
  root.querySelectorAll('[data-i18n-title]').forEach((el) => { el.title = t(el.dataset.i18nTitle); });
  root.querySelectorAll('[data-i18n-placeholder]').forEach((el) => { el.placeholder = t(el.dataset.i18nPlaceholder); });
  return lang;
}

/** Định dạng giá theo ngôn ngữ hiện tại. */
export function formatPrice(amount, currency = 'USD') {
  try {
    return new Intl.NumberFormat(lang === 'vi' ? 'vi-VN' : 'en-US', { style: 'currency', currency }).format(amount);
  } catch {
    return `${amount} ${currency}`;
  }
}
