# Gửi Hà M — Một chiếc hộp sinh nhật

Website tĩnh, không cần tài khoản hay đăng nhập để xem. Thiết kế màu hồng với mèo minh họa, album Polaroid, bất ngờ của Mèo M, bánh sinh nhật có thể tắt/thắp nến và giai điệu hộp nhạc tự tổng hợp.

## Kéo project từ Git sang máy khác

Bản nguồn đã chứa album thật, nội dung đang dùng và nhạc: `dist/content.js`, `dist/assets/memories/`, `dist/music-config.js`, `dist/assets/music/`. Ảnh sticker, bó hoa, mèo, tranh đỉnh núi và phông chữ cũng nằm trong `dist/assets/`. Không cần thư mục ảnh gốc trên Desktop hay các thư mục `qa/`, `Ban-Xuat/` để chạy lại.

Sau khi clone, cài Node.js 20 trở lên rồi chạy `npm ci` và `npm run dev`. Mở `http://127.0.0.1:4178/?edit` để chỉnh sửa. `npm run package` tạo website ZIP và project `.ham` kèm đầy đủ ảnh/nhạc trong `Ban-Xuat/Mon-Qua-Sinh-Nhat.zip` và `Ban-Xuat/Mon-Qua-Sinh-Nhat.ham`.

Chỉnh trong trình duyệt chưa tự ghi vào mã nguồn Git. Để lưu những chỉnh sửa đó vào repo, xuất ZIP hoặc lưu project `.ham`, rồi chạy:

```powershell
npm run import:gift -- "C:\duong-dan\Mon-Qua-Sinh-Nhat.ham"
# Hoặc dùng ZIP xuất từ giao diện thay cho .ham.
git add .
git commit -m "Update birthday gift content"
git push
```

Lệnh nhập chỉ cập nhật nội dung, ảnh và nhạc; giữ mã giao diện trong repo. Các đường dẫn tài nguyên là đường dẫn tương đối, nên dữ liệu đi cùng repo khi clone/pull. `qa/`, `Ban-Xuat/`, `node_modules/` và file `.env` vẫn được Git bỏ qua.

## Bản 3.4.6

Website và ứng dụng Windows mở trực tiếp vào cảnh **Lời chào**.

## Màn mở quà, đếm ngược, Hành trình và lời nhắn ghi âm

Các phần này được cấu hình trong `dist/gift-extras-config.js`. Khi xuất website ZIP, tệp này được chép nguyên vẹn.

- **Màn mở quà:** người xem thấy hộp quà và nút **Chạm để mở** trước khi vào cảnh Lời chào. Lần chạm này bật nhạc luôn, vì trình duyệt chỉ cho phát nhạc sau khi người xem chạm vào trang. Đặt `opening.lockUntilBirthday: true` nếu muốn chỉ mở được quà từ 0h ngày sinh nhật. Thêm `?nointro` vào địa chỉ để bỏ qua màn này khi chỉnh sửa.
- **Đếm ngược:** đếm đến 0h ngày sinh nhật (`birthday` trong `content.js`, hiện là 2026-12-04), theo giờ trên máy người xem. Đếm ngược hiện ở màn mở quà và ở cảnh Lời chào. Trong ngày sinh nhật sẽ hiện "Hôm nay là sinh nhật cậu!".
- **Cảnh 7 · Hành trình** xếp các sticker thành biển dọc con đường kỷ niệm. Dùng thanh năm để nhảy đến mốc hoặc chạm vào biển để mở ảnh gốc và lời nhắn.
- **Lời nhắn ghi âm:** đặt file vào `dist/assets/voice/loi-nhan.mp3`, hoặc đổi `voice.src` nếu dùng tên hay định dạng khác (ví dụ `.m4a`). Ô nghe nằm dưới chữ ký lá thư. Khi phát, nhạc nền tạm tắt và nghe xong thì bật lại. Nếu chưa có file, người nhận không thấy ô này; khi chạy trên máy của bạn sẽ thấy dòng nhắc thêm file. Sau khi thêm file, chạy `npm run dev` hoặc `node scripts/manifest.mjs` để file được đưa vào bản xuất ZIP.
- **Cảnh 8 · Những nơi cậu đã đi** mở đầu bằng một lời nhắn ngắn, rồi bày chín tranh theo trình tự hoàng hôn, trời sao và bình minh. Có thể cuộn xem cả bộ hoặc chạm vào từng tranh để xem lớn. Mở thẳng bằng `?nointro#summit`.

## Bản người nhận, bầu trời một ngày và các khoảnh khắc

