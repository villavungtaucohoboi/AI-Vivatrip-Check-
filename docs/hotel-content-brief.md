# Viết nội dung giới thiệu KHÁCH SẠN / RESORT (cột products.note)

Dùng cho: viết hàng loạt lần đầu và việc tự động hằng ngày (khách sạn/resort mới thêm, note còn trống).

## Truy cập dữ liệu
- SQL qua Supabase Management API: `POST https://api.supabase.com/v1/projects/$SUPABASE_PROJECT_REF/database/query`, body `{"query": "..."}`, header `Authorization: Bearer $SUPABASE_ACCESS_TOKEN`. KHÔNG in token.
- Phạm vi: `public.products` với `type in ('hotel','resort')` và `coalesce(trim(note),'') = ''`.
- Gom nhóm: cùng 1 khách sạn ở nhiều đối tác = cùng `hotelKey` (xem `lib/hotel-group.ts`: bỏ dấu, chữ thường, bỏ các từ hotel/resort/khach san/spa/the/and/&, bỏ ký tự đặc biệt; nếu có `group_key` thì dùng `group_key`) + cùng `area`. Mỗi nhóm viết 1 lần, ghi CÙNG nội dung cho mọi dòng trong nhóm. Nếu nhóm đã có dòng có note thì chép note đó sang các dòng trống, không viết mới.

## Tra thông tin
- Tra trên mạng (WebSearch): website chính thức, Booking.com, Agoda, Traveloka, Trip.com, Tripadvisor. Chỉ dùng thông tin có trong nguồn; không bịa. Không ghi giá.

## Khung nội dung (ngắn — khách đọc trên Zalo)
Chỉ 2 mục, mỗi mục TỐI ĐA 3 dòng, mỗi dòng ≤ 60 ký tự, bắt đầu bằng "• ":

```
⭐ Điểm nổi bật
• …
• …
• …

🎉 Tiện ích
• …
• …
• …
```

- Điểm nổi bật: cái làm khách sạn khác biệt (vị trí sát biển/trung tâm, view, khoáng nóng, bãi biển riêng, kiến trúc, thương hiệu…).
- Tiện ích: hồ bơi, spa, gym, nhà hàng/bar, kids club, xe đưa đón, bãi biển riêng…
- KHÔNG viết: tên khách sạn, số sao, địa chỉ (web tự thêm dòng đầu), giá, "giá bao gồm" (web tự lấy từ bảng giá), số điện thoại, link.

## Ghi DB
- Mỗi lô ≤ 30 nhóm, 1 transaction; sao lưu (id, note cũ) trước khi ghi.
- Không đụng giá, sao, ảnh, tên, mã.
- Không tìm được thông tin đáng tin → để trống, ghi vào danh sách báo cáo.

## Báo cáo
Số nhóm đã viết, số dòng đã ghi, danh sách nhóm không tìm được thông tin.
