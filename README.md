# 💍 Modern Aesthetic Wedding Invitation (Thiệp Cưới Online)

Trang web thiệp cưới online phong cách hiện đại, tinh tế và sang trọng được xây dựng bằng **Pure HTML5 + CSS3 + Vanilla JavaScript**.
Toàn bộ dự án hoạt động độc lập, **không cần cài đặt môi trường build**, mở trực tiếp trên mọi trình duyệt web hoặc host miễn phí trên GitHub Pages / Vercel.

---

## ✨ Điểm Nổi Bật (Features)

1. **Cấu Hình Tập Trung 100% trong `config.js`**:
   - Dễ dàng thay đổi tên cô dâu & chú rể, tên phụ mẫu, câu chuyện tình yêu, album ảnh cưới, lịch trình hôn lễ, tài khoản ngân hàng và mã QR mừng cưới chỉ tại 1 nơi duy nhất.
2. **Thiết Kế Sang Trọng & Lãng Mạn**:
   - Gam màu ngọc ngà (Ivory Cream, Soft Rose, Champagne Gold).
   - Phông chữ lãng mạn: *Cormorant Garamond* & *Alex Brush* kết hợp *Montserrat*.
   - Hiệu ứng cánh hoa hồng rơi (Falling Petals Canvas 60fps) chuyển động mượt mà.
3. **Các Khu Vực Nội Dung Đầy Đủ**:
   - **Hero Section**: Save the date, tên cặp đôi, câu châm ngôn tình yêu, bộ đếm ngược (Countdown Timer) chính xác tới từng giây.
   - **Đôi Uyên Ương**: Ảnh đại diện vòm tròn sang trọng, thông tin phụ mẫu hai bên, tiểu sử ngắn và nút liên hệ nhanh.
   - **Sự Kiện Trọng Đại**: Lễ Vu Quy, Lễ Thành Hôn, Tiệc Cưới Chính với nút "Chỉ đường" (Google Maps) và "Lưu vào Google Calendar".
   - **Lịch Trình Hôn Lễ**: Timeline chi tiết các mốc đón khách, trao nhẫn, khai tiệc, âm nhạc...
   - **Hành Trình Yêu (Love Story)**: Các mốc kỷ niệm từ lần đầu gặp gỡ đến lời cầu hôn "She said YES!".
   - **Album Ảnh Cưới (Photo Gallery)**: Lưới ảnh hiện đại kèm bộ xem ảnh phóng to (**Lightbox**) hỗ trợ phím mũi tên & phím Esc.
   - **Hộp Mừng Cưới (VietQR Banking)**:
     - Tự động tạo mã QR VietQR tương thích toàn bộ ngân hàng tại Việt Nam (MB, VCB, Techcombank, ACB, VPBank, MoMo,...).
     - Nút **Sao chép số tài khoản** 1-click kèm thông báo Toast tiện lợi.
   - **Sổ Lưu Bút Online & Xác Nhận Tham Dự (RSVP)**:
     - Form xác nhận tham dự (đi cùng ai, gửi lời chúc).
     - Hiệu ứng pháo hoa chúc mừng (Confetti celebration burst) rực rỡ khi gửi thành công.
     - Sổ lưu bút lưu trực tiếp vào `localStorage` và cập nhật danh sách hiển thị theo thời gian thực.
   - **Trình Phát Nhạc Nền (Background Music Player)**:
     - Nút đĩa than xoay tròn phong cách vinyl kèm sóng nhạc visualizer.
     - Tự động bật nhạc khi người dùng tương tác lần đầu (tuân thủ chính sách Autoplay bảo mật của các trình duyệt hiện đại).
4. **Responsive 100%**:
   - Tối ưu hoàn hảo cho điện thoại thông minh (iPhone, Samsung, Xiaomi,...), máy tính bảng và màn hình máy tính lớn.

---

## 🚀 Hướng Dẫn Sử Dụng & Chạy Thử (Quick Start)

### Cách 1: Chạy trực tiếp (Không cần cài đặt)
1. Truy cập thư mục dự án: `C:\Users\pp1014\.gemini\antigravity\scratch\wedding-invitation`
2. Nhấp đúp chuột (Double click) vào file **`index.html`** để mở ngay trên trình duyệt web mặc định (Chrome, Edge, Safari, Firefox).

### Cách 2: Chạy với Live Server hoặc Python Local Server
Nếu bạn dùng VS Code hoặc muốn chạy qua HTTP Server:
- **VS Code**: Cài extension *Live Server*, bấm chuột phải vào `index.html` và chọn `Open with Live Server`.
- **Dùng Python**:
  ```bash
  cd C:\Users\pp1014\.gemini\antigravity\scratch\wedding-invitation
  python -m http.server 8000
  ```
  Sau đó mở trình duyệt tại: `http://localhost:8000`

### Cách 3: Chạy bộ kiểm thử tự động (Automated Test Suite)
Dự án tích hợp sẵn bộ kiểm thử tự động (30 test cases) chạy trực tiếp trên Chrome Headless:
```bash
cd C:\Users\pp1014\.gemini\antigravity\scratch\wedding-invitation
node test-suite.mjs
```
Bộ test sẽ tự động xác minh: Countdown, VietQR, RSVP submit, Lightbox gallery, Audio toggle, Responsive mobile/desktop và kiểm tra 0 lỗi console.

