# Gửi Hà M — Một chiếc hộp sinh nhật

Website tĩnh, không cần tài khoản hay đăng nhập để xem. Thiết kế màu hồng, mèo minh họa tự vẽ, album Polaroid, góc mèo hóa trang Zoro, bánh sinh nhật có thể tắt/thắp nến và giai điệu hộp nhạc tự tổng hợp.

## Bản 3.4.2 — chai thư lúc hoàng hôn

Đoạn mở đầu dùng hình động từ GIF **Message in a Bottle at Sunset** do người dùng cung cấp. Ứng dụng phát một lượt bằng MP4 rồi vào cảnh Lời chào. Có thể bỏ qua hoặc phát lại.

EXE 3.4.2: `Ban-Xuat/Windows/Mon-Qua-Sinh-Nhat-3.4.2-Windows-x64.exe`.

## Bản 3.4.1 — chuyển động mở đầu tự nhiên hơn

Chai thư trôi nhỏ hơn, nhấp nhô theo từng đợt sóng, chậm dần khi cập bờ và có bọt nước chạm cát. Cô gái có hai dáng bước nối tiếp, bóng chân bám mặt cát và chuyển sang tư thế cúi nhặt trong thời gian ngắn để tránh cảm giác sai khớp. Nhấn **Xem lại đoạn mở đầu** ở cảnh Lời chào để xem từ đầu.

EXE 3.4.1: `Ban-Xuat/Windows/Mon-Qua-Sinh-Nhat-3.4.1-Windows-x64.exe`. Mã SHA256 và báo cáo kiểm tra nằm cùng thư mục.

## Bản 3.4 — đoạn phim mở đầu trên bãi biển

Khi mở website từ đầu, một chai thủy tinh chứa cuộn thư lênh đênh trên biển rồi dạt vào bờ. Cô gái hoạt hình lấy cảm hứng từ ảnh tham chiếu bước tới, nhặt và mở chai; hành trình tiếp tục ở cảnh **Lời chào**. Có nút **Bỏ qua đoạn mở đầu** và **Xem lại đoạn mở đầu**. Liên kết tới một cảnh cụ thể và bản xem trước trong trình chỉnh sửa mở thẳng cảnh đó. Ảnh chân dung tham chiếu không được đóng gói cùng website.

## Trái tim hạt sáng biết đập

Hành trình hiện có sáu cảnh: **Lời chào → Hộp kỷ niệm → Bó hoa → Một điều ước → Lá thư → Một cái ôm**. Ở cảnh bó hoa, các hạt sáng màu hồng tạo thành trái tim, đập theo nhịp rõ ràng rồi chuyển thành bó hoa đung đưa nhẹ. Nút **Xem tim đập lại** chạy lại toàn bộ hiệu ứng. Ảnh bó hoa dựa sát ảnh người dùng cung cấp, có bản WebP nền trong suốt cho website và PNG dự phòng trong `dist/assets/bouquet/`.

Cảnh hoạt động bằng Canvas và dừng khi chuyển cảnh hoặc ẩn tab. Người bật tùy chọn giảm chuyển động sẽ thấy bó hoa tĩnh ngay. Nhạc và thời lượng trình chiếu của cảnh bó hoa có thể chỉnh riêng như các cảnh khác; mặc định là 12 giây để thấy trọn nhịp tim và lúc hoa nở. Website ZIP đóng gói ảnh và hiệu ứng để chạy ngoại tuyến.

## Bản 3.2 — 5 bí mật và kho báu cuối

Năm cảnh có một bí mật riêng: **nhặt chai thư** ở lời chào, **lật bưu thiếp** trong album, **thổi nến** để thấy ngôi sao, **mở dấu niêm phong** ở cuối lá thư và **nhận một cái ôm**. Cảnh bó hoa có hiệu ứng riêng và không làm đổi điều kiện tìm đủ 5 mảnh. Tìm đủ 5 mảnh sẽ mở món quà cuối cùng với tên người nhận và những lời chúc lấy từ nội dung bạn đã viết; có thể rút thêm lời chúc hoặc mở lại kho báu. Thanh điều hướng cho biết đã tìm được bao nhiêu bí mật. Tất cả đều dùng được bằng chạm hoặc bàn phím và hoạt động ngoại tuyến trong website ZIP.

