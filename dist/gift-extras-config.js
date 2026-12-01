// Cấu hình cho màn mở quà, đếm ngược, cảnh Hành trình và lời nhắn ghi âm.
// Tệp này được chép nguyên vẹn khi xuất website ZIP, nên sửa ở đây là đủ.
// Viết {name} ở bất kỳ câu nào để chèn tên người nhận.
window.BIRTHDAY_EXTRAS = {
  // Ngày sinh nhật (năm-tháng-ngày). Đếm ngược tới 0h ngày này theo giờ trên máy người xem.
  // Nếu đã nhập ngày trong "Tạo món quà → Lời nhắn" thì ngày đó được ưu tiên.
  birthday: '2026-12-04',

  opening: {
    enabled: true,
    kicker: 'BƯU PHẨM ĐẶC BIỆT',
    title: 'Có một món quà đang chờ {name}',
    button: 'Chạm để mở',
    note: 'nhớ bật âm thanh lên nhé ♪',
    // true: trước 0h ngày sinh nhật chỉ xem được đếm ngược, chưa mở được quà.
    lockUntilBirthday: false
  },

  journey: {
    kicker: 'HÀNH TRÌNH CỦA CHÚNG MÌNH',
    title: 'Con đường',
    titleAccent: 'kỷ niệm.',
    intro: 'Chạm vào từng tấm biển để mở ảnh và lời nhắn.',
    // Mỗi bảng xếp hình từ trái sang phải, từ trên xuống dưới.
    stickerSheets: [
      {
        src: 'assets/journey-stickers.webp?v=2', columns: 4, rows: 3,
        ids: [
          'ky-niem-001', 'ky-niem-008', 'ky-niem-017', 'gom-anh-04',
          'ky-niem-026', 'ky-niem-033', 'ky-niem-041', 'ky-niem-048',
          'ky-niem-055', 'ky-niem-062', 'ky-niem-070', 'ky-niem-077'
        ]
      },
      {
        src: 'assets/journey-stickers-1.webp', columns: 4, rows: 3,
        ids: [
          'ky-niem-002', 'ky-niem-003', 'ky-niem-004', 'ky-niem-005',
          'ky-niem-006', 'ky-niem-007', 'ky-niem-009', 'ky-niem-010',
          'ky-niem-011', 'ky-niem-012', 'ky-niem-013', 'ky-niem-015'
        ]
      },
      {
        src: 'assets/journey-stickers-2.webp', columns: 4, rows: 3,
        ids: [
          'ky-niem-016', 'ky-niem-018', 'ky-niem-019', 'ky-niem-020',
          'gom-anh-01', 'gom-anh-02', 'gom-anh-03', 'gom-anh-05',
          'ky-niem-021', 'ky-niem-022', 'ky-niem-023', 'ky-niem-024'
        ]
      },
      {
        src: 'assets/journey-stickers-3.webp', columns: 4, rows: 3,
        ids: [
          'ky-niem-025', 'ky-niem-027', 'ky-niem-028', 'ky-niem-029',
          'ky-niem-030', 'ky-niem-031', 'ky-niem-032', 'ky-niem-034',
          'ky-niem-035', 'ky-niem-036', 'ky-niem-037', 'ky-niem-038'
        ]
      },
      {
        src: 'assets/journey-stickers-4.webp', columns: 4, rows: 3,
        ids: [
          'ky-niem-039', 'ky-niem-040', 'ky-niem-042', 'ky-niem-043',
          'ky-niem-044', 'ky-niem-045', 'ky-niem-046', 'ky-niem-047',
          'ky-niem-049', 'ky-niem-050', 'ky-niem-051', 'ky-niem-052'
        ]
      },
      {
        src: 'assets/journey-stickers-5.webp', columns: 4, rows: 3,
        ids: [
          'ky-niem-053', 'ky-niem-054', 'ky-niem-056', 'ky-niem-057',
          'ky-niem-058', 'ky-niem-059', 'ky-niem-060', 'ky-niem-061',
          'ky-niem-063', 'ky-niem-064', 'ky-niem-065', 'ky-niem-066'
        ]
      },
      {
        src: 'assets/journey-stickers-6.webp', columns: 4, rows: 3,
        ids: [
          'ky-niem-067', 'ky-niem-068', 'ky-niem-069', 'ky-niem-071',
          'ky-niem-072', 'ky-niem-073', 'ky-niem-074', 'ky-niem-075',
          'ky-niem-076'
        ]
      }
    ],
    duplicateIds: [],
    albumOnlyIds: ['anh2-01', 'anh2-02', 'anh2-03', 'anh2-04', 'anh2-05'],
    // Nếu muốn chọn ảnh khác, điền mã ảnh theo thứ tự đặt biển.
    photoIds: [],
    ending: 'Hẹn {name} ở sinh nhật năm sau nhé ♡',
    endingNote: 'và cả những năm sau nữa.'
  },

  voice: {
    // Đặt file ghi âm vào dist/assets/voice/ rồi sửa tên ở đây (mp3 hoặc m4a đều được).
    src: 'assets/voice/loi-nhan.mp3',
    title: 'Một lời nhắn bằng giọng mình',
    note: 'Đeo tai nghe vào rồi bấm nghe nhé.'
  }
};