Bố cục được tối ưu cho iPhone 12 Pro (khoảng 390 × 664 px khi Safari hiện thanh địa chỉ) và vẫn dùng tốt trên máy tính.

- **Bản người nhận:** link đã đăng và website ZIP ẩn các công cụ làm quà ("Tạo món quà", "Giao diện", "Nhạc từng cảnh", "Chọn nhạc cho ảnh này", số ảnh mẫu). Khi chạy trên máy (`npm run dev`) hoặc bản EXE thì công cụ vẫn hiện. Thêm `?view` vào địa chỉ để xem đúng bản người nhận ngay trên máy, ví dụ `http://localhost:4178/?view`. Thêm `?edit` để hiện công cụ trên link đã đăng.
- **Khung gọn:** trên điện thoại, thanh trên chỉ còn tên và nút nhạc; thanh dưới gồm nút quay lại, tên cảnh, các chấm tiến độ và nút Tiếp.
- **Bầu trời một ngày:** nền đổi dần qua sáng (Lời chào), chiều (Hộp kỷ niệm), hoàng hôn (Bó hoa), ánh nến (Điều ước), đêm sao (Lá thư, Cái ôm) và bình minh (Hành trình). Ban ngày có cánh hoa bay, ban đêm có sao, cùng vân giấy mờ và vài nét vẽ tay ở góc.
- **Tắt đèn thổi nến:** vào cảnh Điều ước khi nến còn cháy thì phòng tối dần, chỉ còn ánh nến. Thổi nến xong đèn bật lại và có pháo giấy.
- **Cái ôm:** bấm "Nhận một cái ôm" thì mèo nhoài lên, hai bàn chân lớn vươn vào từ hai mép màn hình và màn hình ấm lên. Android rung nhẹ. Safari trên iPhone không có API rung, nên quà dùng công tắc ẩn của iOS 18 trở lên để tạo rung; bản iOS cũ hơn chỉ không rung.
- **Xem ảnh toàn màn hình:** nền là chính bức ảnh làm mờ. Chạm vào ảnh để ẩn hoặc hiện chú thích, vuốt ngang để chuyển ảnh, vuốt xuống để đóng.

## Cảnh Bó hoa

Cảnh số 3 hiển thị bó hoa và lời chúc sinh nhật trên nền hồng hoàng hôn. Ảnh WebP và ảnh PNG dự phòng nằm trong `dist/assets/bouquet/` và được đóng gói để xem ngoại tuyến. Có thể chỉnh nhạc và thời lượng trình chiếu riêng của cảnh.

## Bản 3.2 — 5 bí mật và kho báu cuối

Năm cảnh có một bí mật riêng: **nhặt chai thư** ở lời chào, **lật bưu thiếp** trong album, **thổi nến** để thấy ngôi sao, **mở dấu niêm phong** ở cuối lá thư và **nhận một cái ôm**. Tìm đủ 5 mảnh sẽ mở món quà cuối cùng với tên người nhận và những lời chúc lấy từ nội dung bạn đã viết; có thể rút thêm lời chúc hoặc mở lại kho báu. Thanh điều hướng cho biết đã tìm được bao nhiêu bí mật. Tất cả đều dùng được bằng chạm hoặc bàn phím và hoạt động ngoại tuyến trong website ZIP.

Mở project khác sẽ bắt đầu lại cuộc tìm kiếm.

EXE bản 3.2: `Ban-Xuat/Windows/Mon-Qua-Sinh-Nhat-3.2.1-Windows-x64.exe`.

## Bản 3.0 — hành trình qua từng cảnh

Bản 3.0 mở món quà như một câu chuyện gồm 5 cảnh; bản hiện tại thêm cảnh Bó hoa như mô tả ở đầu tài liệu. Chỉ cảnh hiện tại được hiển thị. Dùng **Tiếp**, **Quay lại**, các số cảnh hoặc phím mũi tên trái/phải; trên điện thoại có thể vuốt ngang ở vùng trống. Cảnh cuối có nút xem lại từ đầu.

Thanh điều hướng luôn hiện. Ảnh nhiều và thư dài được cuộn trong cảnh hiện tại, không cuộn lẫn sang cảnh tiếp theo. Phím mũi tên trong trình xem ảnh vẫn dùng để chuyển ảnh; khi mở hộp thoại, điều hướng cảnh được khóa.

