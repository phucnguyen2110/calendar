# 🌐 HƯỚNG DẪN TRIỂN KHAI (DEPLOYMENT)

Vì đây là một ứng dụng web tĩnh (HTML/JS/CSS), việc triển khai (deploy) lên internet là hoàn toàn miễn phí và cực kỳ đơn giản. Dưới đây là 3 cách phổ biến nhất:

---

## 1. Triển khai lên Vercel (Khuyên dùng - Nhanh nhất)

Vercel hỗ trợ cực tốt cho các ứng dụng PWA và tự động cấu hình HTTPS (bắt buộc để PWA hoạt động).

1. Truy cập [vercel.com](https://vercel.com) và đăng nhập.
2. Cài đặt **Vercel CLI** bằng lệnh: `npm i -g vercel` (nếu muốn deploy từ máy tính).
3. Tại thư mục project, chạy lệnh:
   ```bash
   vercel
   ```
4. Làm theo hướng dẫn trên màn hình (thường chỉ cần nhấn Enter liên tục).
5. Sau khi hoàn tất, bạn sẽ nhận được một đường link kiểu `prj-calendar.vercel.app`.

---

## 2. Triển khai lên GitHub Pages (Miễn phí hoàn toàn)

1. Tạo một Repository mới trên GitHub.
2. Đẩy code của bạn lên (Push code):
   ```bash
   git init
   git add .
   git commit -m "Initial commit"
   git remote add origin https://github.com/user/your-repo.git
   git push -u origin main
   ```
3. Vào tab **Settings** của repository trên GitHub.
4. Chọn mục **Pages** ở menu bên trái.
5. Tại phần **Build and deployment**, mục **Branch**, chọn `main` và nhấn `Save`.
6. Sau vài phút, trang web của bạn sẽ sống tại `https://your-username.github.io/your-repo/`.

**Lưu ý:** Nếu deploy lên GitHub Pages thư mục con (ví dụ: `/prj-calendar/`), bạn cần kiểm tra lại các đường dẫn trong `index.html` và `manifest.json` để đảm bảo chúng bắt đầu bằng `./`.

---

## 3. Triển khai lên Netlify

1. Truy cập [netlify.com](https://netlify.com) và đăng nhập.
2. Kéo thả trực tiếp thư mục `Prj_Calendar` vào vùng **"Drag and drop your site folder here"**.
3. Netlify sẽ tự động tạo link cho bạn ngay lập tức.

---

## ⚠️ Lưu ý quan trọng cho PWA

Để tính năng **PWA (Cài đặt làm App)** và **Thông báo (Push Notification)** hoạt động trên môi trường production:
- **HTTPS là bắt buộc:** Tất cả các nền tảng trên (Vercel, GitHub Pages, Netlify) đều cung cấp HTTPS miễn phí.
- **Service Worker:** Nếu bạn đổi tên file hoặc thay đổi cấu trúc thư mục, hãy cập nhật lại đường dẫn trong `app.js`.
- **Manifest:** Nếu icon không hiện, hãy kiểm tra lại đường dẫn trong `manifest.json`.

---

## 📱 Cách cài đặt sau khi Deploy

Sau khi mở link web trên điện thoại:
- **iOS (Safari):** Nhấn nút **Share** -> Chọn **"Add to Home Screen"**.
- **Android (Chrome):** Nhấn dấu **3 chấm** -> Chọn **"Install App"** hoặc **"Thêm vào màn hình chính"**.
