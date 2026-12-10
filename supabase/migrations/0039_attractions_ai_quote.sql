-- 0039 (10/12/2026): "TẠO BÁO GIÁ BẰNG AI" + SLIDE LỊCH TRÌNH.
--  1) public.attractions — thư viện ĐIỂM THAM QUAN (tên, khu vực, mô tả, vé người lớn / trẻ em THAM KHẢO, ảnh).
--     Đọc công khai như các bảng kho khác; ghi qua API Admin (service role).
--  2) public.quote_service_prices — "Bảng giá dịch vụ tham khảo" (xe, ăn, HDV, bảo hiểm…) dùng để tính nháp báo giá.
--     Là giá thu về nội bộ → KHOÁ RLS hoàn toàn (không policy), chỉ đọc/ghi bằng service role.
--  3) public.quotes: thêm cột itinerary / included / excluded / profit (jsonb) cho báo giá dạng slide.
-- Chạy được nhiều lần (idempotent). Seed chỉ là giá vé THAM KHẢO công khai — Admin sửa lại trong /admin/attractions.

create table if not exists public.attractions (
  id uuid primary key default gen_random_uuid(),
  slug text unique,
  name text not null,
  area text not null default '',
  sub_area text not null default '',
  description text not null default '',
  highlights text[] not null default '{}',
  ticket_adult integer,
  ticket_child integer,
  ticket_note text not null default '',
  duration_note text not null default '',
  images text[] not null default '{}',
  active boolean not null default true,
  sort integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists attractions_area_idx on public.attractions (area);
alter table public.attractions enable row level security;
do $$ begin
  if not exists (select 1 from pg_policies where schemaname = 'public' and tablename = 'attractions' and cmd = 'SELECT') then
    create policy attractions_read_public on public.attractions for select to anon, authenticated using (true);
  end if;
end $$;

create table if not exists public.quote_service_prices (
  key text primary key,
  grp text not null default 'Khác',
  label text not null,
  unit text not null default '',
  price integer,
  note text not null default '',
  sort integer not null default 0,
  updated_at timestamptz not null default now()
);
alter table public.quote_service_prices enable row level security;
-- KHÔNG tạo policy: chỉ máy chủ (service role) đọc/ghi.

alter table public.quotes add column if not exists itinerary jsonb;
alter table public.quotes add column if not exists included jsonb;
alter table public.quotes add column if not exists excluded jsonb;
alter table public.quotes add column if not exists profit jsonb;

-- ---------- Giá dịch vụ tham khảo (mặc định, Admin sửa lại) ----------
insert into public.quote_service_prices (key, grp, label, unit, price, note, sort) values
  ('xe16', 'Vận chuyển', 'Xe 16 chỗ', 'xe/ngày', 1800000, 'Tham khảo — tuyến Hà Nội đi tỉnh lân cận', 10),
  ('xe29', 'Vận chuyển', 'Xe 29 chỗ', 'xe/ngày', 2800000, 'Tham khảo', 20),
  ('xe45', 'Vận chuyển', 'Xe 45 chỗ', 'xe/ngày', 3800000, 'Tham khảo', 30),
  ('an_sang', 'Ăn uống', 'Bữa sáng', 'khách/bữa', 60000, 'Tham khảo — villa không kèm ăn sáng', 40),
  ('an_trua', 'Ăn uống', 'Bữa trưa thường', 'khách/bữa', 180000, 'Tham khảo — chưa gồm đồ uống', 50),
  ('an_toi', 'Ăn uống', 'Bữa tối thường', 'khách/bữa', 220000, 'Tham khảo — chưa gồm đồ uống', 60),
  ('bbq', 'Ăn uống', 'Tiệc BBQ', 'khách/bữa', 320000, 'Tham khảo', 70),
  ('gala', 'Ăn uống', 'Gala dinner', 'khách/bữa', 450000, 'Tham khảo — thực đơn gala', 80),
  ('gala_setup', 'Sự kiện', 'Âm thanh, ánh sáng, MC gala', 'gói', 8000000, 'Tham khảo — trọn gói 1 đêm', 90),
  ('teambuilding', 'Sự kiện', 'Tổ chức team building', 'khách', 150000, 'Tham khảo — gồm quản trò, đạo cụ', 100),
  ('hdv', 'Khác', 'Hướng dẫn viên', 'người/ngày', 800000, 'Tham khảo', 110),
  ('bao_hiem', 'Khác', 'Bảo hiểm du lịch', 'khách', 20000, 'Tham khảo — mức 50 triệu/vụ', 120),
  ('nuoc', 'Khác', 'Nước uống trên xe', 'khách/ngày', 10000, 'Tham khảo', 130)
on conflict (key) do nothing;

-- ---------- Thư viện điểm tham quan (giá vé THAM KHẢO, ảnh để trống — Admin bổ sung) ----------
insert into public.attractions (slug, name, area, sub_area, description, highlights, ticket_adult, ticket_child, ticket_note, duration_note, sort) values
  ('vqg-ba-vi', 'Vườn Quốc gia Ba Vì', 'Ba Vì', '', 'Khu rừng nguyên sinh mát lạnh quanh năm cách Hà Nội chỉ hơn 1 giờ xe, nổi tiếng với rừng thông, đồi hoa dã quỳ và những cung đường mây phủ.', '{"Rừng thông và đồi dã quỳ","Khí hậu mát mẻ quanh năm","Nhà thờ đổ cổ kính rêu phong"}', 60000, 20000, 'Giá vé tham khảo', '3–4 giờ', 10),
  ('den-thuong-ba-vi', 'Đền Thượng – đỉnh Ba Vì', 'Ba Vì', 'Vườn Quốc gia Ba Vì', 'Ngôi đền thờ Đức Thánh Tản Viên trên đỉnh núi cao 1.296 m, chinh phục 1.300 bậc đá để ngắm trọn biển mây Ba Vì.', '{"Chinh phục đỉnh Vua","Ngắm biển mây","Điểm tâm linh linh thiêng"}', 0, 0, 'Đã gồm trong vé Vườn Quốc gia Ba Vì', '2 giờ', 20),
  ('thien-son-suoi-nga', 'Khu du lịch Thiên Sơn – Suối Ngà', 'Ba Vì', '', 'Thung lũng xanh mát dưới chân núi Ba Vì với dòng suối trong vắt, thác Ngà ba tầng và hồ bơi tự nhiên giữa rừng.', '{"Thác Ngà ba tầng","Tắm suối mát lạnh","Phù hợp đoàn gia đình"}', 70000, 40000, 'Giá vé tham khảo', 'Nửa ngày', 30),
  ('ao-vua', 'Khu du lịch Ao Vua', 'Ba Vì', '', 'Khu vui chơi sinh thái rộng lớn với công viên nước, thác Ao Vua, cầu treo và nhiều trò chơi tập thể lý tưởng cho team building.', '{"Công viên nước","Thác Ao Vua","Sân team building rộng"}', 100000, 60000, 'Giá vé tham khảo, chưa gồm trò chơi tính phí', 'Nửa ngày', 40),
  ('khoang-xanh', 'Khoang Xanh – Suối Tiên', 'Ba Vì', '', 'Thiên đường xanh với thác nước, suối Tiên, công viên nước và cầu kính, nơi các đoàn công ty yêu thích tổ chức hoạt động ngoài trời.', '{"Thác Khoang Xanh","Công viên nước giữa rừng","Hoạt động tập thể"}', 150000, 100000, 'Giá vé tham khảo', 'Nửa ngày', 50),
  ('duong-lam', 'Làng cổ Đường Lâm', 'Sơn Tây', '', 'Ngôi làng cổ hơn 1.200 năm tuổi với cổng làng, giếng nước, nhà đá ong và đặc sản chè lam, kẹo dồi.', '{"Nhà cổ đá ong","Văn hoá làng Việt","Đặc sản chè lam"}', 20000, 10000, 'Giá vé tham khảo', '2 giờ', 60),
  ('thi-tran-tam-dao', 'Thị trấn Tam Đảo', 'Tam Đảo', '', 'Thị trấn trong sương ở độ cao 900 m, mệnh danh "Đà Lạt của miền Bắc", với kiến trúc Pháp cổ và chợ đêm sôi động.', '{"Khí hậu se lạnh","Kiến trúc Pháp cổ","Chợ đêm và su su Tam Đảo"}', 0, 0, 'Miễn phí tham quan', '2–3 giờ', 70),
  ('thac-bac-tam-dao', 'Thác Bạc Tam Đảo', 'Tam Đảo', '', 'Dòng thác trắng xoá cao gần 50 m giữa rừng già, đi bộ xuống hơn 300 bậc đá rêu phong.', '{"Thác cao gần 50 m","Đường đá giữa rừng","Không khí trong lành"}', 20000, 10000, 'Giá vé tham khảo', '1–2 giờ', 80),
  ('nha-tho-da-tam-dao', 'Nhà thờ đá Tam Đảo', 'Tam Đảo', '', 'Nhà thờ đá cổ xây từ thời Pháp nằm giữa trung tâm thị trấn, điểm check-in đẹp nhất Tam Đảo.', '{"Kiến trúc Gothic cổ","Check-in đẹp","Ngay trung tâm thị trấn"}', 0, 0, 'Miễn phí tham quan', '30 phút', 90),
  ('thap-truyen-hinh-tam-dao', 'Tháp truyền hình Tam Đảo', 'Tam Đảo', '', 'Cung đường leo bộ xuyên rừng lên tháp truyền hình ở độ cao 1.300 m, phóng tầm mắt ngắm toàn cảnh thị trấn và biển mây.', '{"Trekking xuyên rừng","Ngắm biển mây","Thử thách cho đoàn trẻ"}', 0, 0, 'Miễn phí, nên có hướng dẫn', '2–3 giờ', 100),
  ('tay-thien', 'Thiền viện Trúc Lâm Tây Thiên', 'Tam Đảo', 'Tây Thiên', 'Quần thể tâm linh rộng lớn dưới chân dãy Tam Đảo, đi cáp treo ngắm núi rừng và viếng Đền Thượng Tây Thiên.', '{"Thiền viện uy nghi","Cáp treo Tây Thiên","Điểm tâm linh nổi tiếng"}', 0, 0, 'Miễn phí vào cửa; cáp treo tính riêng', 'Nửa ngày', 110),
  ('ho-dai-lai', 'Hồ Đại Lải', 'Đại Lải', '', 'Hồ nước rộng 525 ha giữa đồi thông, nơi nghỉ dưỡng cuối tuần lý tưởng với các hoạt động chèo SUP, đạp xe, team building ven hồ.', '{"Mặt hồ rộng giữa đồi thông","Hoạt động thể thao nước","Gần Hà Nội chỉ 1 giờ"}', 0, 0, 'Miễn phí ven hồ; dịch vụ tính riêng', 'Tự do', 120),
  ('den-soc', 'Khu di tích Đền Sóc', 'Sóc Sơn', '', 'Nơi thờ Thánh Gióng với tượng đồng Thánh Gióng lớn nhất Việt Nam, rừng thông xanh mát trên núi Vệ Linh.', '{"Tượng đồng Thánh Gióng","Rừng thông núi Vệ Linh","Di tích quốc gia đặc biệt"}', 0, 0, 'Miễn phí tham quan', '2 giờ', 130),
  ('ho-dong-do', 'Hồ Đồng Đò', 'Sóc Sơn', 'Đồng Đò', 'Hồ nước thơ mộng bao quanh bởi đồi rừng, nơi tập trung nhiều villa đẹp, thích hợp cắm trại và chụp ảnh hoàng hôn.', '{"Hoàng hôn trên hồ","Cắm trại, picnic","Không gian yên bình"}', 0, 0, 'Miễn phí', 'Tự do', 140),
  ('vinh-ha-long', 'Du thuyền ngày Vịnh Hạ Long', 'Hạ Long', '', 'Hành trình trên vịnh di sản thế giới UNESCO, ngắm hàng nghìn đảo đá vôi, thăm hang Sửng Sốt, chèo kayak và tắm biển đảo Ti Tốp.', '{"Di sản thiên nhiên thế giới","Hang Sửng Sốt, đảo Ti Tốp","Chèo kayak trên vịnh"}', 450000, 300000, 'Tham khảo: tàu ngày + vé thắng cảnh, tuỳ tàu', '6–8 giờ', 150),
  ('sun-world-ha-long', 'Sun World Hạ Long', 'Hạ Long', 'Bãi Cháy', 'Tổ hợp vui chơi với cáp treo Nữ Hoàng vượt vịnh, Vòng quay Mặt Trời và công viên Rồng — ngắm Hạ Long từ trên cao.', '{"Cáp treo Nữ Hoàng","Vòng quay Mặt Trời","Công viên giải trí"}', 350000, 250000, 'Giá vé tham khảo, theo gói', 'Nửa ngày', 160),
  ('trang-an', 'Khu du lịch Tràng An', 'Ninh Bình', 'Tràng An', 'Di sản thế giới kép với hành trình đi đò qua những hang động xuyên núi, đền cổ và thung lũng non nước hữu tình.', '{"Di sản thế giới kép","Đi đò xuyên hang","Phim trường Kong"}', 250000, 120000, 'Giá vé tham khảo, gồm đò', '3 giờ', 170),
  ('tam-coc', 'Tam Cốc – Bích Động', 'Ninh Bình', 'Tam Cốc', '"Hạ Long trên cạn" với dòng sông Ngô Đồng uốn quanh cánh đồng lúa và ba hang động xuyên núi, cùng chùa Bích Động cổ kính.', '{"Đi đò sông Ngô Đồng","Ba hang xuyên núi","Chùa Bích Động"}', 120000, 60000, 'Giá vé tham khảo, đò tính riêng', '2–3 giờ', 180),
  ('bai-dinh', 'Chùa Bái Đính', 'Ninh Bình', 'Bái Đính', 'Quần thể chùa lớn nhất Việt Nam với nhiều kỷ lục: tượng Phật đồng, hành lang La Hán và bảo tháp cao 13 tầng.', '{"Chùa lớn nhất Việt Nam","Hành lang 500 La Hán","Bảo tháp 13 tầng"}', 0, 0, 'Miễn phí vào cửa; xe điện tính riêng', '2–3 giờ', 190),
  ('hang-mua', 'Hang Múa', 'Ninh Bình', 'Tam Cốc', 'Leo gần 500 bậc đá lên đỉnh Ngọa Long ngắm toàn cảnh cánh đồng Tam Cốc — điểm check-in đẹp bậc nhất Ninh Bình.', '{"Đỉnh Ngọa Long","Toàn cảnh Tam Cốc","Check-in Vạn Lý Trường Thành thu nhỏ"}', 100000, 50000, 'Giá vé tham khảo', '1–2 giờ', 200),
  ('mai-chau', 'Bản Lác – Mai Châu', 'Hòa Bình', 'Mai Châu', 'Thung lũng Mai Châu yên bình với bản Thái nhà sàn, ruộng lúa bậc thang, đạp xe quanh bản và thưởng thức cơm lam, gà đồi.', '{"Bản Thái nhà sàn","Đạp xe giữa ruộng lúa","Văn nghệ múa xòe"}', 0, 0, 'Miễn phí; văn nghệ tính riêng', 'Nửa ngày', 210),
  ('fansipan', 'Cáp treo Fansipan', 'Sapa', 'Fansipan', 'Cáp treo ba dây kỷ lục đưa du khách chinh phục "Nóc nhà Đông Dương" 3.143 m chỉ trong 15 phút.', '{"Nóc nhà Đông Dương","Cáp treo kỷ lục","Quần thể tâm linh trên đỉnh"}', 800000, 550000, 'Giá vé tham khảo, gồm cáp treo khứ hồi', 'Nửa ngày', 220),
  ('cat-cat', 'Bản Cát Cát', 'Sapa', 'Cát Cát', 'Bản của người H''Mông bên dòng suối với guồng nước, thác Tiên Sa và nghề dệt thổ cẩm truyền thống.', '{"Văn hoá H''Mông","Thác Tiên Sa","Thổ cẩm truyền thống"}', 150000, 70000, 'Giá vé tham khảo', '2 giờ', 230),
  ('doi-che-moc-chau', 'Đồi chè trái tim Mộc Châu', 'Mộc Châu', '', 'Đồi chè xanh mướt hình trái tim giữa cao nguyên Mộc Châu, điểm chụp ảnh nổi tiếng mọi mùa.', '{"Đồi chè hình trái tim","Cao nguyên lộng gió","Check-in đẹp"}', 20000, 10000, 'Giá vé tham khảo', '1 giờ', 240),
  ('rung-thong-ban-ang', 'Rừng thông Bản Áng', 'Mộc Châu', '', 'Rừng thông bên hồ nước trong xanh, không gian lý tưởng cho picnic, cắm trại và trò chơi tập thể.', '{"Rừng thông bên hồ","Picnic, cắm trại","Không khí trong lành"}', 20000, 10000, 'Giá vé tham khảo', '1–2 giờ', 250),
  ('cau-kinh-bach-long', 'Cầu kính Bạch Long', 'Mộc Châu', '', 'Cây cầu kính đi bộ dài nhất thế giới vắt qua thung lũng, cảm giác mạo hiểm giữa núi rừng Mộc Châu.', '{"Cầu kính kỷ lục","Ngắm thung lũng từ trên cao","Trải nghiệm mạo hiểm"}', 300000, 200000, 'Giá vé tham khảo', '2 giờ', 260),
  ('ho-xuan-huong', 'Hồ Xuân Hương', 'Đà Lạt', '', 'Trái tim của thành phố ngàn hoa, dạo quanh hồ bằng xe đạp đôi hay ngồi cà phê ngắm sương sớm.', '{"Biểu tượng Đà Lạt","Đạp xe quanh hồ","Cà phê ven hồ"}', 0, 0, 'Miễn phí', 'Tự do', 270),
  ('thung-lung-tinh-yeu', 'Thung lũng Tình Yêu', 'Đà Lạt', '', 'Khu du lịch lãng mạn với hồ Đa Thiện, vườn hoa và nhiều tiểu cảnh check-in giữa đồi thông.', '{"Hồ Đa Thiện","Vườn hoa rực rỡ","Tiểu cảnh lãng mạn"}', 250000, 120000, 'Giá vé tham khảo', '2–3 giờ', 280),
  ('langbiang', 'Núi Langbiang', 'Đà Lạt', '', 'Đỉnh núi huyền thoại với xe jeep lên đỉnh Radar ngắm toàn cảnh Đà Lạt và giao lưu cồng chiêng Tây Nguyên.', '{"Xe jeep lên đỉnh","Toàn cảnh Đà Lạt","Giao lưu cồng chiêng"}', 50000, 30000, 'Giá vé tham khảo, xe jeep tính riêng', 'Nửa ngày', 290),
  ('truc-lam-da-lat', 'Thiền viện Trúc Lâm Đà Lạt', 'Đà Lạt', 'Tuyền Lâm', 'Thiền viện trên đồi Phụng Hoàng nhìn xuống hồ Tuyền Lâm, đi cáp treo xuyên rừng thông lên viếng chùa.', '{"Cáp treo rừng thông","View hồ Tuyền Lâm","Không gian thiền tịnh"}', 0, 0, 'Miễn phí vào cửa; cáp treo tính riêng', '2 giờ', 300)
on conflict (slug) do nothing;