Cảnh đầu của theme Zoro được thu gọn trên điện thoại để tranh, nút **Mở quà** và chai thư cùng hiện sớm hơn. Mở project khác sẽ bắt đầu lại cuộc tìm kiếm; chuyển theme vẫn giữ những mảnh đã tìm trong lần xem hiện tại. Trải nghiệm này không thay đổi album, thư và nhạc của món quà.

EXE bản 3.2: `Ban-Xuat/Windows/Mon-Qua-Sinh-Nhat-3.2.1-Windows-x64.exe`.

## Bản 3.1 — One Piece · Zoro

Vào **Đổi theme → One Piece · Zoro** để mở hải trình chibi: nền biển Grand Line, tàu Sunny, bản đồ hải trình và 3 khoảnh khắc Zoro màu nước. Tranh riêng cho lời chào, bánh sinh nhật, lá thư và cảnh kết; phần kỷ niệm có một góc nhật ký Zoro bên cạnh album của bạn. Ảnh bìa riêng được ưu tiên nếu đã chọn.

Cả 4 tranh đều được tạo riêng bằng ImageGen, đóng gói tại `dist/assets/themes/zoro/`; không cần tải ảnh từ mạng khi sử dụng. Nền và tranh đi theo website ZIP, EXE và theme trong project `.ham`. Đổi sang theme khác khôi phục hình minh họa tương ứng, giữ nguyên ảnh, lời nhắn và nhạc đã chỉnh. Prompt tạo tranh lưu trong `artwork/ZORO-PROMPTS.md`.


## Bản 3.0 — hành trình qua từng cảnh

Bản 3.0 mở món quà như một câu chuyện gồm 5 cảnh; bản hiện tại thêm cảnh Bó hoa như mô tả ở đầu tài liệu. Chỉ cảnh hiện tại được hiển thị. Dùng **Tiếp**, **Quay lại**, các số cảnh hoặc phím mũi tên trái/phải; trên điện thoại có thể vuốt ngang ở vùng trống. Cảnh cuối có nút xem lại từ đầu.

Thanh điều hướng luôn hiện. Ảnh nhiều và thư dài được cuộn trong cảnh hiện tại, không cuộn lẫn sang cảnh tiếp theo. Phím mũi tên trong trình xem ảnh vẫn dùng để chuyển ảnh; khi mở hộp thoại, điều hướng cảnh được khóa.

**Tự chuyển** bắt đầu từ cảnh đang mở, dùng thời lượng riêng trong **Tạo món quà → Trình chiếu**. Có tạm dừng, tiếp tục và dừng. Mở hộp thoại hoặc ẩn cửa sổ sẽ tạm dừng tự chuyển; bấm tiếp tục khi muốn đi tiếp. Chuyển cảnh thủ công sẽ dừng hành trình tự động. Chuyển cảnh có hiệu ứng theo thiết lập đã chọn và tôn trọng tùy chọn giảm chuyển động.

Nhạc đổi theo cảnh hiện tại; nhạc của từng ảnh/hộp quà vẫn được ưu tiên khi mở. Chín theme, trình chỉnh, project `.ham`, album và xuất ZIP đều dùng với giao diện đi cảnh. Xem trước điện thoại mở đúng cảnh đang chỉnh. Mở project bắt đầu lại ở cảnh lời chào; website ZIP cũng chạy theo cảnh khi mở ngoại tuyến.


## Bản 2.1 — theme theo nhiều phong cách

Bấm **Đổi theme** ở thanh trên, hoặc vào **Tạo món quà → Giao diện**. Có 9 theme với hình xem trước:

