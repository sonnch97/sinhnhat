import assert from 'node:assert/strict';
import { readFile, writeFile, readdir } from 'node:fs/promises';
import { createReadStream } from 'node:fs';
import { createHash } from 'node:crypto';
import { extractFile } from '@electron/asar';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
const root = fileURLToPath(new URL('../', import.meta.url)), out = path.join(root, 'Ban-Xuat/Windows'), pkg = JSON.parse(await readFile(path.join(root, 'package.json'), 'utf8'));
const name = `Mon-Qua-Sinh-Nhat-${pkg.version}-Windows-x64.exe`, executable = path.join(out, name);
const report = JSON.parse(await readFile(path.resolve(root, process.argv[2]), 'utf8'));
assert.equal(report.status, 'PASS'); assert.equal(path.resolve(report.executable), executable);
const archive = path.join(out, 'win-unpacked/resources/app.asar'), files = ['desktop/main.cjs', 'desktop/preload.cjs', 'desktop/resources/icon.png'];
const manifest = JSON.parse(await readFile(path.join(root, 'dist/site-files.json'), 'utf8'));
for (const name of manifest.files) {
  let expected = await readFile(path.join(root, 'dist', name));
  if (name === 'index.html') expected = Buffer.from(expected.toString('utf8').replace(/  <link[^>]*https:\/\/fonts\.[^>]*>\r?\n/g, ''));
  assert.ok(expected.equals(await readFile(path.join(root, 'desktop/web', name))), 'Prepared desktop matches current source: ' + name);
}
async function walk(directory) { for (const entry of await readdir(path.join(root, directory), { withFileTypes: true })) { const child = path.join(directory, entry.name); if (entry.isDirectory()) await walk(child); else files.push(child); } }
await walk('desktop/web');
for (const file of files) assert.ok((await readFile(path.join(root, file))).equals(extractFile(archive, path.normalize(file))), 'Packaged file matches source: ' + file);
const hash = createHash('sha256'); for await (const bytes of createReadStream(executable)) hash.update(bytes); const sha256 = hash.digest('hex');
await writeFile(path.join(out, 'SHA256.txt'), sha256 + '  ' + name + '\n');
await writeFile(path.join(out, 'HUONG-DAN.txt'), `MÓN QUÀ SINH NHẬT ${pkg.version} — WINDOWS PORTABLE

Nhấp đúp ${name} trên Windows 10/11 64-bit.
Không cần cài đặt, Node.js, chạy lệnh hoặc kết nối mạng.
Chỉ cần EXE để dùng app hoặc chép sang máy khác.
Nếu bản cũ đang mở, đóng bản cũ trước khi mở EXE mới.

MỞ QUÀ
Món quà bắt đầu bằng màn Chạm để mở, có đếm ngược đến 0h ngày sinh nhật.
Lần chạm đó bật nhạc luôn. Website ZIP và link đã đăng là bản dành cho người nhận:
các nút làm quà được ẩn. Muốn xem đúng bản đó, mở Tạo món quà > Giao diện >
Xem trước trên điện thoại, hoặc mở website ZIP đã xuất.

ĐI QUA CÁC CẢNH
Lời chào → Hộp kỷ niệm → Bó hoa → Một điều ước → Lá thư → Một cái ôm → Hành trình.
Nền đổi theo một ngày: sáng, chiều, hoàng hôn, ánh nến, đêm sao rồi bình minh.
Cảnh Điều ước tắt đèn khi nến cháy; cảnh Hành trình nối ảnh thành con đường 4 năm.
Chạm ảnh trong album để xem toàn màn hình; vuốt ngang đổi ảnh, vuốt xuống để đóng.
Cảnh Bó hoa hiển thị ảnh bó hoa và lời chúc sinh nhật.
Bấm Tiếp / Quay lại, phím ← →, chọn số cảnh hoặc vuốt ngang trên điện thoại.
Chỉ một cảnh hiển thị; album nhiều ảnh và thư dài cuộn bên trong cảnh đó.
Tự chuyển dùng thời lượng ở Tạo món quà > Trình chiếu; có tạm dừng/tiếp tục/dừng.
Mở hộp thoại hoặc ẩn cửa sổ sẽ tạm dừng hành trình tự động.
Nhạc bám theo cảnh đang mở. Ảnh và hộp quà giữ nhạc riêng nếu đã chọn.
Trong hành trình còn có 5 bí mật: chai thư, bưu thiếp, ngôi sao khi thổi nến,
dấu niêm phong và cái ôm. Tìm đủ để mở kho báu cuối với lời chúc riêng.

1. TẠO MÓN QUÀ: nút ở thanh trên.
   Lời nhắn: tên, ngày sinh nhật, lời mở đầu, lá thư, chữ ký và lời chúc.
   Album: thêm ảnh, kéo thả/↑↓ sắp xếp, Chỉnh để cắt/xoay/chú thích.
   Giao diện: kiểu mèo mặc định, phông chữ, chuyển ảnh, ảnh bìa, xem trước điện thoại.
   Trình chiếu: thời lượng từng ảnh/cảnh, tự chuyển và tạm dừng/tiếp tục.
2. NHẠC TỪNG CẢNH: chọn bài cho từng đoạn, hộp quà và từng ảnh.
   Chỉnh âm lượng, phát lặp, điểm bắt đầu/kết thúc và chuyển nhạc mượt 0–5 giây.
3. LƯU PROJECT .ham để giữ đầy đủ ảnh, nhạc, nội dung và thiết lập.
   Mở project để chỉnh tiếp, kể cả trên máy khác. Không tự lưu toàn bộ project.
4. XUẤT WEBSITE KÈM NHẠC trong phần nhạc để tạo ZIP dành cho người nhận.
   Người nhận giải nén toàn bộ, mở index.html và bấm Bật chút nhạc.
   Website đã xuất xem/nghe được ngoại tuyến. Muốn xuất lại từ website,
   cần mở qua HTTP; dùng EXE để chỉnh và xuất trực tiếp thuận tiện hơn.

Ctrl+E: chỉnh món quà. Ctrl+O: mở project. Ctrl+S: lưu project.
Ctrl+Shift+S: đến phần xuất website.

GIAO DIỆN
Bấm Giao diện ở thanh trên hoặc mở Tạo món quà > Giao diện.
Giao diện mèo mặc định có nền hồng và tranh mèo đi cùng EXE và ZIP.
Phông chữ, chuyển ảnh và ảnh bìa được giữ khi lưu project và xuất website.
Project cũ mở với giao diện mèo, giữ các thiết lập đã lưu.

Album tối đa 100 ảnh; mỗi ảnh đầu vào tối đa 20 MB, tự thu về 1920 px.
Ảnh gốc trên máy không bị sửa. GIF khi xử lý chuyển thành ảnh tĩnh.
Nhạc tối đa 50 MB/bài, 100 bài, tổng 300 MB; định dạng phải đọc được bởi Chromium.
Project chứa cả bài chưa dùng; ZIP website chỉ kèm các bài đã gắn vào cảnh.
Đóng app khi chưa lưu sẽ có lời nhắc. EXE này chưa ký số nhà phát hành.
`);
await writeFile(path.join(out, `KIEM-TRA-${pkg.version}.json`), JSON.stringify({ version: pkg.version, artifact: name, sha256, runtimeFilesVerified: files.length, smokeTest: report }, null, 2));
console.log('Verified EXE, runtime sources and SHA256:', name, sha256);