**Tự chuyển** bắt đầu từ cảnh đang mở, dùng thời lượng riêng trong **Tạo món quà → Trình chiếu**. Có tạm dừng, tiếp tục và dừng. Mở hộp thoại hoặc ẩn cửa sổ sẽ tạm dừng tự chuyển. Chuyển cảnh thủ công sẽ dừng hành trình tự động.

Mỗi cảnh có một hiệu ứng riêng, từ cánh hoa ở Bó hoa đến dải sáng ở Đỉnh núi. Trong **Giao diện**, có thể chuyển sang kiểu trượt hoặc tắt hiệu ứng. Khi thiết bị bật giảm chuyển động, cảnh hiện dần bằng một hiệu ứng mờ ngắn.

Nhạc đổi theo cảnh hiện tại; cảnh 2 giữ một bài xuyên suốt khi xem ảnh, hộp quà có nhạc riêng. Xem trước điện thoại mở đúng cảnh đang chỉnh. Mở project bắt đầu lại ở cảnh lời chào; website ZIP cũng chạy theo cảnh khi mở ngoại tuyến.


## Giao diện mèo

Website dùng giao diện mèo màu hồng. Bấm **Giao diện** ở thanh trên, hoặc vào **Tạo món quà → Giao diện**, để đổi phông chữ, ảnh bìa và kiểu chuyển ảnh. Project `.ham` dùng giao diện cũ sẽ tự chuyển sang giao diện mèo khi mở.

## Tạo món quà bằng giao diện

Mở `Ban-Xuat/Windows/Mon-Qua-Sinh-Nhat-3.5.1-Windows-x64.exe` trên Windows 10/11 64-bit. Đây là bản portable, không cần cài Node.js, chạy lệnh hay có mạng. Nhấn **Tạo món quà** ở thanh trên.

1. **Lời nhắn:** đổi tên người nhận, ngày sinh nhật, lời chúc đầu trang, lời mở đầu, tiêu đề thư, các đoạn thư, chữ ký, lời chúc thổi nến và lời nhắn khi nhận cái ôm. Trang cập nhật ngay khi nhập.
2. **Album:** thêm tối đa 100 ảnh; kéo thả hoặc dùng ↑ ↓ để đổi thứ tự. **Chỉnh** cho phép chọn tỉ lệ cắt, kéo vị trí, thu phóng, xoay 90°, đổi tên, nhóm và chú thích. Ảnh thêm được giảm về tối đa 1920 px; có nút giảm dung lượng toàn album về tối đa 1600 px. Ảnh gốc trên máy không bị sửa; GIF khi xử lý trở thành ảnh tĩnh.
3. **Giao diện:** bảy lựa chọn phông chữ có mẫu xem trước, ảnh bìa riêng, ba kiểu chuyển ảnh. **Xem trước trên điện thoại** mở khung 390 px với nội dung và album đang chỉnh.
4. **Trình chiếu:** tự chuyển từng ảnh với thời lượng 2–60 giây hoặc tự đi qua năm đoạn website với thời lượng riêng 2–120 giây. Có tạm dừng, tiếp tục, tiếp và kết thúc; tự tạm dừng khi ẩn cửa sổ. Người nhận cũng có nút **Trình chiếu** ở album.
5. **Lưu & gửi:** lưu toàn bộ món quà thành project `.ham`, mở lại để chỉnh tiếp hoặc chuyển máy. Project chứa nội dung, ảnh, ảnh bìa, thiết lập và **toàn bộ** thư viện nhạc, kể cả bài chưa dùng. Xuất ZIP chỉ kèm các bài được gắn vào cảnh.

**Lưu project trước khi đóng để giữ mọi chỉnh sửa.** Không có tự động lưu toàn bộ project. Nhạc có bản lưu riêng trong trình duyệt; ảnh và lời nhắn đang chỉnh được giữ đầy đủ trong tệp `.ham`. Bản EXE hỏi lưu khi đóng nếu có thay đổi; bản web nhắc trước khi tải lại hoặc rời trang.

Phím tắt: `Ctrl+S` lưu project, `Ctrl+O` mở project; trong EXE có `Ctrl+E` mở trình chỉnh, `Ctrl+Shift+S` đến phần xuất website. Cửa sổ lưu của EXE cho phép chọn thư mục và tên tệp.

### Hộp nhạc Happy Birthday và nhạc trên iPhone

Thư viện nhạc có sẵn bài **Hộp nhạc Happy Birthday** (giai điệu đã thuộc phạm vi công cộng, tự tổng hợp, không lời). Bài này mặc định gắn vào cảnh Điều ước và nằm ở `dist/assets/music/hop-nhac-happy-birthday.mp3`. Đổi sang bài khác trong **Nhạc từng cảnh** như mọi cảnh khác. Nếu trước đó bạn đã chỉnh nhạc trên máy này, bài vẫn được thêm vào thư viện, và chỉ tự gắn vào Điều ước khi cảnh đó chưa từng được chỉnh.

