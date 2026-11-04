# Gửi Hà M — Một chiếc hộp sinh nhật

Website tĩnh, không cần tài khoản hay đăng nhập để xem. Thiết kế màu hồng, mèo minh họa tự vẽ, album Polaroid, góc mèo hóa trang Zoro, bánh sinh nhật có thể tắt/thắp nến và giai điệu hộp nhạc tự tổng hợp.

Hiệu ứng trong `dist/effects.css` và `dist/effects.js`: ánh hồng chuyển sắc, sao lấp lánh, mèo và ảnh đung đưa, chiều sâu theo con trỏ, nội dung hiện dần khi cuộn, hộp thoại mở/đóng mềm, chuyển ảnh, ngọn nến lung linh và khói khi tắt nến. Bụi sao giới hạn 30 khung hình/giây và giảm số lượng trên điện thoại. Các hiệu ứng tuân theo `prefers-reduced-motion`; chuyển động nền dừng khi tab bị ẩn. Không dùng thêm thư viện.

## Album demo 100 ảnh

- `dist/content.js`: `demo100: true` bật album 100 ảnh chụp mẫu; đổi thành `false` để quay về 6 hình minh họa ban đầu.
- 100 ảnh khác nhau lấy từ Lorem Picsum / Unsplash, được lưu trong `dist/assets/demo100/`, không phải ảnh của Hà M. Tác giả và liên kết gốc hiển thị khi mở ảnh; danh sách đầy đủ trong `credits.json`.
- Mỗi ảnh có bản thu nhỏ WebP 640×480 và bản lớn JPEG 1600×1200. Chỉ tạo 18 thẻ ảnh ban đầu; mỗi lần “Xem thêm” nối thêm tối đa 18 thẻ, không dựng lại các thẻ cũ.
- Album chỉ dùng bản nhỏ và `loading="lazy"`. Trình xem cho phép duyệt đủ 100 ảnh, tải bản lớn của ảnh đang mở, giữ ảnh nhỏ trong lúc chờ, hủy ảnh đang chờ khi chuyển và bỏ nguồn ảnh khi đóng.
- Nút thử ảnh từ thiết bị vẫn giới hạn 24 ảnh/lần; các ảnh này không tải lên máy chủ. “Về ảnh minh họa” quay lại album demo 100 ảnh.
- `node create-demo100.mjs` tái tạo album mẫu. Script tải ảnh qua API công khai; bỏ qua các tệp mẫu đã tải, kiểm tra đủ 100 ảnh thu nhỏ có nội dung khác nhau và lưu dung lượng trong `credits.json`.
- Các con số dung lượng là dữ liệu của bộ ảnh mẫu, không phải cam kết tốc độ với mọi ảnh hoặc mọi thiết bị.

## Chạy tại máy

```powershell
npm run dev
```

Mở http://127.0.0.1:4178. Không có bước cài thư viện.

## Thay ảnh và lời nhắn

- Đặt ảnh thật trong `dist/assets/memories/`, dùng tên không dấu, chẳng hạn `ha-m-01.jpg`.
- Mở `dist/content.js`, sửa `image`, `title`, `note`, `category` của từng mục `memories`.
- `category` nhận `smiles`, `days`, `cats`. Có thể thêm nhiều mục; bộ lọc và trình xem tự cập nhật.
- Sửa `letter`, `signature`, `compliments`, `wishes` trong cùng file để cá nhân hóa.
- Nút **Thử ảnh kỷ niệm** trên trang chỉ xem ảnh bằng object URL trong trình duyệt hiện tại. Ảnh không tải lên máy chủ, không tự lưu và mất khi tải lại trang. Để xuất bản ảnh thật, cần thêm ảnh vào mã nguồn rồi triển khai lại.

Tất cả hình minh họa SVG là tài nguyên tự tạo cho bản nháp, không dùng ảnh người lạ làm ảnh Hà M. Ghi chú mặc định là nội dung gợi ý, cần thay bằng câu chuyện thật trước khi tặng.

## Quyền truy cập

Theo yêu cầu, bản test được đặt công khai: ai có URL đều xem được và không cần đăng nhập ChatGPT. Trang có `noindex, nofollow` và `robots.txt` để yêu cầu công cụ tìm kiếm không lập chỉ mục; điều này không phải mật khẩu hay cơ chế bảo vệ ảnh. Bản này chưa có ảnh cá nhân.

Không có biểu mẫu đăng nhập, phân tích hành vi, kết nối ứng dụng hay API lưu ảnh. Phông chữ tải từ Google Fonts với phông dự phòng nếu không có mạng.

## Kiểm tra

```powershell
npm run check
```

Nguồn website nằm trong `dist/`; manifest Sites trong `.openai/hosting.json`.
