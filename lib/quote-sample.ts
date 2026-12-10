// Báo giá mẫu (theo file "Báo giá Iris tháng 05/12/2026") — dùng cho trang xem mẫu /bao-gia/xem-mau.
import { DEFAULT_NOTES, type QuoteGroup, type QuoteInput, type QuoteItem, type QuoteOption } from "@/lib/quote-types";

let seq = 0;
const it = (group: QuoteGroup, name: string, qty: number | null, qty_unit: string, times: number | null, times_unit: string, unit_price: number | null, vat: boolean, note = ""): QuoteItem => ({
  id: `s${++seq}`, group, name, note, qty, qty_unit, times, times_unit, unit_price, vat,
});
const common = (xe: number, dinner: number, lunch: number): QuoteItem[] => [
  it("Vận chuyển", "Xe 29 chỗ đưa đón", 1, "xe", null, "", xe, true, "2 chiều Hà Nội – Resort"),
  it("Vận chuyển", "Dừng đợi ăn trưa trên đường", 1, "lượt", null, "", 300_000, true),
  it("Ăn uống & vui chơi", "Bữa trưa tại nhà hàng resort", 20, "khách", 2, "bữa", lunch, true, "Chưa gồm đồ uống"),
  it("Ăn uống & vui chơi", "Bữa tối tại nhà hàng resort", 20, "khách", 1, "bữa", dinner, true, "Chưa gồm đồ uống"),
  it("Ăn uống & vui chơi", "Sân pickleball", null, "sân", null, "giờ", null, true, "Chưa gồm vợt, bóng"),
  it("Ăn uống & vui chơi", "Hướng dẫn viên", 1, "người", 2, "ngày", 800_000, false),
];
const opt = (id: string, name: string, place: string, highlights: string[], items: QuoteItem[]): QuoteOption => ({ id, name, place, image_url: "", highlights, product_id: null, items });

export const SAMPLE_QUOTE: QuoteInput = {
  status: "draft",
  customer: { name: "Chị Lan", company: "Công ty Iris", phone: "", email: "" },
  program: { title: "Hà Nội 2N1Đ", date_from: "2026-12-05", date_to: "2026-12-06", pax_text: "20 người lớn", pax_count: 20, itinerary_note: "" },
  options: [
    opt("ivory", "Ivory Villas & Resort", "Lương Sơn · Hòa Bình", ["Villa 4PN, bể bơi riêng", "Gồm ăn sáng, VAT & phí dịch vụ"], [
      it("Nơi nghỉ", "Villa 4 phòng ngủ", 1, "villa", 1, "đêm", 7_000_000, false, "Gồm ăn sáng cho 6 người lớn, VAT & phí dịch vụ"),
      it("Nơi nghỉ", "Villa 4 phòng ngủ hướng vườn, bể bơi riêng", 3, "villa", 1, "đêm", 8_000_000, false),
      ...common(3_500_000, 400_000, 300_000),
    ]),
    opt("wyndham", "Wyndham Skylake", "Chương Mỹ · Hà Nội", ["15 phòng Junior Suite", "Ăn sáng buffet quốc tế"], [
      it("Nơi nghỉ", "Resort Junior Suite", 15, "phòng", 1, "đêm", 2_500_000, false, "Gồm ăn sáng tiêu chuẩn quốc tế"),
      ...common(3_800_000, 450_000, 350_000),
    ]),
    opt("flamingo", "Flamingo Đại Lải", "Phúc Yên · Vĩnh Phúc", ["Villa 3PN, miễn phí qua cổng", "Gồm 01 bữa sáng"], [
      it("Nơi nghỉ", "Villa 3 phòng ngủ", 5, "villa", 1, "đêm", 13_000_000, false, "Miễn phí qua cổng resort, 01 bữa sáng"),
      ...common(3_200_000, 500_000, 400_000),
    ]),
  ],
  notes: [...DEFAULT_NOTES],
  vat_rate: 8,
  valid_until: "2026-11-30",
  sale_name: "Nguyễn Văn A",
  sale_phone: "0912 345 678",
};

const LONG_LINK = "https://drive.google.com/drive/folders/1AbCdEfGhIjKlMnOpQrStUvWxYz0123456789_anh-villa-ivory-lien-ket-rat-dai";

/** Báo giá rất dài — để thử bản in PDF (có cả đường link dài không dấu cách) */
export const SAMPLE_QUOTE_LARGE: QuoteInput = {
  ...SAMPLE_QUOTE,
  notes: [...SAMPLE_QUOTE.notes, `Ảnh: ${LONG_LINK}`],
  options: Array.from({ length: 5 }, (_, k) =>
    opt(`big${k}`, `Phương án dài ${k + 1}`, "Thử in", ["Ghi chú dài để thử ngắt trang"], Array.from({ length: 30 }, (_, j) =>
      it((["Nơi nghỉ", "Vận chuyển", "Ăn uống & vui chơi", "Khác"] as QuoteGroup[])[j % 4], `Dịch vụ số ${j + 1} có tên khá dài để thử xuống dòng trong bảng`, 2 + j, "khách", 1 + (j % 3), "bữa", 150_000 * (j + 1), j % 2 === 0, j === 0 ? LONG_LINK : "Ghi chú rất dài: ".repeat(6))
    ).concat([it("Khác", LONG_LINK, 1, "", null, "", 100_000, false)]))
  ),
};