Safari trên iPhone không cho trang web đổi âm lượng thẻ nhạc. Trên các bản iOS mới, nhạc đi qua bộ trộn âm của trình duyệt nên âm lượng từng cảnh và chuyển nhạc mượt hoạt động như trên máy tính, và nhạc vẫn phát khi iPhone gạt chế độ im lặng. Trên iOS cũ hơn, bài đổi ngay khi chuyển cảnh để hai bài không kêu chồng lên nhau. Thêm `?webaudio` vào địa chỉ để thử cách phát này trên máy tính.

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

Nhạc tự chuyển theo đoạn đang xem. Hộp quà, bất ngờ của Mèo M và trình xem ảnh cũng có thiết lập riêng. Từng ảnh có thể chọn bài khác. Các cảnh chưa chọn dùng nhạc chung; từng ảnh chưa chọn dùng nhạc của phần xem ảnh. Nếu hai cảnh dùng cùng bài, bài hát tiếp tục phát khi chuyển cảnh.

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

Website công khai tại `https://ha-m-hop-qua-sinh-nhat.sonnch97.chatgpt.site/`: ai có URL hoặc mã QR trong `dist/assets/share-qr.png` đều mở được trên điện thoại có Internet, không cần cài app hay đăng nhập ChatGPT. Nút **Chia sẻ QR** ở đầu trang cho xem mã, sao chép link và tải ảnh QR; nút chỉ hiện khi truy cập đúng website đã đăng, tránh gửi nhầm bản `localhost` hoặc EXE. Trang có `noindex, nofollow` và `robots.txt` để yêu cầu công cụ tìm kiếm không lập chỉ mục; điều này không phải mật khẩu hay cơ chế bảo vệ ảnh. Bản nguồn hiện chứa album cá nhân. Đẩy lên Git không tự cập nhật website đã đăng.

QR trỏ tới bản website đang phát hành. Ảnh, lời nhắn hoặc nhạc sửa trong trình duyệt hay EXE vẫn nằm trên máy cho đến khi xuất gói và đăng bản mới; gửi QR không tự tải các chỉnh sửa đó lên. Khi đổi tên miền, sửa `dist/share.json`, chạy `npm run qr:generate`, `node scripts/manifest.mjs`, rồi phát hành lại website.

Không có biểu mẫu đăng nhập, phân tích hành vi, kết nối ứng dụng hay API lưu ảnh. Các phông web có sẵn trong `dist/assets/fonts/` để dùng ngoại tuyến. Giấy phép đi kèm từng phông.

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

## Nhạc demo và xóa ảnh

Nhạc demo có tệp MP3 riêng ở `dist/assets/music/demo/`: `canh/` cho 8 cảnh, `bat-ngo/` cho hộp quà và Mèo M. `00-nhac-chung.mp3` là nhạc nền chung. Cảnh 2 dùng `canh/02-hop-ky-niem.mp3` xuyên suốt khi mở, chuyển và đóng ảnh, không phát lại hay đổi bài theo từng ảnh. Xem `DANH-SACH-NHAC.txt` để tra tên tệp theo cảnh. Các tệp cùng dùng giai điệu hộp nhạc Happy Birthday để nghe thử; mặc định phát lặp, âm lượng chung 35%.

Chép MP3 mới đè lên đúng tên tệp, giữ nguyên đường dẫn rồi tải lại trang. Nếu đã chọn bài khác trong trình chỉnh sửa, chọn lại bài Demo của vị trí đó để dùng tệp đã thay. ZIP xuất từ giao diện giữ các tên tệp nhạc này và kèm danh sách hướng dẫn trong `assets/music/DANH-SACH-NHAC.txt`.

Ở chế độ chỉnh sửa (`?edit`), mở ảnh trong cảnh 2 rồi bấm **Xóa ảnh → Xóa khỏi album**, hoặc vào **Tạo món quà → Album → Xóa**. Ảnh gốc trên máy được giữ nguyên. Bấm **Lưu project .ham** để chỉnh tiếp hoặc **Xuất website kèm nhạc** để giữ album đã bớt ảnh; thao tác xóa trong phiên hiện tại chưa tự sửa tệp website trên ổ đĩa. Người nhận không thấy các nút chỉnh sửa.
