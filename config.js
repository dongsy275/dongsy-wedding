/**
 * ====================================================================
 * WEDDING INVITATION CONFIGURATION
 * ====================================================================
 * Chỉ cần chỉnh sửa các thông tin trong file này để thay đổi toàn bộ nội dung website.
 * Sau khi sửa xong, lưu file và tải lại trang web (F5) để thấy thay đổi ngay lập tức.
 */

window.WEDDING_CONFIG = {
  // THÔNG TIN CẶP ĐÔI
  // Ảnh cưới chung hiển thị ở mục Cô Dâu & Chú Rể
  couplePhoto: "./images/couple/special.jpg",
  groom: {
    fullName: "Đồng Tiến Sỹ",
    shortName: "Đồng Sỹ",
    bio: "Cổ điển, tôn trọng, ngáo ngơ nhưng luôn yêu em.",
    fatherName: "Đồng Văn Thuận",
    motherName: "Mai Thị Huyên",
    phone: "0332 357 536",
  },
  bride: {
    fullName: "Phùng Thị Bích",
    shortName: "Phùng Bích",
    bio: "Xinh đẹp, chăm chỉ và luôn quan tâm đến anh.",
    fatherName: "Phùng Văn Trọng",
    motherName: "Trần Thị Xã",
    phone: "0384 238 572",
  },

  // THỜI GIAN & THÔNG ĐIỆP CHÍNH
  weddingDate: "2027-01-02T10:00:00", // Định dạng YYYY-MM-DDTHH:mm:ss cho bộ đếm ngược
  displayDate: "Thứ Bảy, 02 Tháng 01, 2027",
  shortDate: "02 . 01 . 2027",
  weddingQuote: "Tình yêu đích thực không phải là nhìn vào mắt nhau, mà là cùng nhau nhìn về một hướng.",
  invitationMessage: "Trân trọng kính mời quý khách, anh chị em và bạn bè thân hữu tới tham dự bữa cơm thân mật, chung vui và chúc phúc cho ngày trọng đại của chúng tôi.",

  // MÀN HÌNH MỞ THIỆP CƯỚI (WELCOME ENVELOPE COVER)
  // Giải pháp tiêu chuẩn cao cấp giúp 100% điện thoại phát nhạc ngay lập tức
  welcomeCover: {
    enabled: true, // true: Bật màn hình mở phong bì sang trọng; false: Vào trực tiếp
    badge: "Save The Date",
    title: "Thiệp Mời Thành Hôn",
    invitationText: "Trân trọng kính mời quý khách",
    buttonText: "💌 Chạm để Mở Thiệp",
    musicNotice: "Âm nhạc sẽ tự động phát khi mở thiệp",
    autoOpenDelay: 0 // Số ms tự động mở nếu trình duyệt cho phép autoplay ngay từ đầu (0 = chờ khách bấm)
  },

  // DANH SÁCH CÁC SỰ KIỆN / TIỆC CƯỚI
  events: [
    {
      title: "Lễ Vu Quy (Nhà Gái)",
      time: "09:00",
      date: "02/01/2027",
      calendarDate: "20270102T090000",
      venue: "Tư Gia Nhà Gái",
      address: "Thôn Toại An, xã Chí Minh, TP Hải Phòng",
      mapUrl: "https://www.google.com/maps?q=20.8302213,106.4092747",
      note: "Lễ xuất giá và tiệc trà thân mật tại tư gia nhà gái."
    },
    {
      title: "Lễ Thành Hôn (Nhà Trai)",
      time: "09:00",
      date: "02/01/2027",
      calendarDate: "20270102T100000",
      venue: "Tư Gia Nhà Trai",
      address: "1/26/16 phố Đa Cẩm, phường Việt Hoà, TP Hải Phòng",
      mapUrl: "https://www.google.com/maps?q=20.9481853,106.3017095",
      note: "Lễ rước dâu và làm lễ gia tiên tại gia đình nhà trai."
    }
  ],


  // ALBUM ẢNH CƯỚI (PHOTO GALLERY)
  gallery: [
    {
      url: "./images/gallery/photo-1.jpg",
      thumb: "./images/gallery/photo-1-thumb.jpg",
      title: "Nhìn nhau thật lâu"
    },
    {
      url: "./images/gallery/photo-2.jpg",
      thumb: "./images/gallery/photo-2-thumb.jpg",
      title: "Nắm tay nhau đi hết chặng đường dài"
    },
    {
      url: "./images/gallery/photo-3.jpg",
      thumb: "./images/gallery/photo-3-thumb.jpg",
      title: "Nụ cười hạnh phúc ngày chung đôi"
    },
    {
      url: "./images/gallery/photo-4.jpg",
      thumb: "./images/gallery/photo-4-thumb.jpg",
      title: "Khoảnh khắc rạng rỡ bên hoa cưới"
    },
    {
      url: "./images/gallery/photo-5.jpg",
      thumb: "./images/gallery/photo-5-thumb.jpg",
      title: "Cái ôm ấm áp ngày về chung nhà"
    },
    {
      url: "./images/gallery/photo-6.jpg",
      thumb: "./images/gallery/photo-6-thumb.jpg",
      title: "Cùng nhau cười thật tươi nhé"
    },
    {
      url: "./images/gallery/photo-7.jpg",
      thumb: "./images/gallery/photo-7-thumb.jpg",
      title: "Lời thì thầm dịu dàng bên cửa sổ"
    },
    {
      url: "./images/gallery/photo-8.jpg",
      thumb: "./images/gallery/photo-8-thumb.jpg",
      title: "Vũ điệu tình yêu của đôi mình"
    }
  ],

  // NHẠC NỀN (BACKGROUND MUSIC)
  music: {
    enable: true,
    autoPlay: true, // Tự động phát khi tương tác trang đầu tiên (tuân thủ chính sách trình duyệt)
    title: "Một đời - 14 Casper, Bon Nghiêm",
    // Đường dẫn file MP3: ưu tiên file cục bộ trong thư mục audio/ hoặc link trực tiếp online (HTTP 200)
    audioUrl: "audio/wedding-song.mp3",
    // Link online dự phòng tự động chuyển sang nếu đường dẫn trên bị lỗi hoặc không tìm thấy:
      fallbackUrl: "https://www.youtube.com/watch?v=JgTZvDbaTtg"
  },

  // HIỆU ỨNG TRANG WEB
  effects: {
    fallingPetals: true, // Bật/tắt cánh hoa rơi lãng mạn
    petalsCount: 22
  },

  // GOOGLE SHEETS RSVP WEBHOOK
  // Dán URL Web App của Google Apps Script vào đây; để trống để dùng /api/rsvps cục bộ
  rsvpSheetWebhookUrl: "https://script.google.com/macros/s/AKfycbwSOoyVfek6xewMVnMYwp7kpp5tBNl40pNMLj1B9EcQqOB_K24cUUl9lz8C2m5GHz3TWg/exec"
};
