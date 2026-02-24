# 📅 NHẮC NGÀY QUAN TRỌNG (PWA)

Ứng dụng web nhắc nhở các ngày kỷ niệm, sinh nhật và ngày lễ với giao diện hiện đại và tính năng thông báo tự động.

## 🚀 Cách Chạy Server (How to Run)

Ứng dụng này sử dụng các file tĩnh (HTML/JS/CSS) nên bạn có thể chạy bằng bất kỳ trình duyệt nào. Tuy nhiên, để tính năng **PWA (Offline & Cài đặt)** và **Service Worker** hoạt động, bạn cần chạy qua một server local.

**Cách 1: Sử dụng Serve (Đã cài trong project)**
Nếu bạn có Node.js, hãy chạy lệnh sau tại thư mục gốc:
```bash
npx serve .
```
Sau đó truy cập: `http://localhost:3000`

**Cách 2: Sử dụng VS Code Live Server**
Nếu dùng VS Code, bạn chỉ cần chuột phải vào file `index.html` và chọn **"Open with Live Server"**.

---

## 💾 Lưu Trữ Dữ Liệu (Data Storage)

Dữ liệu của ứng dụng **không lưu trên server trung tâm** mà được lưu tại:

1.  **Vị trí:** `LocalStorage` của trình duyệt.
2.  **Key lưu trữ:** `nnd_events_v1`.
3.  **Đặc điểm:** 
    *   Dữ liệu được lưu cục bộ trên máy/điện thoại của bạn.
    *   Hoạt động offline hoàn toàn.
    *   Quyền riêng tư tuyệt đối (không ai ngoài bạn xem được dữ liệu).

**Để xem dữ liệu thô:**
- Mở F12 (Developer Tools).
- Chọn tab `Application` -> `Local Storage` -> `http://localhost:3000`.

---

## 🔔 Cơ Chế Thông Báo (Reminder Logic)

*   **Sự kiện cá nhân (Sinh nhật/Kỷ niệm):** Mặc định nhắc trước **7 ngày** và **1 ngày**.
*   **Ngày lễ:** Tự động nhắc trước **2 ngày** (VD: Nhắc 8/3 từ ngày 6/3).
*   **PWA:** Bạn có thể nhấn biểu tượng chuông trên Header để kích hoạt quyền thông báo của trình duyệt.

---

## 🛠️ Cấu Trúc Project

*   `index.html`: Giao diện chính.
*   `styles.css`: Thiết kế Dark Obsidian.
*   `app.js`: Xử lý logic & Thông báo.
*   `sw.js`: Service Worker (Chạy offline).
*   `manifest.json`: Cấu hình cài đặt ứng dụng.
