# Hướng dẫn tích hợp Google Sheets cho RSVP & Lời chúc

Tài liệu này hướng dẫn kết nối form **Xác nhận tham dự (RSVP) & Lời chúc** trên thiệp cưới với Google Sheets thông qua Google Apps Script Web App. Khi cấu hình `rsvpSheetWebhookUrl` trong `config.js`, dữ liệu gửi từ khách mời sẽ được lưu trực tiếp vào Google Sheet và hiển thị lại trên Wish Wall. Nếu để trống `rsvpSheetWebhookUrl`, hệ thống sẽ tự động dùng `/api/rsvps` cục bộ.

---

## Mã nguồn Google Apps Script (`Code.gs`)

Sao chép toàn bộ đoạn mã dưới đây vào trình soạn thảo Apps Script:

```javascript
const SHEET_NAME = 'RSVP';
const HEADERS = ['Thời gian', 'Họ tên', 'Khách mời của', 'Tham dự', 'Lời chúc'];

function getTargetSheet_() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  let sheet = ss.getSheetByName(SHEET_NAME);
  if (!sheet) {
    sheet = ss.getSheets()[0] || ss.insertSheet(SHEET_NAME);
  }
  return sheet;
}

function jsonResponse_(data) {
  return ContentService
    .createTextOutput(JSON.stringify(data))
    .setMimeType(ContentService.MimeType.JSON);
}

function doPost(e) {
  try {
    const raw = e && e.postData && e.postData.contents ? e.postData.contents : '{}';
    const payload = JSON.parse(raw);

    const name = String(payload.name || '').trim();
    const guestOf = payload.guestOf === 'bride' ? 'bride' : 'groom';
    const attending = payload.attending === 'no' ? 'no' : 'yes';
    const message = String(payload.message || '').trim();

    if (!name || !message) {
      return jsonResponse_({ status: 'error', error: 'Missing required fields: name, message' });
    }

    const sheet = getTargetSheet_();
    if (sheet.getLastRow() === 0) {
      sheet.appendRow(HEADERS);
    }

    const createdAt = new Date().toISOString();
    const guestOfLabel = guestOf === 'bride' ? 'Nhà Gái' : 'Nhà Trai';
    const attendingLabel = attending === 'yes' ? 'Có' : 'Không';

    sheet.appendRow([createdAt, name, guestOfLabel, attendingLabel, message]);

    const item = {
      id: Utilities.getUuid(),
      name: name,
      guestOf: guestOf,
      attending: attending,
      message: message,
      createdAt: createdAt
    };

    return jsonResponse_({ status: 'ok', item: item });
  } catch (err) {
    return jsonResponse_({ status: 'error', error: String(err && err.message ? err.message : err) });
  }
}

function doGet(e) {
  try {
    const sheet = getTargetSheet_();
    const lastRow = sheet.getLastRow();
    if (lastRow <= 1) {
      return jsonResponse_([]);
    }

    const rows = sheet.getRange(2, 1, lastRow - 1, 5).getValues();
    const items = rows
      .filter(function (row) {
        return String(row[1] || '').trim() !== '' || String(row[4] || '').trim() !== '';
      })
      .map(function (row, idx) {
        const rawDate = row[0];
        const createdAt = rawDate instanceof Date
          ? rawDate.toISOString()
          : String(rawDate || '');

        return {
          id: 'row-' + (idx + 2),
          name: String(row[1] || ''),
          guestOf: row[2] === 'Nhà Gái' ? 'bride' : 'groom',
          attending: row[3] === 'Có' ? 'yes' : 'no',
          message: String(row[4] || ''),
          createdAt: createdAt
        };
      })
      .reverse();

    return jsonResponse_(items);
  } catch (err) {
    return jsonResponse_({ status: 'error', error: String(err && err.message ? err.message : err) });
  }
}
```

---

## Hướng dẫn cài đặt (3 bước)

1. **Tạo Google Sheet & dán Script**
   - Mở [Google Sheets](https://sheets.google.com) và tạo một bảng tính mới.
   - Trên thanh menu, chọn **Extensions** (Tiện ích mở rộng) → **Apps Script**.
   - Xóa code mặc định trong `Code.gs`, dán toàn bộ đoạn mã ở trên vào và nhấn **Save** (`Ctrl + S`).

2. **Deploy thành Web App**
   - Nhấn nút **Deploy** (Triển khai) ở góc trên bên phải → **New deployment** (Tùy chọn triển khai mới).
   - Ở mục **Select type** (Chọn loại), chọn **Web app** (Ứng dụng web).
   - Thiết lập:
     - **Execute as**: `Me` (Tôi)
     - **Who has access**: `Anyone` (Bất kỳ ai)
   - Nhấn **Deploy**, thực hiện cấp quyền (**Authorize access**) cho tài khoản Google của bạn, sau đó sao chép **Web app URL** (`https://script.google.com/macros/s/.../exec`).

3. **Cấu hình vào `config.js`**
   - Mở file `config.js` ở thư mục gốc dự án.
   - Dán Web App URL vừa sao chép vào thuộc tính `rsvpSheetWebhookUrl`:
     ```js
     rsvpSheetWebhookUrl: "https://script.google.com/macros/s/YOUR_DEPLOYMENT_ID/exec",
     ```
   - Lưu file và tải lại trang web để kiểm tra.

---

## Lưu ý khi cập nhật từ phiên bản cũ (6 cột → 5 cột)

- **Giữ nguyên Web App URL (không cần sửa `config.js`)**: Nếu bạn đã deploy trước đó, sau khi cập nhật `Code.gs`, hãy chọn **Deploy** → **Manage deployments** → nhấn biểu tượng **Edit** (hình cây bút) → ở mục **Version** chọn **New version** → nhấn **Deploy**. URL cũ sẽ được giữ nguyên.
- **Cập nhật tiêu đề cột trên Google Sheet**: Nếu Google Sheet hiện tại đang có cột `Số người` (6 cột cũ), hãy xóa cột `Số người` hoặc cập nhật lại dòng 1 thành đúng 5 cột:
  `Thời gian` | `Họ tên` | `Khách mời của` | `Tham dự` | `Lời chúc` (và căn chỉnh lại các dòng dữ liệu cũ nếu cần).