---

## 🛠 Hướng Dẫn Tùy Biến Nội Dung (`config.js`)

Mọi thông tin hiển thị trên website đều được quy định trong file **`config.js`**. Bạn chỉ cần mở file này bằng Notepad hoặc VS Code và chỉnh sửa các giá trị:

### 1. Thông tin Cô Dâu & Chú Rể
```javascript
groom: {
  fullName: "Nguyễn Minh Quân",
  shortName: "Minh Quân",
  avatar: "URL_ANH_CHU_RE_HOAC_ANH_LOCAL",
  bio: "Lời giới thiệu ngắn...",
  fatherName: "Nguyễn Văn Hùng",
  motherName: "Trần Thị Mai",
  phone: "0912 345 678",
  facebook: "https://facebook.com/..."
},
bride: {
  fullName: "Lê Thu Hương",
  shortName: "Thu Hương",
  avatar: "URL_ANH_CO_DAU_HOAC_ANH_LOCAL",
  bio: "Lời giới thiệu ngắn...",
  fatherName: "Lê Quang Khải",
  motherName: "Phạm Thị Lan",
  phone: "0987 654 321",
  facebook: "https://facebook.com/..."
}
```

### 2. Thời Gian Đám Cưới & Bộ Đếm Ngược
```javascript
weddingDate: "2026-12-25T11:00:00", // Định dạng: Năm-Tháng-NgàyTGiờ:Phút:Giây
displayDate: "Thứ Sáu, 25 Tháng 12, 2026",
shortDate: "25 . 12 . 2026",
```

### 3. Thông Tin Tài Khoản Mừng Cưới (VietQR Tự Động)
Hệ thống sử dụng cổng chuẩn **VietQR.io** để tự sinh mã QR thanh toán ngân hàng chính xác:
```javascript
groom: {
  role: "Chú Rể",
  name: "NGUYEN MINH QUAN",        // Tên chủ tài khoản (viết hoa không dấu)
  bankName: "MB Bank",             // Tên ngân hàng hiển thị
  bankCode: "MB",                  // Mã ngân hàng theo chuẩn VietQR (MB, VCB, TCB, ACB, TPB, BIDV, VPB,...)
  accountNumber: "0912345678",      // Số tài khoản
  branch: "Chi nhánh Hà Nội",
  qrImage: ""                      // Để trống để tự động tạo VietQR, hoặc dán link ảnh QR nếu có
}
```

### 4. Thay Đổi Nhạc Nền (Background Music)
```javascript
music: {
  enable: true,
  autoPlay: true,
  title: "Tên bài hát hiển thị trên nút phát nhạc",
  audioUrl: "https://link-file-nhac-cua-ban.mp3" // Hoặc đường dẫn file cục bộ: "assets/song.mp3"
}
```

### 5. Thêm/Bớt Ảnh Cưới (Photo Gallery)
Trong mảng `gallery`, bạn có thể thêm hoặc thay đổi URL ảnh:
```javascript
gallery: [
  {
    url: "https://link-anh-chat-luong-cao.jpg",
    thumb: "https://link-anh-thumbnail.jpg",
    title: "Mô tả ảnh khi bấm xem to"
  },
  // Thêm các ảnh khác tại đây...
]
```

---

## 🌐 Hướng Dẫn Đưa Lên Mạng Miễn Phí (Deploy Free)

### 1. Triển khai bằng GitHub Pages (Đơn giản nhất, 2 phút)
1. Tạo một repository mới trên GitHub (ví dụ: `dam-cuoi-quan-huong`).
2. Tải toàn bộ các file trong thư mục này lên repository (`index.html`, `style.css`, `script.js`, `config.js`).
3. Vào tab **Settings** của repository -> Chọn menu **Pages** bên trái.
4. Tại mục **Branch**, chọn `main` (hoặc `master`) và thư mục `/ (root)`, sau đó nhấn **Save**.
5. Đợi 1 phút, GitHub sẽ cung cấp đường link website miễn phí dạng: `https://ten-ban.github.io/dam-cuoi-quan-huong`. Bạn có thể gửi link này qua Zalo/Facebook cho bạn bè!

### 2. Triển khai bằng Vercel (Tốc độ cao nhất)
1. Đăng ký tài khoản miễn phí tại [vercel.com](https://vercel.com).
2. Kéo thả trực tiếp thư mục `wedding-invitation` vào giao diện Vercel Dashboard (hoặc kết nối với GitHub repo).
3. Bấm **Deploy**. Vercel sẽ sinh ngay tên miền HTTPS miễn phí cực nhanh.

---

## 📂 Cấu Trúc Thư Mục (Project Structure)

```
wedding-invitation/
├── index.html        # Khung giao diện HTML5 chuẩn SEO & OpenGraph
├── config.js         # File cấu hình trung tâm (toàn bộ dữ liệu website)
├── style.css         # Toàn bộ CSS phong cách sang trọng, animation & responsive
├── script.js         # Xử lý đếm ngược, VietQR, RSVP, Sổ lưu bút, Nhạc nền, Lightbox
└── README.md         # Hướng dẫn chi tiết sử dụng và triển khai
```

---
*Chúc hai bạn một ngày hôn lễ thật hạnh phúc, trọn vẹn và viên mãn! ❤️*
