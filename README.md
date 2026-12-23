# VivaTrip Check Căn

Công cụ nội bộ giúp đội sale VivaTrip tìm nhanh villa / khách sạn / resort phù hợp
với nhu cầu khách hàng trong kho sản phẩm. Không phải CRM, không có booking, không
check tình trạng phòng trống — chỉ tập trung vào **tìm & tra cứu thật nhanh**.

## Công nghệ

Next.js 15 (App Router) · TypeScript · Tailwind CSS · shadcn/ui-style components ·
Supabase (Postgres + Auth + Storage) · Deploy trên Vercel.

## Tính năng chính

- Đăng nhập, 2 role: **Admin** (toàn quyền) và **Sale** (chỉ xem/tìm kiếm).
- Tìm sản phẩm bằng câu tự nhiên (VD: "Villa Phan Thiết 15 người khoảng 10 triệu")
  hoặc bằng Bộ lọc thủ công (khu vực, loại, số khách, phòng ngủ, giá, tiện ích).
- Xếp hạng kết quả theo đúng khu vực → đúng loại → đủ sức chứa → giá gần ngân sách
  nhất → số phòng ngủ phù hợp → tiện ích.
- Trang chi tiết sản phẩm, kèm bảng giá riêng cho khách sạn.
- Quản lý sản phẩm (thêm/sửa/xóa), quản lý bảng giá khách sạn, upload ảnh.
- Import Excel: preview, kiểm tra lỗi, import hàng loạt (tạo mới hoặc cập nhật
  theo `product_code`).
- Mobile-first, responsive toàn bộ.

## 1. Cài đặt project

```bash
npm install
cp .env.example .env.local
```

Điền `NEXT_PUBLIC_SUPABASE_URL` và `NEXT_PUBLIC_SUPABASE_ANON_KEY` vào `.env.local`
(lấy ở bước 2 bên dưới).

## 2. Setup Supabase