// ---------------------------------------------------------------------------
// Báo giá mẫu dạng SLIDE (như "Tạo báo giá bằng AI" sinh ra) — trang /bao-gia/xem-mau?slide=1.
// Tên nơi ở là tên mẫu; ảnh để trống (slide tự dùng nền màu) — giá chỉ để minh hoạ.
const sv = (group: QuoteGroup, name: string, qty: number, qty_unit: string, times: number | null, times_unit: string, unit_price: number, vat: boolean, note = ""): QuoteItem => ({
  id: `sv${++seq}`, group, name, note, qty, qty_unit, times, times_unit, unit_price, vat,
});
const services = (): QuoteItem[] => [
  sv("Vận chuyển", "Xe 29 chỗ đưa đón theo chương trình", 1, "xe", 2, "ngày", 3_200_000, true, "Gồm xăng, cầu đường, lái xe"),
  sv("Ăn uống & vui chơi", "Bữa trưa", 24, "khách", 2, "bữa", 210_000, true, "Chưa gồm đồ uống"),
  sv("Ăn uống & vui chơi", "Gala dinner", 24, "khách", 1, "bữa", 520_000, true, "Chưa gồm đồ uống"),
  sv("Ăn uống & vui chơi", "Âm thanh, ánh sáng, MC gala", 1, "gói", 1, "đêm", 9_200_000, true),
  sv("Ăn uống & vui chơi", "Tổ chức team building", 24, "khách", null, "", 175_000, true, "Gồm quản trò, đạo cụ"),
  sv("Ăn uống & vui chơi", "Vé Vườn Quốc gia Ba Vì", 20, "người lớn", null, "", 70_000, false),
  sv("Ăn uống & vui chơi", "Vé Vườn Quốc gia Ba Vì (trẻ em)", 4, "trẻ em", null, "", 25_000, false),
  sv("Ăn uống & vui chơi", "Hướng dẫn viên suốt tuyến", 1, "người", 2, "ngày", 920_000, true),
  sv("Khác", "Bảo hiểm du lịch", 24, "khách", null, "", 25_000, true),
];
const slideOpt = (id: string, name: string, place: string, highlights: string[], stay: QuoteItem[]): QuoteOption => ({
  id, name, place, image_url: "", highlights, product_id: null, items: [...stay, ...services()], gallery: [],
});

export const SAMPLE_SLIDE_QUOTE: QuoteInput = {
  ...SAMPLE_QUOTE,
  customer: { name: "Chị Lan", company: "Công ty ABC", phone: "", email: "" },
  program: {
    title: "Ba Vì 2N1Đ – Gắn kết & Bứt phá",
    date_from: "2026-12-19",
    date_to: "2026-12-20",
    pax_text: "20 người lớn, 4 trẻ em",
    pax_count: 24,
    itinerary_note: "",
    tagline: "Hai ngày hòa mình giữa núi rừng Ba Vì: team building sôi động, gala rực rỡ và nghỉ dưỡng thư thái.",
    adults: 20,
    children: 4,
  },
  options: [
    slideOpt("s-villa", "Villa Đồi Thông (mẫu)", "Ba Vì · Hà Nội", ["2 villa liền kề, bể bơi riêng", "Sân vườn rộng cho team building", "Khu nướng BBQ ngoài trời"], [
      sv("Nơi nghỉ", "Villa 6 phòng ngủ", 2, "villa", 1, "đêm", 9_500_000, false),
    ]),
    slideOpt("s-resort", "Resort Ven Hồ (mẫu)", "Ba Vì · Hà Nội", ["Phòng view hồ, gồm ăn sáng", "Bể bơi vô cực giữa rừng", "Hội trường gala 100 khách"], [
      sv("Nơi nghỉ", "Phòng Deluxe view hồ", 12, "phòng", 1, "đêm", 1_850_000, false, "Gồm ăn sáng · 2 khách/phòng"),
    ]),
  ],
  itinerary: [
    {
      id: "d1", title: "Ngày 1: Hà Nội – Vườn Quốc gia Ba Vì – Gala", date: "2026-12-19",
      morning: "Xe đón đoàn tại điểm hẹn, khởi hành đi Ba Vì. Tham quan Vườn Quốc gia Ba Vì — rừng thông, đồi dã quỳ và nhà thờ đổ rêu phong.",
      afternoon: "Nhận phòng, nghỉ ngơi. Chương trình team building “Bứt phá giới hạn” trên bãi cỏ rộng.",
      evening: "Gala dinner gắn kết tập thể với âm thanh, ánh sáng, MC chuyên nghiệp.",
      meals: "Trưa, Tối (Gala dinner)", places: ["Vườn Quốc gia Ba Vì"], images: [],
    },
    {
      id: "d2", title: "Ngày 2: Đền Thượng – Trở về", date: "2026-12-20",
      morning: "Ăn sáng. Chinh phục Đền Thượng trên đỉnh Ba Vì, ngắm biển mây. Trả phòng.",
      afternoon: "Ăn trưa đặc sản gà đồi, lên xe trở về Hà Nội. Hẹn gặp lại Quý khách!",
      evening: "", meals: "Sáng, Trưa", places: ["Đền Thượng – đỉnh Ba Vì"], images: [],
    },
  ],
  included: ["Nơi nghỉ 1 đêm theo phương án lựa chọn", "Xe du lịch đời mới đưa đón suốt chương trình", "Các bữa ăn theo chương trình", "Vé tham quan các điểm trong chương trình", "Chương trình team building", "Hướng dẫn viên nhiệt tình, kinh nghiệm", "Bảo hiểm du lịch"],
  excluded: ["Đồ uống trong các bữa ăn, chi phí cá nhân ngoài chương trình", "Tiền tip cho hướng dẫn viên, lái xe"],
};