| Theme | Phong cách |
| --- | --- |
| Hồng dịu dàng | Thiệp lãng mạn, màu hồng, đường cong mềm |
| Tím mộng mơ | Bầu trời cổ tích, ánh sao, khung ảnh vòm |
| Xanh bình yên | Tối giản, khoảng trắng, album thẳng hàng |
| Đào ấm áp | Sổ lưu bút, giấy kẻ ô, băng dính Polaroid |
| Vườn ban mai | Thiên nhiên, xanh lá, khung cửa vòm và giấy kem |
| Thư từ ngày xưa | Thiệp cổ điển, giấy ngà, viền kép và ảnh phim |
| Đêm điện ảnh | Nền xanh đêm, chữ sáng, điểm vàng champagne |
| Tiệc sắc màu | Pop vui nhộn, khối màu nổi, viền đậm |
| One Piece · Zoro | Hải trình chibi màu nước, biển Grand Line, tàu Sunny và Zoro |

Chọn theme áp dụng nền, trang trí, khung ảnh, kiểu chữ và chuyển ảnh. Bạn vẫn có thể chỉnh riêng phông chữ/chuyển ảnh sau đó. **Xem theme trên toàn trang** đóng trình chỉnh để xem ngay; **Xem trước trên điện thoại** hiển thị đúng theme đang chọn. Theme được giữ trong project `.ham` và gói website ZIP, không thay đổi lời nhắn, ảnh hay nhạc. Project cũ vẫn mở được.

## Tạo món quà bằng giao diện

Mở `Ban-Xuat/Windows/Mon-Qua-Sinh-Nhat-3.2.1-Windows-x64.exe` trên Windows 10/11 64-bit. Đây là bản portable, không cần cài Node.js, chạy lệnh hay có mạng. Nhấn **Tạo món quà** ở thanh trên.

1. **Lời nhắn:** đổi tên người nhận, ngày sinh nhật, lời chúc đầu trang, lời mở đầu, tiêu đề thư, các đoạn thư, chữ ký, lời chúc thổi nến và lời nhắn khi nhận cái ôm. Trang cập nhật ngay khi nhập.
2. **Album:** thêm tối đa 100 ảnh; kéo thả hoặc dùng ↑ ↓ để đổi thứ tự. **Chỉnh** cho phép chọn tỉ lệ cắt, kéo vị trí, thu phóng, xoay 90°, đổi tên, nhóm và chú thích. Ảnh thêm được giảm về tối đa 1920 px; có nút giảm dung lượng toàn album về tối đa 1600 px. Ảnh gốc trên máy không bị sửa; GIF khi xử lý trở thành ảnh tĩnh.
3. **Giao diện:** chín theme theo các phong cách trên, ba kiểu chữ, ảnh bìa riêng, ba kiểu chuyển ảnh. **Xem trước trên điện thoại** mở khung 390 px với đúng nội dung, theme và album đang chỉnh.
4. **Trình chiếu:** tự chuyển từng ảnh với thời lượng 2–60 giây hoặc tự đi qua năm đoạn website với thời lượng riêng 2–120 giây. Có tạm dừng, tiếp tục, tiếp và kết thúc; tự tạm dừng khi ẩn cửa sổ. Người nhận cũng có nút **Trình chiếu** ở album.
5. **Lưu & gửi:** lưu toàn bộ món quà thành project `.ham`, mở lại để chỉnh tiếp hoặc chuyển máy. Project chứa nội dung, ảnh, ảnh bìa, thiết lập và **toàn bộ** thư viện nhạc, kể cả bài chưa dùng. Xuất ZIP chỉ kèm các bài được gắn vào cảnh.

**Lưu project trước khi đóng để giữ mọi chỉnh sửa.** Không có tự động lưu toàn bộ project. Nhạc có bản lưu riêng trong trình duyệt; ảnh và lời nhắn đang chỉnh được giữ đầy đủ trong tệp `.ham`. Bản EXE hỏi lưu khi đóng nếu có thay đổi; bản web nhắc trước khi tải lại hoặc rời trang.

Phím tắt: `Ctrl+S` lưu project, `Ctrl+O` mở project; trong EXE có `Ctrl+E` mở trình chỉnh, `Ctrl+Shift+S` đến phần xuất website. Cửa sổ lưu của EXE cho phép chọn thư mục và tên tệp.

### Chuyển nhạc và chọn đoạn phát