1. Tạo project mới tại [supabase.com](https://supabase.com).
2. Vào **SQL Editor**, chạy lần lượt các file sau (theo đúng thứ tự):
   - [`supabase/migrations/0001_init.sql`](./supabase/migrations/0001_init.sql) — tạo bảng
     `products`, `product_images`, `hotel_rates`, và storage bucket `product-images` (public)
     để lưu ảnh sản phẩm.
   - [`supabase/migrations/0002_pricing.sql`](./supabase/migrations/0002_pricing.sql) — thêm cột
     giá theo khung ngày cho villa/resort (`price_weekday`, `price_friday_sunday`,
     `price_saturday_holiday`, `discount_percent`) và bảng `holidays` (quản lý ngày lễ qua
     trang `/admin/holidays`).
   - [`supabase/migrations/0003_open_access.sql`](./supabase/migrations/0003_open_access.sql) —
     mở quyền đọc/ghi cho toàn bộ bảng (app không dùng tài khoản Supabase Auth nữa — xem mục
     "Đăng nhập Admin" bên dưới).
3. (Tùy chọn nhưng nên làm) Chạy tiếp:
   - [`supabase/seed.sql`](./supabase/seed.sql) — 15 sản phẩm mẫu ở 5 khu vực để test giao diện
     và tìm kiếm ngay.
   - [`supabase/seed_pricing.sql`](./supabase/seed_pricing.sql) — điền giá theo khung ngày cho
     10 villa/resort mẫu ở trên + 2 ngày lễ mẫu.
4. Vào **Project Settings > Data API**, copy `Project URL`. Vào **Project Settings > API Keys**,
   copy `Publishable key` (dùng thay cho `anon key` cũ). Dán cả 2 vào `.env.local`.

### Environment variables

| Biến | Mô tả |
|---|---|
| `NEXT_PUBLIC_SUPABASE_URL` | Project URL (Settings > Data API) |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Publishable key (Settings > API Keys) |
| `ADMIN_PASSWORD` | Mật khẩu chung để vào khu vực Admin — tự đặt, không cần tài khoản |

## 3. Đăng nhập Admin

App **không dùng hệ thống tài khoản/email** — không cần tạo user trên Supabase. Khu vực
tìm kiếm (`/search`, `/products/[id]`) mở tự do cho mọi người. Khu vực Admin (`/admin/*`,
để thêm/sửa/xóa sản phẩm) được bảo vệ bằng **một mật khẩu chung** đặt trong biến môi trường
`ADMIN_PASSWORD` — vào `/admin/products` (hoặc bấm "Quản lý sản phẩm") sẽ tự chuyển tới trang
nhập mật khẩu. Ai biết mật khẩu này đều vào sửa được, nên chỉ chia sẻ nội bộ, đừng đăng công khai.

Đây là mật khẩu cấp cho cả nhóm dùng chung (không phân biệt từng người) — nếu sau này cần
nhiều tài khoản riêng biệt có nhật ký ai sửa gì, sẽ cần nâng cấp lên hệ thống tài khoản đầy đủ.

## 4. Chạy local

```bash
npm run dev
```

Mở [http://localhost:3000](http://localhost:3000) — trang tìm kiếm dùng ngay, không cần đăng
nhập. Vào `/admin/products` và nhập đúng giá trị `ADMIN_PASSWORD` trong `.env.local` để vào
khu vực quản lý.

## 5. Deploy Vercel

1. Push code lên GitHub.
2. Vào [vercel.com](https://vercel.com) > **New Project** > import repo.
3. Ở phần Environment Variables, thêm cả 3 biến: `NEXT_PUBLIC_SUPABASE_URL`,
   `NEXT_PUBLIC_SUPABASE_ANON_KEY`, và `ADMIN_PASSWORD` (giống `.env.local`).
4. Deploy. Vercel tự nhận diện Next.js, không cần cấu hình thêm.

## Cấu trúc thư mục

```
app/
  login/                 Trang đăng nhập
  search/                Trang tìm sản phẩm (màn hình chính)
  products/[id]/         Trang chi tiết sản phẩm
  admin/products/        Quản lý sản phẩm (list, thêm, sửa, import Excel)
  api/search/            API tìm kiếm + xếp hạng
  api/import/            API import Excel (upsert theo product_code)
components/
  ui/                    Các component UI dùng chung (button, input, sheet...)
  admin/                 Component riêng cho khu vực Admin
lib/
  supabase/              Supabase client (browser/server/middleware)
  query-parser.ts        Bộ phân tích câu tìm kiếm tự nhiên (regex/keyword)
  ranking.ts             Logic xếp hạng kết quả tìm kiếm
  import-parser.ts       Đọc & validate file Excel import
supabase/
  migrations/0001_init.sql   Schema + RLS + storage bucket
  seed.sql                    15 sản phẩm mẫu
```

## Bảng giá theo thứ / ngày lễ (villa & resort)

Villa/resort dùng 3 mức giá thay vì 1 giá duy nhất: `price_weekday` (Thứ 2 - Thứ 5),
`price_friday_sunday` (Thứ 6 & Chủ nhật), `price_saturday_holiday` (Thứ 7 & Ngày lễ),
cộng thêm `discount_percent` (chiết khấu nội bộ, không ghi đè giá gốc). Hotel không đổi
— vẫn dùng `price` (giá phòng thấp nhất) + bảng `hotel_rates` như trước.

Toàn bộ logic chọn giá + tính chiết khấu nằm trong `lib/pricing.ts`
(`getApplicablePrice`, `calculateDiscountedPrice`, `resolveProductPricing`) — mọi màn
hình (search, ranking, card, trang chi tiết) đều gọi lại đúng các hàm này, không tự
tính giá riêng lẻ ở đâu khác.

Khi sale gõ câu có ngày cụ thể ("ngày 15/08/2026", "thứ 7 tuần này", "ngày mai"),
`lib/query-parser.ts` chỉ trích xuất ngày đó (không tự quyết định giá) — backend
(`app/api/search/route.ts`) mới là nơi xác định thứ, kiểm tra bảng `holidays`, lấy
đúng khung giá, tính chiết khấu, rồi mới xếp hạng theo ngân sách. Nếu sale không nhập
ngày, hệ thống không giả định weekday — card sẽ hiện đủ cả 3 mức giá.

Admin quản lý ngày lễ tại `/admin/products` > nút **Ngày lễ** (hoặc trực tiếp
`/admin/holidays`). Ngày nào có trong bảng `holidays` sẽ luôn dùng giá Thứ 7 & Ngày lễ,
kể cả khi rơi vào Thứ 2 - Thứ 6.

## Ghi chú về tìm kiếm tự nhiên

`lib/query-parser.ts` dùng bộ phân tích **regex/keyword thuần**, không phụ
thuộc AI API nào — nên app chạy đầy đủ tính năng tìm kiếm ngay cả khi chưa
cấu hình bất kỳ AI service nào. Nếu sau này muốn nâng cấp để hiểu được câu
phức tạp hơn bằng AI (ví dụ Claude API), nên viết một hàm riêng (ví dụ
`lib/ai-parse.ts`) trả về cùng kiểu `SearchFilters`, gọi thử trước, và luôn
fallback về `parseQuery()` nếu AI lỗi hoặc chưa cấu hình — để không bao giờ
làm hỏng tính năng tìm kiếm cốt lõi. AI (nếu dùng) chỉ nên làm nhiệm vụ parse
câu chữ thành filter, **không** được tự tạo tên sản phẩm/giá — mọi kết quả
hiển thị luôn lấy trực tiếp từ database.

## Module "Quỹ ngày lễ" (`/holiday-funds`)

Bảng chia sẻ quỹ villa/khách sạn dịp cao điểm cho cả team — tách biệt hoàn toàn với
module Check Căn, không đụng gì tới bảng `products`. Cần chạy thêm migration
[`supabase/migrations/0007_holiday_funds.sql`](./supabase/migrations/0007_holiday_funds.sql)
(tạo 4 bảng `holiday_fund_sheets/posts/items/images` + storage bucket riêng
`holiday-fund-images`).

**Cách hoạt động:** Admin tạo "Sheet" theo khu vực (VD: Hạ Long, Phan Thiết) —
Sale vào đúng Sheet, dán nguyên văn tin nhắn quỹ từ Zalo/Messenger, hệ thống tự tách
tên villa / ngày / giá bằng `lib/holiday-fund-parser.ts` (`parseHolidayFundText`).
Nội dung gốc (`raw_content`) không bao giờ bị ghi đè — dữ liệu tách chỉ dùng để tổng
hợp/tìm kiếm, dòng nào không nhận diện được vẫn giữ nguyên, không tự bịa.

**Quyền truy cập:** `/holiday-funds` mở tự do như `/search`, không cần mật khẩu.
Quản lý Sheet (tạo/đổi tên/xóa) yêu cầu mật khẩu Admin như khu `/admin`. Vì app không
dùng hệ thống tài khoản, việc "sửa/xóa bài của mình" nhận diện bằng 1 mã ngẫu nhiên lưu
trên trình duyệt người đăng (`lib/holiday-fund-identity.ts`) — không phải bảo mật
mạnh, phù hợp mức độ tin cậy của một công cụ nội bộ dùng chung.

Dữ liệu tải lại (refetch) sau mỗi lần đăng/sửa/xóa thay vì dùng Supabase Realtime, để
ưu tiên độ ổn định đơn giản như đề bài cho phép.

## Phạm vi không làm (theo yêu cầu)

Không CRM, không booking, không kiểm tra tình trạng phòng trống, không thanh
toán. Nếu muốn mở rộng các phần này, nên làm ở một dự án/app riêng để giữ
VivaTrip Check Căn đơn giản và nhanh.

## Module "Soạn báo giá" (`/bao-gia`)

Sale soạn báo giá chương trình cho đoàn (1 hoặc nhiều phương án nơi ở; mỗi phương án có nơi nghỉ, xe,
ăn uống… riêng) rồi gửi khách **link** `https://baogia.vivatrip.vn/bg/<mã>` qua Zalo. Trang link có nút
**Tải PDF** (in A4 từ trình duyệt). Thiết kế: `docs/superpowers/specs/2026-11-23-bao-gia-design.md`.

**Cài đặt (1 lần):**
1. Supabase → SQL Editor: chạy [`supabase/migrations/0032_quotes.sql`](./supabase/migrations/0032_quotes.sql).
   Bảng `quotes` khoá RLS hoàn toàn (chứa tên/SĐT khách) — app đọc/ghi bằng `SUPABASE_SERVICE_ROLE_KEY`
   (đã dùng cho Bảng lương).
2. Vercel → Settings → Environment Variables:
   - `SALE_PASSWORD` — mật khẩu chung để sale vào `/bao-gia` (Admin đăng nhập rồi cũng vào được).
   - (tuỳ chọn) `QUOTE_HOST` — mặc định `baogia.vivatrip.vn`.
   - (tuỳ chọn) `NEXT_PUBLIC_QUOTE_BASE_URL` — mặc định `https://baogia.vivatrip.vn`.
3. Tên miền cho khách: nơi quản lý DNS của vivatrip.vn thêm bản ghi **CNAME** `baogia` → `cname.vercel-dns.com`;
   Vercel → project → Settings → Domains → thêm `baogia.vivatrip.vn`.
   Trên tên miền này **chỉ mở được `/bg/<mã>`** (middleware chặn mọi trang nội bộ: tìm villa, admin, API…).

**Test:** `npm test` (Node `node:test`, không cần cài thêm) — kiểm tra tính tiền, mã, dữ liệu đầu vào,
điền từ kho, chặn tên miền / mật khẩu.

### ✨ Tạo báo giá bằng AI + slide lịch trình (`/bao-gia/tao-ai`)

Sale nhập **số người lớn / trẻ em, ngày đi – về, khu vực, loại nơi ở, ngân sách, yêu cầu thêm** và **lợi nhuận**
(% hoặc số tiền/khách). Máy chủ (`/api/quotes/ai`, chỉ sale) **tự tính**: nơi ở trong khu vực đủ chỗ (villa theo sức
chứa, khách sạn/resort tính số phòng, khách sạn nhiều đối tác lấy dòng rẻ nhất), giá đúng từng đêm bằng code giá có
sẵn (`buildStayItems`), bỏ villa chưa có ảnh; vé tham quan × người lớn/trẻ em theo thư viện; xe / ăn / HDV / bảo hiểm
theo *Bảng giá dịch vụ tham khảo*. AI (`callAI`, Claude → Gemini) chỉ **chọn 2–3 phương án** (theo mã), đặt tên
chương trình, viết lịch trình từng ngày & điểm nổi bật — mọi chữ AI viết đều được lọc (bỏ giá tiền, link, mã lạ).
**Không có key AI → bản nháp theo quy tắc** (vẫn đủ phương án, lịch trình, giá). Giá bán = giá thu về × hệ số lợi
nhuận, làm tròn lên nghìn; VAT như cũ. Kết quả là 1 báo giá nháp bình thường, mở trong trình soạn để sửa mọi thứ
(lịch trình, ảnh, lợi nhuận — nút *Áp lợi nhuận vào giá bán*).

- **Trang khách `/bg/<mã>`**: báo giá có lịch trình / bộ ảnh → **bản trình chiếu** (bìa, tổng quan, từng ngày,
  từng nơi ở + ảnh, so sánh, chi phí, điều khoản, liên hệ); *Tải PDF* in mỗi slide 1 trang A4 ngang. Báo giá cũ
  vẫn hiện bản A4 như trước. Giá thu về / lợi nhuận **không bao giờ** gửi xuống trang khách (`lib/quote-public.ts`).
  Xem mẫu: `/bao-gia/xem-mau?slide=1`.
- **Admin `/admin/attractions`**: thư viện điểm tham quan (mô tả, vé NL/TE tham khảo, ảnh up lên R2) + bảng giá
  dịch vụ tham khảo (giá thu về nội bộ, bảng khoá RLS).
- SQL: [`0039_attractions_ai_quote.sql`](./supabase/migrations/0039_attractions_ai_quote.sql) (bảng `attractions`,
  `quote_service_prices`, cột slide của `quotes`, dữ liệu mẫu ~30 điểm miền Bắc + Đà Lạt).
- Key AI (Vercel): `ANTHROPIC_API_KEY` (tuỳ chọn `ANTHROPIC_MODEL`) hoặc `GEMINI_API_KEY`.
- Code: `lib/ai-quote.ts` (logic thuần), `lib/ai-quote-server.ts`, `lib/quote-profit.ts`, `lib/quote-slides.ts`,
  `components/quote/quote-slides.tsx`, `components/quote/slide-editors.tsx`.

## Đồng bộ bảng giá đối tác (/admin/gia-doi-tac)

- Dán link Google Sheet của đối tác 1 lần (file mở quyền "ai có link đều xem được") → bấm **Cập nhật**: web đọc bảng mới nhất, so với giá đang lưu, hiện giá cũ → giá mới. Chỉ ghi khi bấm **Áp dụng**; có **Lịch sử → Hoàn tác**.
- Khách sạn: 1 khách sạn = 1 tab. `price_tabs.snapshot` là bản chụp bảng giá ứng với giá đang lưu → so TỪNG Ô bằng quy tắc (`lib/price-sync/hotel.ts`), không tốn AI. Đối tác thêm giai đoạn / đổi bố cục → nút **AI đọc lại**.
- Tour: `lib/price-sync/tour.ts` đọc ngày đi, giá, com, số chỗ; ghép tour theo link lịch trình + tên + số ngày.
- SQL: `supabase/migrations/0040_price_sync.sql` (chỉ service role đọc/ghi).
