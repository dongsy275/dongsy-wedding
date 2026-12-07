# Hướng Dẫn Thêm Nhạc Nền Cưới (Background Music)

Trang web thiệp cưới đã tích hợp sẵn trình phát nhạc lãng mạn. Bạn có thể sử dụng file nhạc cưới của chính bạn rất dễ dàng:

## Cách 1: Sử dụng file MP3 cá nhân (Khuyên dùng)
1. Chuẩn bị file nhạc MP3 bạn yêu thích (ví dụ: *Beautiful In White*, *Until I Found You*, *Ánh Nắng Của Anh*, *A Thousand Years*...).
2. Sao chép file đó vào thư mục `audio/` này và đặt tên là `wedding-song.mp3` (hoặc tên tùy ý, ví dụ `my-wedding-song.mp3`).
3. Mở file `config.js`, tìm đến mục `music`:
   ```javascript
   music: {
     enable: true,
     autoPlay: true,
     title: "Tên Bài Hát Của Bạn",
     audioUrl: "audio/wedding-song.mp3",
     fallbackUrl: "https://cdn.jsdelivr.net/gh/vinitshahdeo/Wedding-Invitation@master/assets/mp3/song.mp3"
   }
   ```
4. Lưu file `config.js` và tải lại trang web (F5).

## Cách 2: Sử dụng link nhạc trực tuyến (Online Direct URL)
- Trong `config.js`, bạn có thể dán trực tiếp một đường dẫn MP3 online hoạt động ổn định (trả về HTTP 200).
- Hệ thống hỗ trợ tính năng tự động chuyển đổi sang `fallbackUrl` nếu đường dẫn chính gặp lỗi kết nối hoặc 404.
