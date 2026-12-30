---
name: lich-trinh-du-thuyen
description: Làm, sửa trang LỊCH TRÌNH DU THUYỀN gửi khách trên baogia.vivatrip.vn (ví dụ /tau-cao-cap). Dùng khi người dùng gửi file / link chương trình tàu, đòi thêm phương án, đổi giá, ngày khởi hành, ảnh, hoặc muốn trang du thuyền mới.
---

# Lịch trình du thuyền gửi khách

Trang mẫu đã được duyệt: `https://baogia.vivatrip.vn/tau-cao-cap`. Làm cái mới thì giữ đúng chất lượng và phong cách này.

## Cách làm việc với chủ dự án
- Luôn trả lời **tiếng Việt có dấu**, ngắn, dễ hiểu, không thuật ngữ. Người dùng không đụng vào GitHub / Supabase: tự sửa, tự kiểm tra, tự đẩy `main` (Vercel tự lên web).
- Việc chưa xong thì hiện "⏳ Đang làm: …", xong thì "✅ Xong" kèm link bấm được.
- **Luôn giao bằng link web** (chủ dự án yêu cầu), kể cả khi họ gửi file Word / PDF và nói "làm lại file". Chưa có giá thì để "Liên hệ" cho họ tự điền ở `/admin/gia-tau`; chưa có ngày thì ghi `dates: "Khởi hành theo lịch tàu"`.
- Mỗi lần làm xong gửi ảnh chụp máy tính + điện thoại.
- Báo thẳng: ngày nào chắc chắn, ngày nào dự kiến, file nguồn sai ở đâu, còn thiếu gì.

## File cần biết
| File | Việc |
|---|---|
| `lib/luxury-cruises.ts` | Toàn bộ nội dung: ảnh `IMG`, tour `OPTIONS`, ngày đi mẫu `DEPARTURES`, `MONTHS`, chính sách `POLICY`. Sửa giá / ngày / chữ ở đây. |
| `/admin/gia-tau` trên check.vivatrip.vn | Admin tự **xếp tour, ngày đi, giá cho từng tháng**. Lưu ở R2 `cau-hinh/tour-tau.json` và **thay hẳn** lịch mẫu trong code của tháng đã lưu: khi người dùng nhờ đổi ngày / giá, tháng nào Admin đã lưu thì phải sửa ở đây. Giá: `prices` là giá chung mọi tháng, tháng nào tắt đồng bộ thì có `own` riêng. Tên chuyến (`names`) và ảnh bìa Admin đổi cũng nằm ở đây (`covers`, ảnh tải lên ở `anh.vivatrip.vn/tau-bia/`), dùng chung mọi tháng. Lõi: `lib/cruise-plan-core.ts`. |
| `components/admin/cruise-sheet.tsx` | Bảng tổng kiểu Excel trong Admin (tour × tháng), mở mặc định |
| `app/lt/tau-cao-cap/page.tsx` | Trang chính (ảnh bìa, chọn tháng, thẻ tour) |
| `app/lt/tau-cao-cap/[pa]/page.tsx` | Trang chi tiết 1 phương án |
| `app/lt/tau-cao-cap/[pa]/in` + `pdf` | File PDF khách tải / chia sẻ (khổ dọc 540×960, dưới ~1 MB). `in/page.tsx` là bản in, `pdf/route.ts` nén ảnh rồi in. Thêm mục mới vào trang chi tiết thì thêm cả ở bản in. Thử tại máy: `CHROMIUM_PATH=/opt/pw-browsers/chromium CHROMIUM_ARGS=--no-proxy-server`. |
| `app/lt/tau-cao-cap/[pa]/tom-tat` + `anh` | Ảnh gửi Zalo: 1 ảnh tóm tắt (`tom-tat`), hoặc trọn bộ tối đa 10 ảnh cắt từ bản in `in` (`anh?bo=1`). Bảng gửi ảnh: `components/luxury/image-sheet.tsx`. |
| `components/luxury/parts.tsx` | Mảnh dùng chung, thanh Gọi / Zalo, chân trang, ghi nguồn ảnh |
| `public/tau/` | Ảnh `<tên>.webp` + bản nhỏ `<tên>_t.webp` |
| `lib/route-guard.ts` | Link ngắn `/tau-cao-cap`, chuyển từ check sang baogia, `isCustomerPath` (ẩn thanh công cụ nội bộ) |

Trang chính: khách **chọn tháng** (1–10/2027, `MONTHS`) → thẻ tour của tháng → bấm vào ra lịch trình `?thang=3`. Link thẳng 1 tháng: `/tau-cao-cap#thang-3`.

Thêm tour: thêm 1 mục vào `OPTIONS` (bắt buộc có `sights`; `flight` nếu không phải "đã gồm vé khứ hồi") → tour tự có trong kho để Admin thêm vào tháng. `DEPARTURES` chỉ là lịch mẫu cho tháng Admin chưa lưu; tour không có ngày nào trong đó sẽ hiện ở mọi tháng chưa lưu. Trùng lịch trình với tour có sẵn thì KHÔNG tạo mới, chỉ thêm ngày.

