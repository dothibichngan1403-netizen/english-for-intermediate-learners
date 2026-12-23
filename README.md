# English for Intermediate Learners — Coaching Ngân Đỗ (CEFR B1–B2)

Ứng dụng Web Tiến bộ (**Universal PWA**) luyện giao tiếp tiếng Anh trình độ trung cấp (B1–B2) dành cho người Việt, thiết kế theo phong cách **Thương hiệu Đương đại (Fraunces + Inter)**, êm mắt, thoải mái và cài đặt được trên **mọi điện thoại, máy tính bảng, laptop & thiết bị điện tử**.

## 🌐 Đường dẫn mở ứng dụng trực tuyến (HTTPS — Dùng trên mọi thiết bị)

**https://dothibichngan1403-netizen.github.io/english-for-intermediate-learners/**

- Mở trực tiếp bằng trình duyệt trên **iPhone, iPad, Android, Windows, MacBook, Linux, Chromebook, Smart TV**.
- Hoặc mở ứng dụng → bấm nút **Cài đặt** → quét mã QR (`icons/qr-app.png`) bằng camera điện thoại để chuyển app sang máy khác trong vài giây.
- Sau lần mở đầu tiên, toàn bộ **20 bài nền tảng**, **Luyện mô tả**, **Nói trước đám đông**, **ghi âm cục bộ**, **chủ đề đã lưu** và **phông chữ Fraunces/Inter** được lưu đệm ngoại tuyến qua Service Worker (`efil-b1b2-cache-v4`).

---

## 1. Hướng dẫn cài đặt lên từng thiết bị

- **iPhone & iPad (iOS / iPadOS — Safari):**
  1. Mở đường dẫn HTTPS trên bằng **Safari**.
  2. Chạm nút **Chia sẻ (Share)** → chọn **Thêm vào Màn hình chính (Add to Home Screen)** → bấm **Thêm (Add)**.
- **Điện thoại & Máy tính bảng Android (Chrome / Samsung Internet):**
  1. Mở đường dẫn HTTPS bằng **Chrome** hoặc **Samsung Internet**.
  2. Bấm **Cài đặt ứng dụng trên thiết bị này** trong nút **Cài đặt** (hoặc menu **3 chấm ⋮** → **Cài đặt ứng dụng / Thêm vào màn hình chính**) và bấm **Xác nhận**.
- **Laptop & PC Windows:**
  - **Online (khuyên dùng):** Mở đường dẫn HTTPS bằng **Edge** hoặc **Chrome** → nhấn biểu tượng **Install App** trên thanh địa chỉ → **Cài đặt**.
  - **Offline cục bộ:** Nhấp đúp [Tao_Shortcut_Desktop.bat](Tao_Shortcut_Desktop.bat) để tạo biểu tượng ngoài màn hình Desktop mở trong cửa sổ riêng biệt (hoặc chạy [Chay_Ung_Dung.bat](Chay_Ung_Dung.bat)).
- **MacBook & iMac (macOS):**
  - **Safari (macOS Sonoma+):** Menu **File → Add to Dock...** → **Add**.
  - **Chrome / Edge:** Nhấn biểu tượng **Install** trên thanh địa chỉ.
  - **Chạy cục bộ:** Dùng tệp [Chay_Ung_Dung_macOS_Linux.command](Chay_Ung_Dung_macOS_Linux.command).
- **Linux, Chromebook & Thiết bị điện tử khác:**
  - Mở trực tiếp đường dẫn HTTPS trên trình duyệt hiện đại (Chrome, Edge, Firefox, Brave...). Chromebook/Linux Chrome có thể nhấn **Install** để chạy như app riêng.

---

## 2. Điểm nhấn thiết kế & Trải nghiệm thị lực

- **Phông tiêu đề:** `Fraunces` (variable serif có `opsz`, mềm mại, sắc nét đầy đủ dấu tiếng Việt).
- **Phông nội dung:** `Inter` (sans-serif hiện đại, độ thoáng dòng `1.72–1.80`, chiều rộng dòng đọc tối ưu `68ch` chống mỏi mắt).
- **Thanh Điều Chỉnh Thị Lực ngay trên đầu trang:** 3 cỡ chữ (`A-` / `A` / `A+`), 2 nền đọc (**Sáng dịu** & **Dịu mắt**), và **Chế độ Đọc thoáng** trong phòng hội thoại.
- **Điều hướng tối ưu cả máy tính lẫn điện thoại:** Thanh trên gọn 1 hàng cho laptop/PC và **thanh điều hướng đáy 5 nút** (`.mobile-bottom-nav`) cho điện thoại.
- **7 Bối cảnh Thị giác (SVG ngoại tuyến):** *Quán cà phê, Sum họp, Bình an, Hành trình, Công sở, Tầm nhìn, Sân khấu*.

---

## 3. Cấu trúc mã nguồn

- [index.html](index.html): Giao diện chính (PWA meta tags đầy đủ iOS/Android/Windows, thanh chỉnh thị lực, thanh đáy mobile, modal cài đặt kèm QR & tự nhận diện thiết bị).
- [styles.css](styles.css): Hệ thống biến CSS Thương hiệu Đương đại, safe-area tai thỏ/thanh cử chỉ, responsive desktop/tablet/mobile.
- [data-lessons.js](data-lessons.js): Toàn bộ **20 bài luyện nền tảng (B1–B2)**.
- [data-studio.js](data-studio.js): Kho đoạn mô tả (80–400 từ), bài nói trước đám đông (30s–10 phút, 5 mức hỗ trợ, hỏi đáp Q&A), đề ứng biến và 7 chủ đề xu hướng xác thực.
- [app.js](app.js): Logic điều khiển trung tâm (7 chế độ hội thoại, phát TTS 0.8x/1.0x/1.15x, ghi âm & nhận xét khích lệ không chấm điểm, tự nhận diện thiết bị, sao chép link, cập nhật chủ đề qua `/api/trending` trên localhost hoặc API công khai Wikipedia trên HTTPS, lưu tiến độ `localStorage`).
- [manifest.json](manifest.json) & [sw.js](sw.js): Cấu hình PWA (`maskable` icon, `shortcuts`, `efil-b1b2-cache-v4`).
- `icons/`: `icon-192.png`, `icon-512.png`, `icon-maskable-512.png`, `apple-touch-icon.png`, `favicon-64.png`, `qr-app.png`.
- [h3.png](h3.png): Hình ảnh **Coaching Ngân Đỗ**.
- [server.py](server.py), [Chay_Ung_Dung.bat](Chay_Ung_Dung.bat), [Tao_Shortcut_Desktop.bat](Tao_Shortcut_Desktop.bat), [Chay_Ung_Dung_macOS_Linux.command](Chay_Ung_Dung_macOS_Linux.command): Bộ chạy cục bộ cho Windows / macOS / Linux.

---

## 4. Minh bạch kỹ thuật & Quyền riêng tư

- Không chứa khóa API bí mật trong mã phía trình duyệt.
- Chỉ xin quyền Micro khi người học chủ động bấm **Bắt đầu ghi âm luyện nói**; bản ghi âm được giữ cục bộ trên trình duyệt, không tự tải lên máy chủ.
- Không chấm điểm, không trừ lỗi giọng địa phương, không tự tạo nhận xét giả nếu trình duyệt không hỗ trợ nhận diện giọng nói hoặc âm thanh quá ngắn.