Trong **Nhạc từng cảnh**, chỉnh **Chuyển nhạc mượt giữa các cảnh** từ 0–5 giây. Bài cũ nhỏ dần trong khi bài mới lớn dần. Nhập **Bắt đầu từ** và **Kết thúc ở** theo giây để chọn đoạn của từng cảnh/ảnh; để trống kết thúc để phát đến hết bài. Phát lặp quay lại đầu đoạn đã chọn; tắt phát lặp sẽ dừng khi hết đoạn. Điểm kết thúc phải lớn hơn điểm bắt đầu, điểm bắt đầu phải nằm trong thời lượng bài. Hai cảnh dùng cùng bài và cùng đoạn tiếp tục phát liền nhau. Mốc cắt áp dụng cho nhạc từ máy; giai điệu hộp nhạc dùng bản có sẵn.

### Tạo lại bản EXE từ mã nguồn

```powershell
npm ci
npm run build:exe
```

EXE được tạo trong `Ban-Xuat/Windows/`. Gói website mặc định vẫn tạo bằng `npm run package`. Website đã xuất có thể mở bằng `index.html` để xem/nghe ngoại tuyến; để xuất lại từ bản web cần chạy qua HTTP. EXE hỗ trợ chọn nhạc, lưu project và xuất ZIP ngay, không cần máy chủ.

## Nhạc riêng cho từng cảnh và từng ảnh

1. Mở EXE, hoặc chạy `npm run dev` rồi mở http://127.0.0.1:4178. Bấm **Nhạc từng cảnh** trên đầu trang.
2. Chọn **Nhạc chung cho website**, một đoạn, hộp quà hoặc một ảnh trong danh sách. Khi đang xem ảnh lớn, có thể bấm **Chọn nhạc cho ảnh này**.
3. Bấm **Chọn nhạc từ máy**. Bài đầu tiên được gắn vào cảnh đang chọn; các bài còn lại vào thư viện để dùng ở cảnh khác.
4. Chọn bài, chỉnh âm lượng và bật/tắt phát lặp. **Nghe thử cảnh này** giúp kiểm tra ngay. Có thể chọn **Không phát nhạc** cho cảnh cần yên lặng.
5. Bấm **Xuất website kèm nhạc** để tải ZIP, rồi gửi toàn bộ ZIP cho người nhận.

Nhạc tự chuyển theo đoạn đang xem: lời chào, hộp kỷ niệm, điều ước, lá thư, cái ôm cuối trang; các hộp quà, mèo Zoro và trình xem ảnh cũng có thiết lập riêng. Từng ảnh có thể chọn bài khác. Các cảnh chưa chọn dùng nhạc chung; từng ảnh chưa chọn dùng nhạc của phần xem ảnh. Nếu hai cảnh dùng cùng bài, bài hát tiếp tục phát khi chuyển cảnh.

Âm lượng cảnh được nhân với âm lượng chung; âm lượng từng ảnh còn được nhân với mức của phần xem ảnh. Ví dụ chung 50%, cảnh 80% thì âm lượng thực là 40%. Khi bật phát một lần, bài dừng khi hết; phát lặp tiếp tục trong cảnh đó. Nhạc chỉ bắt đầu sau khi bấm bật nhạc hoặc nghe thử, và tạm dừng khi ẩn tab.

Nhạc và thiết lập được lưu trong trình duyệt bằng IndexedDB. Khi trình duyệt không cho lưu, trang báo rõ và vẫn cho xuất ZIP trong phiên hiện tại. Xóa dữ liệu trình duyệt sẽ xóa bản lưu tại máy; gói ZIP đã xuất vẫn giữ đủ tài nguyên.

Hỗ trợ MP3, M4A, AAC, WAV, OGG, FLAC và WebM có âm thanh nếu trình duyệt đọc được định dạng đó. Mỗi bài tối đa 50 MB, tối đa 100 bài và tổng thư viện 300 MB. MP3 là lựa chọn thuận tiện để chia sẻ.

### Gửi website kèm nhạc

Gói xuất từ nút trên trang chứa các bài đã gắn vào cảnh, thiết lập nhạc và ảnh đang chọn trong album. Nhạc được chép thành tệp thật trong `assets/music/`, dùng đường dẫn tương đối, không phụ thuộc dữ liệu trình duyệt của người gửi. Quá trình chọn nhạc và xuất gói thực hiện tại máy, không tải nhạc lên máy chủ.