Thêm **trang du thuyền mới** (link riêng): tách dữ liệu ra file riêng, dùng lại `components/luxury`, đặt dưới `app/lt/<tên>`. PHẢI khai báo link ngắn ở đủ chỗ trong `lib/route-guard.ts` (rewrite trên baogia, redirect từ check, `isCustomerPath`) và thêm test. Quên `isCustomerPath` thì khách thấy menu nội bộ — đã từng bị lỗi này. `lib/site-lock.ts` không áp khoá cho tên miền baogia, nhưng ảnh đặt ở thư mục mới trong `public/` phải được mở trong cả hai file.

## Nội dung bắt buộc
- **Khởi hành từ đâu** (thành phố + sân bay / điểm đón) hiện ngay trên thẻ, trang chi tiết và lịch.
- Ngày đi, số ngày đêm, tàu, hãng bay và giờ bay, bữa ăn từng ngày, giá từng hạng cabin, phụ thu phòng đơn, đã gồm / chưa gồm, visa, cọc, huỷ, giấy tờ.
- Trang là của VivaTrip: không ghi tên đối tác, không hiện giá nhập, com hay ghi chú nội bộ. Không bịa thông tin; thiếu thì hỏi hoặc ghi "liên hệ".
- Ngày khởi hành: `chot` = có chương trình và giá; `tau` = chỉ mới có lịch tàu, hiện "giá báo khi xác nhận". Lấy theo lịch hãng tàu, không tự đặt ngày. Tháng không có chuyến thì nói thật.
- Đối chiếu file nguồn: ngày trong tuần, ngày về, số đêm, giờ bay, visa đúng nước. Kiểm tra hạn thanh toán của chuyến sắp đi.

## Thiết kế
- Tông: xanh biển đêm `sea` (#0B2A45), nền xen `sea-light`, điểm nhấn san hô `teal` #EF4F58 → cam `coral` theo logo. Thẻ tour phải thấy ngay con tàu: tên tàu to trên ảnh, bìa phong cảnh thì lồng thêm ảnh tàu (`SHIPS`, `SCENIC` trong `tour-card.tsx`). Logo trắng đặt thẳng lên ảnh, không đóng khung.
- Chữ: `lx-serif` cho tiêu đề, `lx-script` cho chữ bay bướm. Hiệu ứng `qs-rv`, `qs-kenburns` (cần bọc `Shell`).
- Đẹp cả điện thoại lẫn máy tính. Chữ trên ảnh bìa không đè lên thân tàu.

## Ảnh
- Ảnh phải **đúng con tàu** đang bán. Ảnh tàu khác (dù cùng hãng) không dùng. Phòng hạng cao hơn cabin trong giá thì ghi chú rõ.
- Không dùng ảnh có chữ ký / watermark, ảnh rõ mặt trẻ em. Nhìn từng ảnh trước khi đưa lên.
- Nguồn ưu tiên: đối tác / hãng tàu cho phép dùng, Wikimedia Commons (ghi tác giả + giấy phép ở `CREDITS`). Ảnh lấy từ web đối tác thì báo người dùng cần xin xác nhận bản quyền; tên file có dãy số dài thường là ảnh kho trả phí.
- Chuyển ảnh: `python3 scripts/tau-anh.py <ảnh gốc> <tên>`.

## Trước khi đẩy lên
1. `npm test`, `npx tsc --noEmit`, `npx next build`.
2. Chụp Playwright cỡ 1366 và 363–390px (`reducedMotion: "reduce"`), xem tận mắt: không ảnh hỏng, không tràn ngang.
3. Mở thử bằng tên miền baogia: chạy trình duyệt với `--host-resolver-rules=MAP baogia.vivatrip.vn 127.0.0.1`, vào **link ngắn**, bấm qua các phương án, không được thấy menu nội bộ.
4. `git pull --rebase origin main` trước khi đẩy vì có phiên khác cùng làm. Đẩy xong chờ trạng thái commit `success` rồi mới báo xong.

## An toàn
Repo **công khai**: không commit khoá, giá nhập, com, tên / link đối tác, file nguồn của đối tác. Chỉ sửa phần du thuyền; việc khác báo người dùng chuyển sang phiên chính.

## Tour chưa có ngày, ẩn / hiện
- Tour mới chưa có ngày: ghi `season` (các tháng hiện sẵn), giá để trống bằng `ASK_CABINS`. Tour mới tự hiện cả ở tháng Admin đã lưu (`known` trong `normalize`).
- Admin ẩn / hiện từng tour theo tháng: `off: true` trong lịch đã lưu. Tour bay được từ nhiều nơi: dùng `depart`, không dùng `city` (`city` = chỉ bán vé tàu).
- Ảnh từ file nguồn hay ghi sai tên: phóng to đọc tên trên thân tàu, đối chiếu biển hiệu địa danh trước khi dùng.
- Admin tăng / giảm giá cả tháng: `percents` ({tháng: %}), chỉ nhân lên lúc hiện cho khách (`scalePrice`), giá nhập giữ nguyên. Ghi chú giá cho khách: `PriceNote`.
- Người dùng gửi bộ ảnh thì chỉ dùng bộ đó. Ảnh ghép 3 trong 1: mỗi ô chỉ nét khi nhỏ, khai bằng `sm()` (không dùng `im()`), không phóng làm ảnh lớn. Trước khi giao phải soi độ nét từng ảnh ở đúng cỡ hiển thị.
