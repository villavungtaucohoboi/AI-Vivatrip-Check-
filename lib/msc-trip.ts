/** Nội dung tour MSC World Europa, dùng cho trang lịch trình */
export type K = "ok" | "dk" | "gy";
export type Day = { title: string; meals: string; items: [K, string, string?][]; note?: string; img?: [string, string][]; cap?: string };
export const DAYS: Day[] = [
  { title: "Việt Nam – Doha – Barcelona", meals: "Ăn trên máy bay", items: [
    ["gy", "Bay từ Tân Sơn Nhất đi Barcelona, quá cảnh Doha. Hãng tham khảo: Qatar Airways."]],
    note: "Giờ bay báo khi có ngày khởi hành. Vé máy bay chưa gồm trong giá." },
  { title: "Barcelona – Lên du thuyền", meals: "Sáng, trưa, tối", img: [["bobien", "Toàn cảnh bờ biển Barcelona"]], cap: "Bờ biển Barcelona", items: [
    ["gy", "Dạo đại lộ La Rambla dài 1,2 km và quảng trường Catalunya."], ["dk", "Ăn trưa tại nhà hàng địa phương."], ["dk", "Làm thủ tục lên tàu, nhận phòng, tập huấn cứu hộ bắt buộc khoảng 30 phút.", "13:30"], ["ok", "Tàu rời Barcelona.", "19:00"], ["dk", "Ăn tối và xem nhạc sống trên tàu.", "20:00"]] },
  { title: "Marseille, Pháp", meals: "Sáng, trưa, tối", img: [["lounge", "Panorama Lounge trên MSC World Europa"]], cap: "Buổi tối trên tàu: Panorama Lounge", items: [
    ["ok", "Tàu cập Marseille.", "08:00"], ["gy", "Nhà thờ Notre-Dame de la Garde trên đồi cao 154 m, rồi Cảng Cũ (Vieux-Port)."], ["dk", "Ăn trưa tại nhà hàng địa phương."], ["gy", "Lâu đài nước Palais Longchamp và dinh thự Palais du Pharo."], ["ok", "Tàu rời Marseille.", "20:00"]] },
  { title: "Genoa, Ý", meals: "Sáng, trưa, tối", img: [["sushi", "Quầy sushi Kaito trên MSC World Europa"]], cap: "Trên tàu: quầy sushi Kaito, nhà hàng đặc biệt tính phí riêng", items: [
    ["ok", "Tàu cập Genoa.", "08:00"], ["gy", "Tượng đài Christopher Columbus, thánh đường San Lorenzo, quảng trường Piazza de Ferrari."], ["dk", "Ăn trưa tại nhà hàng địa phương."], ["gy", "Chụp hình với hải đăng La Lanterna, cổng Porta Soprana, ghé chợ Mercato Orientale."], ["ok", "Tàu rời Genoa.", "18:00"]] },
  { title: "Civitavecchia – Rome, Ý", meals: "Sáng, trưa, tối", img: [["colosseum", "Đấu trường La Mã, Rome"], ["vatican", "Quảng trường Thánh Phêrô, Vatican"], ["trevi", "Đài phun nước Trevi, Rome"]], cap: "Đấu trường La Mã (trên), quảng trường Thánh Phêrô và đài phun nước Trevi (dưới)", items: [
    ["ok", "Tàu cập Civitavecchia, cách Rome khoảng 80 km.", "07:00"], ["gy", "Đấu trường La Mã và toà thánh Vatican."], ["dk", "Ăn trưa tại nhà hàng địa phương."], ["gy", "Quảng trường Venezia và đài phun nước Trevi."], ["ok", "Tàu rời Civitavecchia.", "19:00"]] },
  { title: "Palermo, Ý", meals: "Sáng, trưa, tối", img: [["boong", "Boong tàu MSC World Europa buổi tối, có ống trượt"]], cap: "Buổi tối trên tàu: boong ngoài trời và khu ống trượt", items: [
    ["ok", "Tàu cập Palermo, thủ phủ đảo Sicilia.", "09:00"], ["gy", "Giao lộ Quattro Canti và đài phun nước Fontana Pretoria."], ["dk", "Ăn trưa tại nhà hàng địa phương."], ["gy", "Nhà thờ Palermo và nhà hát Massimo, nhà hát opera lớn nhất nước Ý."], ["ok", "Tàu rời Palermo.", "17:00"]] },
  { title: "Valletta, Malta", meals: "Sáng, trưa, tối", img: [["zen", "Zen Pool trên MSC World Europa"]], cap: "Trên tàu: hồ bơi Zen Pool lúc hoàng hôn", items: [
    ["ok", "Tàu cập Valletta, thành phố di sản UNESCO.", "10:00"], ["gy", "Đi thuyền từ Sliema ngắm Valletta và Ba Thành phố: Vittoriosa, Senglea, Cospicua."], ["dk", "Ăn trưa tại nhà hàng địa phương.", "12:00"], ["gy", "Nhà thờ Thánh John, phố Cộng hoà và phố Thương gia."], ["ok", "Tàu rời Valletta.", "18:00"]] },
  { title: "Một ngày trọn vẹn trên biển", meals: "Sáng, trưa, tối", img: [["hotrongnha", "Hồ bơi trong nhà trên MSC World Europa"], ["xedien", "Khu xe điện đụng"], ["giaitri", "Khu giải trí trong nhà"]], cap: "Hồ bơi trong nhà (trên), khu xe điện đụng và khu giải trí trong nhà (dưới)", items: [
    ["ok", "Tàu chạy trên biển cả ngày, không ghé cảng."], ["dk", "Hồ bơi, nhà hát, biểu diễn hằng đêm và các bữa tại nhà hàng chính, buffet."], ["gy", "Spa, casino, nhà hàng đặc biệt và đồ uống có cồn."]] },
  { title: "Barcelona – Bay về Việt Nam", meals: "Sáng trên tàu, các bữa sau tuỳ giờ bay", img: [["barcelona", "Barcelona nhìn từ trên cao, có nhà thờ Sagrada Família"]], cap: "Barcelona và nhà thờ Sagrada Família nhìn từ trên cao", items: [
    ["ok", "Tàu về Barcelona, kết thúc hải trình.", "07:00"], ["gy", "Chụp hình bên ngoài nhà thờ Sagrada Família, mua sắm trên đại lộ Passeig de Gràcia."], ["gy", "Ra sân bay Barcelona, bay về qua Doha."]] },
  { title: "Về đến TP.HCM", meals: "Ăn trên máy bay", items: [
    ["gy", "Nối chuyến tại Doha, về đến Tân Sơn Nhất. Kết thúc chương trình."]] },
];
export const ACC: [string, string[]][] = [
  ["Giờ tàu tham khảo", ["Ngày 2: rời Barcelona 19:00", "Ngày 3: Marseille 08:00 – 20:00", "Ngày 4: Genoa 08:00 – 18:00", "Ngày 5: Civitavecchia 07:00 – 19:00", "Ngày 6: Palermo 09:00 – 17:00", "Ngày 7: Valletta 10:00 – 18:00", "Ngày 8: trên biển", "Ngày 9: về Barcelona 07:00", "Thứ tự cảng và giờ tàu có thể đổi theo ngày khởi hành. VivaTrip báo lại lịch chính thức của hãng trước khi bạn đặt chỗ."]],
  ["Đặt chỗ, thanh toán và huỷ", ["VivaTrip gửi mức cọc, hạn thanh toán và quy định huỷ cùng báo giá chính thức khi có ngày khởi hành."]],
  ["Giấy tờ và visa", ["Cần visa Schengen. Tàu ghé Tây Ban Nha, Pháp, Ý và Malta. Phí và thủ tục visa chưa gồm trong giá.", "Hồ sơ cơ bản: hộ chiếu gốc còn hạn trên 6 tháng, 2 ảnh 3,5 x 4,5 nền trắng chụp trong 3 tháng, giấy tờ nhân thân, đăng ký kết hôn hoặc ly hôn nếu có, chứng minh công việc.", "Trẻ dưới 12 tuổi không đi cùng cha mẹ cần giấy uỷ quyền của cha và mẹ.", "Việc cấp visa và nhập cảnh do cơ quan chức năng từng nước quyết định."]],
];
export const INCLUDES = ["Phòng du thuyền MSC World Europa, 7 đêm, 2 khách/phòng", "Các bữa trên tàu tại buffet, nhà hàng chính và quầy ăn nhẹ 24 giờ", "Các bữa trên bờ ghi “Đã gồm” trong lịch trình", "Hồ bơi, nhà hát, biểu diễn và giải trí hằng đêm trên tàu", "Các loại thuế hiện hành"];
export const EXCLUDES = ["Vé máy bay khứ hồi", "Visa nhập cảnh", "Tham quan trên bờ khi tàu cập cảng", "Spa, casino, cửa hàng miễn thuế, nhà hàng đặc biệt, nước ngọt, bia, rượu", "Phụ phí phòng đơn, hành lý quá cước, chi phí cá nhân"];
export const ROUTE = ["TP.HCM", "Barcelona", "Marseille", "Genoa", "Rome", "Palermo", "Valletta", "Barcelona", "TP.HCM"];