Người nhận giải nén toàn bộ, giữ nguyên thư mục, mở `index.html` và bấm **Bật chút nhạc**. Có thể xem và nghe ngoại tuyến. Để chỉnh rồi xuất lại ZIP, cần mở website qua HTTP như khi chạy `npm run dev`; thao tác xuất không dùng được khi mở trực tiếp bằng `file://`.

`npm run package` tạo gói website mặc định tại `Ban-Xuat/ha-m-birthday-nhac-tung-canh.zip`. Gói mặc định có giai điệu hộp nhạc; bài hát bạn chọn trong trình duyệt chỉ được đưa vào gói khi dùng nút **Xuất website kèm nhạc** trên trang.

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
- Nút **Thử ảnh kỷ niệm** trên trang xem tối đa 24 ảnh từ máy. Ảnh không tải lên máy chủ, không tự lưu và mất khi tải lại trang. Nếu bấm **Xuất website kèm nhạc** trước khi tải lại, các ảnh đang chọn cùng nhạc riêng của từng ảnh được chép vào ZIP để người nhận xem được. Muốn giữ ảnh trong mã nguồn, thêm ảnh vào `dist/assets/memories/` và sửa `content.js`.

Tất cả hình minh họa SVG là tài nguyên tự tạo cho bản nháp, không dùng ảnh người lạ làm ảnh Hà M. Ghi chú mặc định là nội dung gợi ý, cần thay bằng câu chuyện thật trước khi tặng.

## Quyền truy cập

Website công khai tại `https://ha-m-hop-qua-sinh-nhat.sonnch97.chatgpt.site/`: ai có URL hoặc mã QR trong `dist/assets/share-qr.png` đều mở được trên điện thoại có Internet, không cần cài app hay đăng nhập ChatGPT. Nút **Chia sẻ QR** ở đầu trang cho xem mã, sao chép link và tải ảnh QR; nút chỉ hiện khi truy cập đúng website đã đăng, tránh gửi nhầm bản `localhost` hoặc EXE. Trang có `noindex, nofollow` và `robots.txt` để yêu cầu công cụ tìm kiếm không lập chỉ mục; điều này không phải mật khẩu hay cơ chế bảo vệ ảnh. Bản này chưa có ảnh cá nhân.

QR trỏ tới bản website đang phát hành. Ảnh, lời nhắn hoặc nhạc sửa trong trình duyệt hay EXE vẫn nằm trên máy cho đến khi xuất gói và đăng bản mới; gửi QR không tự tải các chỉnh sửa đó lên. Khi đổi tên miền, sửa `dist/share.json`, chạy `npm run qr:generate`, `node scripts/manifest.mjs`, rồi phát hành lại website.

Không có biểu mẫu đăng nhập, phân tích hành vi, kết nối ứng dụng hay API lưu ảnh. Phông chữ tải từ Google Fonts với phông dự phòng nếu không có mạng.

## Kiểm tra

```powershell
npm run check
npm run test:music
npm run test:studio
npm run test:themes
npm run test:story
npm run test:desktop
```

`test:studio` kiểm tra chỉnh nội dung/ảnh/giao diện, trình chiếu, crossfade và đoạn nhạc, lưu/mở project trên trình duyệt sạch rồi xuất website ngoại tuyến. `test:desktop` kiểm tra lưu project, phát nhạc, xuất ZIP và khung điện thoại trong Electron. Sau build, chạy `node desktop/smoke.mjs Ban-Xuat/Windows/Mon-Qua-Sinh-Nhat-3.0.0-Windows-x64.exe` để kiểm tra chính EXE portable.

`check` kiểm tra cú pháp, quy tắc kế thừa nhạc và cấu trúc ZIP. `test:music` cần cài devDependencies (`npm ci`), Microsoft Edge và FFmpeg; thử nhập MP3/WAV thật, chuyển cảnh/ảnh, âm lượng, phát lặp, lưu sau tải lại, xuất và giải nén ZIP, phát trên trình duyệt sạch và phát ngoại tuyến. Kết quả và ảnh kiểm tra nằm trong `qa/`.

Nguồn website nằm trong `dist/`; manifest Sites trong `.openai/hosting.json`.
