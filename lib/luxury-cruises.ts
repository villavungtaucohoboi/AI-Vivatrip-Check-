/**
 * LỊCH TRÌNH TÀU CAO CẤP — trang gửi khách (/lt/tau-cao-cap, link khách: baogia.vivatrip.vn/tau-cao-cap).
 * Nội dung tĩnh: các phương án + lịch khởi hành. Sửa ngày / chữ: sửa ngay trong file này.
 * GIÁ: Admin sửa ở /admin/gia-tau và ghi đè giá trong file này (lib/cruise-prices.ts). Trang khách phải lấy phương án qua getOptions().
 * Ảnh nằm ở public/tau/<tên>.webp (bản nhỏ <tên>_t.webp).
 */
export const HOTLINE = "0942988699";

export interface CruiseImage {
  src: string;
  alt: string;
}
const im = (name: string, alt: string): CruiseImage => ({ src: `/tau/${name}.webp`, alt });
export const thumb = (i: CruiseImage) => i.src.replace(/\.webp$/, "_t.webp");

export const IMG = {
  genting: im("genting-melaka", "Du thuyền Genting Dream trên biển xanh"),
  genting2: im("genting-bien", "Du thuyền Genting Dream trên biển"),
  voyager: im("star-voyager", "Du thuyền Star Voyager trên biển"),
  gentingPool: im("genting-ho-boi", "Hồ bơi về đêm trên du thuyền Genting Dream"),
  gentingDeck: im("genting-boong", "Boong tàu, hồ bơi và đường trượt nước trên Genting Dream"),
  voyagerSuite: im("star-voyager-suite", "Phòng Suite trên du thuyền Star Voyager (hạng nâng cấp)"),
  voyagerLobby: im("star-voyager-sanh", "Quầy cà phê tại sảnh du thuyền Star Voyager"),
  marinaSunset: im("marina-hoang-hon", "Marina Bay Sands soi bóng lúc hoàng hôn"),
  gardensDay: im("gardens-ngay", "Vườn siêu cây Gardens by the Bay ban ngày"),
  wings: im("wings-of-time", "Nhạc nước Wings of Time, Sentosa"),
  hkDay: im("cang-victoria", "Cảng Victoria, Hong Kong"),
  marina: im("marina-bay", "Vịnh Marina, Singapore lúc hoàng hôn"),
  marinaNight: im("marina-dem", "Marina Bay Sands về đêm"),
  merlion: im("merlion", "Công viên Sư Tử Biển, Singapore"),
  gardens: im("gardens", "Siêu cây tại Gardens by the Bay"),
  domes: im("gardens-dem", "Hai nhà kính Gardens by the Bay về đêm"),
  cloud: im("cloud-forest", "Thác nước trong nhà kính Cloud Forest"),
  esplanade: im("esplanade", "Nhà hát Esplanade – “Trái Sầu Riêng”"),
  universal: im("universal", "Universal Studios Singapore"),
  oceanarium: im("oceanarium", "Thế giới đại dương tại Sentosa"),
  sentosa: im("sentosa", "Đảo Sentosa nhìn từ cáp treo Mount Faber"),
  dutch: im("melaka-do", "Quảng trường Hà Lan, Melaka"),
  jonker: im("jonker", "Phố cổ Jonker Walk, Melaka"),
  temple: im("cheng-hoon-teng", "Đền cổ Cheng Hoon Teng, Melaka"),
  hkNight: im("hong-kong-dem", "Cảng Victoria về đêm, Hong Kong"),
  hkPeak: im("hong-kong-hoang-hon", "Hong Kong lúc hoàng hôn"),
  stars: im("dai-lo-ngoi-sao", "Đại lộ Ngôi Sao, Hong Kong"),
  chilin: im("chi-lien", "Thiền viện Chí Liên, Hong Kong"),
  shenzhen: im("tham-quyen", "Thâm Quyến lúc lên đèn"),
  beach: im("nha-trang", "Biển Nha Trang – Khánh Hoà"),
  voyager2: im("star-voyager-gan", "Hồ bơi ngoài trời trên du thuyền Star Voyager"),
  shenzhenBay: im("tham-quyen-vinh", "Vịnh Thâm Quyến"),
  navHero: im("navigator-tu-tren-cao", "Du thuyền Navigator of the Seas nhìn từ trên cao"),
  navSail: im("navigator-ra-khoi", "Navigator of the Seas rẽ sóng ra khơi"),
  navTop: im("navigator-toan-canh", "Toàn cảnh boong tàu Navigator of the Seas"),
  navNight: im("navigator-boong-dem", "Boong tàu Navigator of the Seas lên đèn"),
  navPool: im("navigator-ho-boi", "Khu hồ bơi trung tâm trên boong"),
  navPool2: im("navigator-ho-boi-gan", "Thư giãn tại hồ bơi trên tàu"),
  navSlide: im("navigator-mang-truot", "Máng trượt phao bên mạn tàu"),
  navSlide2: im("navigator-mang-truot-mau", "Máng trượt nước nhiều màu trên boong"),
  navDeck: im("navigator-boong-vong", "Võng nghỉ và máng trượt nhìn từ trên cao"),
  navTube: im("navigator-ong-truot-kinh", "Ống trượt trong suốt vươn ra mặt biển"),
  navSea: im("navigator-bien-xanh", "Ngắm biển xanh từ boong tàu"),
  navCabin: im("navigator-cabin-bien", "Cabin cửa sổ biển trên Navigator of the Seas"),
  penangArt: im("penang-tranh-tuong", "Tranh tường tại George Town, Penang"),
  penangTown: im("penang-pho-co", "Phố cổ George Town, Penang"),
  melakaRiver: im("melaka-song", "Du thuyền trên sông Melaka"),
  toothTemple: im("chua-rang-phat", "Chùa Răng Phật, Singapore"),
  gentingShow: im("genting-bieu-dien", "Chương trình biểu diễn trên Genting Dream"),
  kekLokSi: im("kek-lok-si", "Chùa Cực Lạc Kek Lok Si, Penang"),
} as const;

export interface CruiseDay {
  title: string;
  date?: string;
  meals: string;
  items: { t?: string; d: string }[];
  images: CruiseImage[];
}
export interface CabinPrice {
  name: string;
  note: string;
  /** Bỏ trống = chưa có giá, trang hiện "Liên hệ" */
  price?: number;
  single?: number;
}
export interface CruiseOption {
  slug: string;
  /** Tên ngắn trên nút chọn */
  short: string;
  name: string;
  tagline: string;
  ship: string;
  dates: string;
  from: string;
  to: string;
  duration: string;
  route: string[];
  /** Điểm khởi hành, hiện nổi bật cho khách */
  start: string;
  air: string;
  /** Giá đã gồm vé máy bay hay chưa (không ghi = đã gồm khứ hồi) */
  flight?: { ok: boolean; text: string };
  /** Điểm tham quan chính, hiện trên thẻ tour */
  sights: string[];
  badge?: string;
  cover: CruiseImage;
  /** Ảnh đầu trang chi tiết (không có thì dùng cover) */
  hero?: CruiseImage;
  /** Ảnh trên tàu */
  gallery: CruiseImage[];
  highlights: string[];
  cabins: CabinPrice[];
  priceNotes: string[];
  days: CruiseDay[];
  includes: string[];
  excludes: string[];
  visa: string;
  /** Nơi khởi hành (không ghi = TP.HCM) */
  city?: string;
  /** Chặng hiện trên lịch khởi hành */
  leg: string;
  /** Tiêu đề bảng giá (không ghi = "Chọn hạng cabin") */
  priceTitle?: string;
  /** Hải trình chỉ gồm vé tàu, ngày cố định theo hãng, giá báo khi hỏi: có điều kiện riêng thay cho POLICY */
  policy?: typeof POLICY;
}

const MELAKA: Omit<CruiseDay, "date"> = {
  title: "Melaka – Di sản Thế giới UNESCO",
  meals: "Sáng, tối trên tàu · Trưa tại Melaka",
  items: [
    { t: "08:00", d: "Tàu cập cảng Melaka (Malaysia) sau bữa sáng trên du thuyền." },
    { d: "Quảng trường Hà Lan với những công trình đỏ hồng đặc trưng bên dòng sông Melaka." },
    { d: "Cheng Hoon Teng – ngôi đền Trung Hoa cổ nhất Melaka, xây từ những năm 1600." },
    { d: "Dạo Jonker Walk: dãy nhà cổ, cửa hàng lưu niệm và ẩm thực địa phương. Ăn trưa tại nhà hàng." },
    { t: "17:00", d: "Trở lại tàu. 19:00 tàu rời Melaka về Singapore, ăn tối và nghỉ đêm trên du thuyền." },
  ],
  images: [IMG.dutch, IMG.jonker, IMG.temple],
};
const GENTING_IN = [
  "Vé máy bay khứ hồi TP.HCM – Singapore, thuế sân bay hai đầu và phí an ninh",
  "Hải trình 3 ngày 2 đêm trên du thuyền Genting Dream, 2 khách/cabin",
  "1 đêm khách sạn 4 sao tại Singapore, 2 khách/phòng",
  "Các bữa ăn và chương trình giải trí tiêu chuẩn trên tàu",
  "Xe đón tiễn, vé tham quan Singapore và Melaka theo chương trình",
  "Hướng dẫn viên suốt tuyến",
  "Bảo hiểm du lịch nước ngoài, mức tối đa 1,2 tỷ đồng/khách/vụ",
];
const COMMON_EX = ["Hộ chiếu; visa tái nhập Việt Nam cho khách quốc tịch nước ngoài", "Bia rượu, điện thoại, giặt ủi, hành lý quá cước và chi phí cá nhân"];
const GENTING_CABINS = (inner: number, balcony: number): CabinPrice[] => [
  { name: "Cabin trong", note: "Interior · ấm cúng, không cửa sổ", price: inner, single: 8_000_000 },
  { name: "Cabin ban công biển", note: "Ocean Balcony · ngắm biển riêng tư", price: balcony, single: 12_000_000 },
];
const GENTING_NOTES = ["Giá cho 1 khách, ở 2 khách/cabin, đã gồm thuế phí", "Trẻ em từ 2 tuổi tính bằng giá người lớn", "Áp dụng cho khách từ 2 đến 69 tuổi"];

/** Chương trình có Universal Studios (tháng 1 và tháng 3) — chỉ khác ngày */
const universalDays = (d: [string, string, string, string]): CruiseDay[] => [
  {
    title: "TP.HCM – Singapore, đảo quốc Sư Tử",
    date: d[0],
    meals: "Tối",
    items: [
      { t: "09:05", d: "Bay VN651 từ Tân Sơn Nhất, đến Singapore 12:10." },
      { d: "Chụp hình tại Công viên Sư Tử Biển, nhà hát Victoria, Toà nhà Quốc Hội và Esplanade – “Nhà hát Trái Sầu Riêng”." },
      { d: "Gardens by the Bay: siêu cây năng lượng mặt trời, nhà kính Flower Dome và thác nước 35 m trong Cloud Forest." },
      { d: "Nhận phòng khách sạn 4 sao, nghỉ đêm tại Singapore." },
    ],
    images: [IMG.merlion, IMG.cloud, IMG.gardensDay, IMG.marinaSunset],
  },
  {
    title: "Universal Studios – Lên du thuyền Genting Dream",
    date: d[1],
    meals: "Sáng, trưa, tối",
    items: [
      { d: "Trọn vẹn trải nghiệm Universal Studios Singapore trên đảo Sentosa: khu phim trường, trò chơi và các màn trình diễn." },
      { d: "Ra cảng Marina Bay Cruise Centre làm thủ tục lên du thuyền Genting Dream." },
      { t: "20:00", d: "Tàu rời cảng đi Melaka. Ăn tối tại nhà hàng trên tàu, nghỉ đêm trên biển." },
    ],
    images: [IMG.universal, IMG.genting2, IMG.gentingPool],
  },
  { ...MELAKA, date: d[2] },
  {
    title: "Singapore – TP.HCM",
    date: d[3],
    meals: "Sáng, trưa",
    items: [
      { t: "07:00", d: "Tàu cập cảng Singapore, ăn sáng buffet và rời tàu." },
      { d: "Đồi Mount Faber ngắm toàn cảnh thành phố, cảng biển và đảo Sentosa. Ghé cửa hàng địa phương." },
      { d: "Chùa Răng Phật giữa phố Chinatown, check-in dãy nhà sắc màu Haji Lane." },
      { t: "18:25", d: "Bay VN654 từ Changi, về TP.HCM 19:40." },
    ],
    images: [IMG.sentosa, IMG.domes, IMG.esplanade],
  },
];

const UNIVERSAL_SIGHTS = ["Universal Studios", "Gardens by the Bay", "Cloud Forest", "Công viên Sư Tử Biển", "Chùa Răng Phật", "Phố cổ Melaka"];

/** Điều kiện dùng cho phương án chưa có quy định cọc / huỷ riêng */
const ASK_POLICY: typeof POLICY = {
  book: ["VivaTrip gửi giá, mức cọc và hạn thanh toán theo từng ngày đi khi xác nhận chỗ"],
  cancel: ["Theo điều kiện hạng vé của hãng tàu, VivaTrip gửi bằng văn bản trước khi nhận cọc"],
  papers: [
    "Hộ chiếu bản gốc còn hạn trên 6 tháng tính từ ngày về",
    "Trẻ em đi cùng bố mẹ mang theo giấy khai sinh; đi cùng người thân cần giấy uỷ quyền",
    "Khách mang thai và trẻ sơ sinh: báo trước để VivaTrip kiểm tra quy định của hãng tàu",
    "Giờ cập cảng và điểm đến có thể đổi theo thời tiết và quyết định của hãng tàu",
  ],
};

export const OPTIONS: CruiseOption[] = [
  {
    slug: "genting-dream-thang-1",
    leg: "Singapore – Melaka",
    short: "Tháng 1",
    name: "Singapore – Universal Studios – Melaka",
    tagline: "Khởi động năm mới trên biển",
    ship: "Genting Dream",
    dates: "16/01 – 19/01/2027",
    from: "2027-01-16",
    to: "2027-01-19",
    duration: "4 ngày 3 đêm",
    gallery: [IMG.gentingPool, IMG.gentingDeck, IMG.genting2],
    start: "Sân bay Tân Sơn Nhất",
    route: ["TP.HCM", "Singapore", "Melaka", "Singapore", "TP.HCM"],
    air: "Vietnam Airlines",
    cover: IMG.genting,
    sights: UNIVERSAL_SIGHTS,
    highlights: ["2 đêm trên du thuyền 5 sao Genting Dream", "Trọn vẹn Universal Studios Singapore", "Melaka – Di sản Thế giới UNESCO"],
    cabins: GENTING_CABINS(32_999_000, 34_999_000),
    priceNotes: GENTING_NOTES,
    days: universalDays(["16/01", "17/01", "18/01", "19/01"]),
    includes: GENTING_IN,
    excludes: [...COMMON_EX, "Tiền bồi dưỡng hướng dẫn viên và tài xế địa phương: 140.000đ/khách/ngày"],
    visa: "Khách quốc tịch Việt Nam được miễn visa Singapore và Malaysia.",
  },
  {
    slug: "genting-dream-tet",
    leg: "Singapore – Melaka",
    short: "Tết Nguyên Đán",
    name: "Du xuân Đinh Mùi trên du thuyền 5 sao",
    tagline: "Mùng 2 – Mùng 5 Tết, bay Singapore Airlines",
    ship: "Genting Dream",
    dates: "07/02 – 10/02/2027",
    from: "2027-02-07",
    to: "2027-02-10",
    duration: "4 ngày 3 đêm",
    gallery: [IMG.gentingPool, IMG.gentingDeck, IMG.genting2],
    start: "Sân bay Tân Sơn Nhất",
    route: ["TP.HCM", "Singapore", "Melaka", "Singapore", "TP.HCM"],
    air: "Singapore Airlines",
    badge: "Tết 2027",
    cover: IMG.genting2,
    hero: IMG.marina,
    sights: ["Gardens by the Bay", "Singapore Oceanarium", "Nhạc nước Wings of Time", "Công viên Sư Tử Biển", "Chùa Răng Phật", "Phố cổ Melaka"],
    highlights: ["Khởi hành Mùng 2 Tết, lên tàu ngay ngày đầu", "Singapore Oceanarium và nhạc nước Wings of Time", "Bay Singapore Airlines khứ hồi"],
    cabins: GENTING_CABINS(34_999_000, 38_999_000),
    priceNotes: GENTING_NOTES,
    days: [
      {
        title: "TP.HCM – Singapore – Lên du thuyền Genting Dream",
        date: "07/02 · Mùng 2",
        meals: "Tối",
        items: [
          { t: "12:15", d: "Bay SQ177 từ Tân Sơn Nhất, đến Singapore 15:20." },
          { d: "Xe đưa đoàn ra cảng Marina Bay Cruise Centre làm thủ tục lên du thuyền Genting Dream." },
          { t: "20:00", d: "Tàu rời cảng đi Melaka. Ăn tối tự chọn và nghỉ đêm trên du thuyền." },
        ],
        images: [IMG.genting, IMG.gentingPool, IMG.marinaNight],
      },
      { ...MELAKA, date: "08/02 · Mùng 3" },
      {
        title: "Singapore – Gardens by the Bay – Wings of Time",
        date: "09/02 · Mùng 4",
        meals: "Sáng, trưa, tối",
        items: [
          { t: "07:00", d: "Tàu cập cảng Singapore, ăn sáng buffet và rời tàu." },
          { d: "Gardens by the Bay: siêu cây năng lượng mặt trời, nhà kính Flower Dome và thác nước 35 m trong Cloud Forest." },
          { d: "Singapore Oceanarium – thế giới đại dương sống động." },
          { d: "Tối xem nhạc nước Wings of Time bên bờ biển. Nghỉ đêm tại khách sạn 4 sao." },
        ],
        images: [IMG.cloud, IMG.gardensDay, IMG.oceanarium, IMG.wings],
      },
      {
        title: "Singapore – TP.HCM",
        date: "10/02 · Mùng 5",
        meals: "Sáng, trưa",
        items: [
          { d: "Công viên Sư Tử Biển, nhà hát Victoria, Toà nhà Quốc Hội và Esplanade – “Nhà hát Trái Sầu Riêng”." },
          { d: "Chùa Răng Phật – công trình tráng lệ giữa phố Chinatown." },
          { t: "17:30", d: "Bay SQ186 từ Changi, về TP.HCM 18:40." },
        ],
        images: [IMG.merlion, IMG.esplanade, IMG.marinaSunset],
      },
    ],
    includes: GENTING_IN,
    excludes: [...COMMON_EX, "Tiền bồi dưỡng hướng dẫn viên và tài xế địa phương: 140.000đ/khách/ngày"],
    visa: "Khách quốc tịch Việt Nam được miễn visa Singapore và Malaysia.",
  },
  {
    slug: "genting-dream-thang-3",
    leg: "Singapore – Melaka",
    short: "Tháng 3",
    name: "Singapore – Universal Studios – Melaka",
    tagline: "Khởi hành thứ Bảy, trở về thứ Ba",
    ship: "Genting Dream",
    dates: "20/03 – 23/03/2027",
    from: "2027-03-20",
    to: "2027-03-23",
    duration: "4 ngày 3 đêm",
    gallery: [IMG.gentingPool, IMG.gentingDeck, IMG.genting2],
    start: "Sân bay Tân Sơn Nhất",
    route: ["TP.HCM", "Singapore", "Melaka", "Singapore", "TP.HCM"],
    air: "Vietnam Airlines",
    cover: IMG.gardens,
    hero: IMG.marinaNight,
    sights: UNIVERSAL_SIGHTS,
    highlights: ["2 đêm trên du thuyền 5 sao Genting Dream", "Trọn vẹn Universal Studios Singapore", "Gardens by the Bay và Cloud Forest"],
    cabins: GENTING_CABINS(32_999_000, 34_999_000),
    priceNotes: GENTING_NOTES,
    days: universalDays(["20/03", "21/03", "22/03", "23/03"]),
    includes: GENTING_IN,
    excludes: [...COMMON_EX, "Tiền bồi dưỡng hướng dẫn viên và tài xế địa phương: 140.000đ/khách/ngày"],
    visa: "Khách quốc tịch Việt Nam được miễn visa Singapore và Malaysia.",
  },
  {
    slug: "star-voyager-hong-kong",
    leg: "Cam Ranh – Hong Kong",
    short: "Hong Kong",
    name: "Đồng Nai – Cam Ranh – Hong Kong – Thâm Quyến",
    tagline: "Lên tàu ngay tại Việt Nam, vượt biển tới Hong Kong",
    ship: "Star Voyager",
    dates: "19/03 – 24/03/2027",
    from: "2027-03-19",
    to: "2027-03-24",
    duration: "5 ngày 5 đêm",
    gallery: [IMG.voyager2, IMG.voyagerSuite, IMG.voyagerLobby],
    start: "Trung tâm TP.HCM, xe đưa ra cảng Phước An",
    route: ["TP.HCM", "Cảng Phước An", "Cam Ranh", "Hong Kong", "Thâm Quyến", "TP.HCM"],
    air: "Shenzhen Airlines (chiều về)",
    badge: "Duy nhất 1 chuyến",
    cover: IMG.voyager,
    hero: IMG.hkNight,
    flight: { ok: true, text: "Đã gồm vé máy bay chiều về" },
    sights: ["Vịnh Cam Ranh", "Thiền viện Chí Liên", "Đại lộ Ngôi Sao", "Chợ Quý Bà", "Tàu cao tốc Hong Kong – Thâm Quyến", "Làng văn hoá dân tộc"],
    highlights: ["Lên tàu tại Đồng Nai, không cần bay chiều đi", "3 đêm trên du thuyền 5 sao Star Voyager", "Hong Kong và Thâm Quyến, không ghé điểm mua sắm bắt buộc"],
    cabins: [
      { name: "Cabin trong", note: "Interior · ấm cúng, không cửa sổ", price: 25_999_000, single: 6_000_000 },
      { name: "Cabin cửa sổ biển", note: "Ocean View · cửa sổ nhìn ra biển", price: 26_999_000, single: 8_000_000 },
      { name: "Cabin ban công biển", note: "Ocean Balcony · ngắm biển riêng tư", price: 28_999_000, single: 10_000_000 },
    ],
    priceNotes: [
      "Giá cho 1 khách, ở 2 khách/cabin, đã gồm thuế phí",
      "Trẻ dưới 12 tuổi và khách thứ 3, thứ 4 ở chung cabin: 22.999.000đ (cabin ban công 25.999.000đ)",
      "Áp dụng cho khách từ 2 đến 69 tuổi",
    ],
    days: [
      {
        title: "TP.HCM – Cảng Phước An – Lên du thuyền Star Voyager",
        date: "19/03",
        meals: "Tối trên tàu",
        items: [
          { t: "09:00", d: "Tập trung tại trung tâm TP.HCM, khởi hành đi cảng Phước An (Đồng Nai)." },
          { d: "Làm thủ tục lên du thuyền Star Voyager, nhận cabin." },
          { t: "19:00", d: "Tàu rời cảng đi Cam Ranh. Ăn tối tại nhà hàng, nghỉ đêm trên biển." },
        ],
        images: [IMG.voyager],
      },
      {
        title: "Vịnh Cam Ranh",
        date: "20/03",
        meals: "3 bữa trên tàu",
        items: [
          { t: "10:00", d: "Tàu cập cảng Cam Ranh – một trong những cảng nước sâu tự nhiên đẹp nhất thế giới." },
          { d: "Tự do khám phá Cam Ranh, Nha Trang." },
          { t: "17:00", d: "Trở lại tàu. 19:00 tàu rời Việt Nam đi Hong Kong." },
        ],
        images: [IMG.beach],
      },
      {
        title: "Một ngày trọn vẹn trên biển",
        date: "21/03",
        meals: "3 bữa trên tàu",
        items: [
          { d: "Công viên nước, tường leo núi, lớp làm bánh, vẽ tranh, pha chế cocktail." },
          { d: "Thư giãn tại spa, thưởng thức đồ uống ở Sky Bar, Pool Bar (chi phí tự túc)." },
          { d: "Ẩm thực Á – Âu tại The Bistro, Silk Road, The Lido; tối xem biểu diễn tại nhà hát Zodiac." },
        ],
        images: [IMG.voyager2],
      },
      {
        title: "Hong Kong – Thiền viện Chí Liên – Đại lộ Ngôi Sao",
        date: "22/03",
        meals: "Sáng, trưa, tối",
        items: [
          { t: "11:00", d: "Tàu cập bến Ocean Terminal, Cửu Long. Làm thủ tục rời tàu." },
          { d: "Thiền viện Chí Liên với kiến trúc gỗ nhà Đường tinh xảo và khu vườn yên tĩnh." },
          { d: "Tản bộ bên cảng Victoria, Đại lộ Ngôi Sao; tự do mua sắm tại Chợ Quý Bà." },
          { d: "Ăn tối, nghỉ đêm tại khách sạn 4 sao ở Hong Kong." },
        ],
        images: [IMG.hkDay, IMG.chilin, IMG.stars, IMG.hkPeak],
      },
      {
        title: "Tàu cao tốc sang Thâm Quyến – TP.HCM",
        date: "23/03",
        meals: "Sáng, trưa, tối",
        items: [
          { d: "Trải nghiệm tàu cao tốc từ Hong Kong sang Thâm Quyến." },
          { d: "Làng văn hoá các dân tộc Trung Hoa, xem biểu diễn ca múa dân tộc." },
          { d: "Tham quan, mua sắm tại khu Đông Môn sầm uất." },
          { t: "23:45", d: "Bay ZH117 về TP.HCM, hạ cánh 01:30 ngày 24/03." },
        ],
        images: [IMG.shenzhen, IMG.shenzhenBay],
      },
    ],
    includes: [
      "Hải trình 4 ngày 3 đêm trên du thuyền Star Voyager từ Việt Nam đến Hong Kong, 2 khách/cabin",
      "Vé máy bay một chiều Thâm Quyến – TP.HCM, thuế và phí an ninh",
      "1 đêm khách sạn 4 sao tại Hong Kong, 2 khách/phòng",
      "Visa Hong Kong và visa Trung Quốc 144 giờ",
      "Các bữa ăn, giải trí tiêu chuẩn và tiền tip trên du thuyền",
      "Xe đón tiễn, vé tham quan Hong Kong và Thâm Quyến theo chương trình",
      "Hướng dẫn viên suốt tuyến",
      "Bảo hiểm du lịch nước ngoài, mức tối đa 1,2 tỷ đồng/khách/vụ",
    ],
    excludes: [...COMMON_EX, "Tiền bồi dưỡng hướng dẫn viên và tài xế địa phương: 180.000đ/khách/ngày"],
    visa: "Đã gồm visa Hong Kong và visa Trung Quốc 144 giờ. Nếu bị từ chối visa, khách chịu lệ phí 3.000.000đ.",
  },
  {
    slug: "navigator-of-the-seas",
    leg: "Penang – Langkawi – Phuket",
    short: "Navigator",
    name: "Singapore – Penang – Langkawi – Phuket",
    tagline: "3 điểm đến, 2 quốc gia, một lần xếp hành lý",
    ship: "Navigator of the Seas",
    dates: "23/01 và 21/03/2027",
    from: "2027-01-23",
    to: "2027-01-28",
    duration: "6 ngày 5 đêm",
    gallery: [IMG.navPool, IMG.navCabin, IMG.navTop],
    city: "Singapore",
    start: "Cảng Marina Bay Cruise Centre",
    route: ["Singapore", "Penang", "Langkawi", "Phuket", "Singapore"],
    air: "Chưa gồm vé máy bay",
    badge: "Mới",
    cover: IMG.navSail,
    hero: IMG.navHero,
    flight: { ok: false, text: "Chưa gồm vé máy bay" },
    sights: ["Phố cổ George Town, Penang", "Langkawi", "Phuket"],
    highlights: ["5 đêm trên du thuyền Royal Caribbean", "Penang, Langkawi (Malaysia) và Phuket (Thái Lan)", "Máng trượt nước, lướt sóng FlowRider, biểu diễn trượt băng"],
    cabins: [
      { name: "Khởi hành 23/01/2027", note: "Thứ Bảy · về Singapore 28/01", price: 22_428_000 },
      { name: "Khởi hành 21/03/2027", note: "Chủ nhật · về Singapore 26/03", price: 24_828_000 },
    ],
    priceTitle: "Chọn ngày khởi hành",
    priceNotes: ["Giá từ, cho hạng cabin thấp nhất; cabin cửa sổ biển và ban công VivaTrip báo giá riêng", "Giá và chỗ cần xác nhận lại với hãng tàu tại thời điểm đặt"],
    days: [
      {
        title: "Singapore – Lên du thuyền Navigator of the Seas",
        meals: "Tối trên tàu",
        items: [
          { d: "Có mặt tại cảng Marina Bay Cruise Centre làm thủ tục lên tàu, nhận cabin. Nên đến Singapore từ hôm trước hoặc bay chuyến sớm nhất trong ngày." },
          { t: "16:00", d: "Tàu rời cảng, ngắm Singapore lùi dần từ boong tàu." },
          { d: "Ăn tối tại nhà hàng, xem biểu diễn và nghỉ đêm trên biển." },
        ],
        images: [IMG.navSail, IMG.marinaSunset, IMG.merlion],
      },
      {
        title: "Penang – Phố cổ George Town",
        meals: "3 bữa trên tàu",
        items: [
          { d: "Buổi sáng thư giãn trên biển: hồ bơi, máng trượt nước, lớp học và trò chơi trên tàu." },
          { t: "14:30", d: "Tàu đến Penang (Malaysia), khách tự do lên bờ." },
          { d: "Gợi ý: dạo phố cổ George Town – Di sản Thế giới UNESCO, tìm tranh tường trên phố Armenian, viếng chùa Cực Lạc Kek Lok Si và thử ẩm thực đường phố." },
          { t: "21:00", d: "Tàu rời Penang đi Langkawi." },
        ],
        images: [IMG.kekLokSi, IMG.navPool2, IMG.navDeck],
      },
      {
        title: "Langkawi – Đảo Đại Bàng",
        meals: "3 bữa trên tàu",
        items: [
          { t: "08:00", d: "Tàu đến Langkawi (Malaysia), khách tự do lên bờ." },
          { d: "Gợi ý: đi cáp treo lên núi Mat Cincang, bước trên cầu treo cong Langkawi Sky Bridge giữa mây núi." },
          { d: "Chụp hình tại Quảng trường Đại Bàng hoặc tắm biển Pantai Cenang." },
          { t: "18:00", d: "Tàu rời Langkawi đi Phuket." },
        ],
        images: [IMG.navSea],
      },
      {
        title: "Phuket – Thiên đường biển Thái Lan",
        meals: "3 bữa trên tàu",
        items: [
          { t: "07:00", d: "Tàu thả neo ngoài khơi Phuket, khách vào bờ bằng tàu nhỏ của hãng." },
          { d: "Gợi ý: tắm biển Patong, dạo phố cổ Phuket với những dãy nhà sắc màu, viếng chùa Wat Chalong." },
          { t: "20:00", d: "Tàu rời Phuket, bắt đầu chặng về Singapore." },
        ],
        images: [IMG.navNight],
      },
      {
        title: "Một ngày trọn vẹn trên biển",
        meals: "3 bữa trên tàu",
        items: [
          { d: "Hai máng trượt nước The Blaster và Riptide, sân lướt sóng FlowRider, tường leo núi." },
          { d: "Xem trượt băng nghệ thuật tại Studio B, nhạc kịch tại nhà hát Royal Theater." },
          { d: "Khu nước Splashaway Bay cho trẻ nhỏ; spa, quầy bar và nhà hàng đặc sản (chi phí tự túc)." },
        ],
        images: [IMG.navSlide, IMG.navSlide2, IMG.navTube],
      },
      {
        title: "Về đến Singapore",
        meals: "Sáng trên tàu",
        items: [
          { t: "07:00", d: "Tàu cập cảng Singapore, ăn sáng và làm thủ tục rời tàu." },
          { d: "Tự do tham quan Singapore hoặc ra sân bay. Nên chọn chuyến bay từ buổi trưa trở đi." },
        ],
        images: [IMG.marina, IMG.gardensDay, IMG.esplanade],
      },
    ],
    includes: [
      "5 đêm trên du thuyền Navigator of the Seas, 2 khách/cabin",
      "Các bữa ăn tại nhà hàng chính và buffet trên tàu",
      "Hồ bơi, máng trượt nước, biểu diễn và hoạt động tiêu chuẩn trên tàu",
    ],
    excludes: [
      "Vé máy bay đến và về từ Singapore, xe đưa đón, khách sạn trước và sau chuyến tàu",
      "Tiền phục vụ thuyền viên theo mức của hãng tàu",
      "Tham quan trên bờ tại Penang, Langkawi, Phuket",
      "Nhà hàng đặc sản, đồ uống có cồn và nước ngọt, wifi, spa",
      "Bảo hiểm du lịch, hộ chiếu và chi phí cá nhân",
      "Thuế và phí cảng: VivaTrip ghi rõ trong báo giá",
    ],
    visa: "Khách quốc tịch Việt Nam được miễn visa Singapore, Malaysia và Thái Lan khi đi du lịch ngắn ngày.",
    policy: ASK_POLICY,
  },
  {
    slug: "genting-dream-penang",
    leg: "Singapore – Penang – Melaka",
    short: "Penang – Melaka",
    name: "Singapore – Penang – Melaka",
    tagline: "3 đêm trên tàu, 2 thành phố di sản UNESCO",
    ship: "Genting Dream",
    dates: "Khởi hành theo lịch tàu",
    from: "",
    to: "",
    duration: "5 ngày 4 đêm",
    gallery: [IMG.gentingPool, IMG.gentingDeck, IMG.gentingShow],
    start: "Sân bay Tân Sơn Nhất",
    route: ["TP.HCM", "Singapore", "Penang", "Melaka", "Singapore", "TP.HCM"],
    air: "Vietnam Airlines",
    badge: "Mới",
    cover: IMG.penangArt,
    hero: IMG.genting,
    sights: ["Gardens by the Bay", "Chùa Răng Phật", "Công viên Sư Tử Biển", "Phố cổ George Town, Penang", "Tranh tường Penang", "Thuyền trên sông Melaka", "Phố Jonker"],
    highlights: ["3 đêm trên du thuyền 5 sao Genting Dream", "Phố cổ George Town và tranh tường Penang", "Đi thuyền trên sông Melaka, dạo phố Jonker"],
    cabins: [
      { name: "Cabin trong", note: "Interior · ấm cúng, không cửa sổ" },
      { name: "Cabin cửa sổ biển", note: "Ocean View · cửa sổ nhìn ra biển" },
      { name: "Cabin ban công biển", note: "Ocean Balcony · ngắm biển riêng tư" },
    ],
    priceNotes: ["Giá theo ngày khởi hành và hạng cabin, VivaTrip báo khi xác nhận chỗ"],
    days: [
      {
        title: "TP.HCM – Singapore",
        meals: "Trưa, tối",
        items: [
          { t: "06:00", d: "Có mặt tại sân bay Tân Sơn Nhất. Chuyến bay dự kiến VN651 cất cánh 08:55, đến Singapore 12:10." },
          { d: "Ăn trưa tại nhà hàng địa phương, tham quan Gardens by the Bay với những Siêu cây khổng lồ toả sáng về đêm." },
          { d: "Chùa Răng Phật theo phong cách kiến trúc thời Đường, đồng thời là bảo tàng nghệ thuật Phật giáo." },
          { d: "Ăn tối, nhận phòng khách sạn, nghỉ đêm tại Singapore." },
        ],
        images: [IMG.gardensDay, IMG.toothTemple, IMG.marinaSunset],
      },
      {
        title: "Singapore – Lên du thuyền Genting Dream",
        meals: "Sáng, trưa, tối",
        items: [
          { t: "08:00", d: "Ăn sáng, trả phòng. Chụp hình tại Công viên Sư Tử Biển, Toà nhà Quốc Hội, nhà hát Victoria và Esplanade – “Nhà hát Trái Sầu Riêng”." },
          { t: "10:00", d: "Ra cảng Marina Bay Cruise Centre làm thủ tục lên du thuyền Genting Dream." },
          { t: "13:00", d: "Tàu rời bến. Tự do khám phá các tiện ích trên tàu." },
          { d: "Ăn tối, xem biểu diễn tại nhà hát lớn, nghỉ đêm trên biển." },
        ],
        images: [IMG.merlion, IMG.gentingPool, IMG.gentingShow],
      },
      {
        title: "Penang – Phố cổ George Town",
        meals: "Sáng, trưa, tối",
        items: [
          { t: "10:00", d: "Tàu cập cảng Swettenham, Penang. 10:30 xe đón đoàn tham quan." },
          { d: "Phố cổ George Town – Di sản Thế giới UNESCO, kiến trúc giao thoa Đông và Tây." },
          { d: "Đường Kapitan Keling – “Con đường Hoà Thuận”: nhà thờ Thánh George, chùa Quan Âm, đền Sri Mahamariamman và thánh đường Kapitan Keling. Ăn trưa tại nhà hàng địa phương." },
          { d: "Khu Street Art với những bức tranh tường nổi tiếng." },
          { t: "15:30", d: "Trở lại tàu. 17:00 tàu rời Penang. Tối dự tiệc Formal Night (trang phục sang trọng hoặc truyền thống)." },
        ],
        images: [IMG.penangArt, IMG.penangTown],
      },
      {
        title: "Melaka – Di sản Thế giới UNESCO",
        meals: "Sáng, trưa, tối",
        items: [
          { t: "08:00", d: "Tàu cập cảng Melaka (Malaysia), hướng dẫn viên đưa đoàn vào trung tâm." },
          { d: "Đi thuyền trên sông Melaka (đã bao gồm), Quảng trường Đỏ với toà thị chính cổ Stadthuys và nhà thờ Christ Church, pháo đài A Famosa." },
          { d: "Dạo phố Jonker, tự do thưởng thức Nyonya Laksa, cá nấu cay Asam Pedas, cơm Nasi Lemak." },
          { t: "17:00", d: "Trở lại tàu, vui chơi tại công viên nước 6 đường trượt, zipline, mini-golf, bowling." },
          { t: "20:00", d: "Tàu rời Melaka. Ăn tối, xem biểu diễn, nghỉ đêm trên du thuyền." },
        ],
        images: [IMG.melakaRiver, IMG.dutch, IMG.jonker],
      },
      {
        title: "Singapore – TP.HCM",
        meals: "Sáng, trưa",
        items: [
          { d: "Ăn sáng, ăn trưa và mua sắm tại cửa hàng miễn thuế trên tàu." },
          { t: "15:00", d: "Tàu cập cảng Singapore, xe đón đoàn ra sân bay." },
          { t: "20:45", d: "Chuyến bay dự kiến VN656, về TP.HCM 22:00." },
        ],
        images: [IMG.gentingDeck, IMG.marina, IMG.esplanade],
      },
    ],
    includes: [
      "Vé máy bay khứ hồi TP.HCM – Singapore theo chương trình",
      "Hải trình 3 đêm trên du thuyền Genting Dream, 2 khách/cabin",
      "1 đêm khách sạn tại Singapore, 2 khách/phòng",
      "Các bữa ăn theo chương trình",
      "Xe đón tiễn và hướng dẫn viên theo chương trình",
      "Vé đi thuyền trên sông Melaka",
    ],
    excludes: ["Hộ chiếu và chi phí cá nhân", "Các dịch vụ không ghi trong chương trình: VivaTrip nêu rõ trong báo giá"],
    visa: "Khách quốc tịch Việt Nam được miễn visa Singapore và Malaysia.",
    policy: ASK_POLICY,
  },
];

/**
 * LỊCH KHỞI HÀNH. "chot" = đã có chương trình và giá; "tau" = hãng tàu có chuyến ghé Melaka đúng dịp này,
 * giá vé máy bay và chỗ cần VivaTrip xác nhận. Ngày ghi là ngày bay từ TP.HCM (thứ Bảy, lên tàu Chủ nhật);
 * riêng Navigator of the Seas là ngày lên tàu tại Singapore.
 * Nguồn ngày tàu: lịch công bố của hãng (01–11/04) và lịch đại lý (25/04) — đối chiếu lại trước khi nhận cọc.
 */
export interface Departure {
  date: string;
  back: string;
  option: string;
  state: "chot" | "tau";
  /** Giá riêng của ngày này: tên dòng trong cabins của phương án */
  cabin?: string;
}
export const DEPARTURES: Departure[] = [
  { date: "2027-01-09", back: "2027-01-12", option: "genting-dream-thang-1", state: "tau" },
  { date: "2027-01-16", back: "2027-01-19", option: "genting-dream-thang-1", state: "chot" },
  { date: "2027-01-23", back: "2027-01-26", option: "genting-dream-thang-1", state: "tau" },
  { date: "2027-01-23", back: "2027-01-28", option: "navigator-of-the-seas", state: "tau", cabin: "Khởi hành 23/01/2027" },
  { date: "2027-02-07", back: "2027-02-10", option: "genting-dream-tet", state: "chot" },
  { date: "2027-02-13", back: "2027-02-16", option: "genting-dream-thang-1", state: "tau" },
  { date: "2027-02-20", back: "2027-02-23", option: "genting-dream-thang-1", state: "tau" },
  { date: "2027-03-06", back: "2027-03-09", option: "genting-dream-thang-3", state: "tau" },
  { date: "2027-03-13", back: "2027-03-16", option: "genting-dream-thang-3", state: "tau" },
  { date: "2027-03-19", back: "2027-03-24", option: "star-voyager-hong-kong", state: "chot" },
  { date: "2027-03-20", back: "2027-03-23", option: "genting-dream-thang-3", state: "chot" },
  { date: "2027-03-21", back: "2027-03-26", option: "navigator-of-the-seas", state: "tau", cabin: "Khởi hành 21/03/2027" },
  { date: "2027-04-03", back: "2027-04-06", option: "genting-dream-thang-3", state: "tau" },
  { date: "2027-04-10", back: "2027-04-13", option: "genting-dream-thang-3", state: "tau" },
  { date: "2027-04-24", back: "2027-04-27", option: "genting-dream-thang-3", state: "tau" },
];
/** Tháng hiện trên lịch (kể cả tháng chưa có chuyến ghé Melaka) */
export const MONTHS = ["2027-01", "2027-02", "2027-03", "2027-04", "2027-05"];
/** Tháng khách được chọn ở trang chính */
export const PICK_MONTHS = Array.from({ length: 10 }, (_, i) => `2027-${String(i + 1).padStart(2, "0")}`);

export const POLICY = {
  book: ["Đặt cọc 50% khi đăng ký (không hoàn lại)", "Thanh toán đủ trước ngày khởi hành 25 ngày"],
  cancel: ["Huỷ sau khi đăng ký: mất tiền cọc", "Huỷ trước ngày đi dưới 20 ngày làm việc: phí 90% giá tour", "Huỷ sát ngày đi: phí 100% giá tour"],
  papers: [
    "Hộ chiếu bản gốc còn hạn trên 6 tháng tính từ ngày về, còn ít nhất 2 trang trắng liền nhau",
    "Khách dưới 21 tuổi đi cùng bố mẹ mang bản gốc giấy khai sinh; đi cùng người thân cần giấy uỷ quyền",
    "Khách từ 70 tuổi cần giấy xác nhận sức khoẻ và người thân dưới 60 tuổi đi cùng",
    "Không nhận khách mang thai từ 5 tháng trở lên",
    "Lịch trình có thể đổi theo chuyến bay và hải trình của tàu, xác nhận chính thức trước ngày đi 2–3 ngày",
  ],
};

export const vndK = (n: number) => `${new Intl.NumberFormat("vi-VN").format(n)}đ`;
/** Giá thấp nhất; null khi phương án chưa có giá */
export const minPrice = (o: CruiseOption): number | null => {
  const p = o.cabins.flatMap((c) => (c.price ? [c.price] : []));
  return p.length ? Math.min(...p) : null;
};
export const cityOf = (o: CruiseOption) => o.city ?? "TP.HCM";
export const optionOf = (slug: string) => OPTIONS.find((o) => o.slug === slug) ?? null;
/** Bỏ các ngày đã qua (giờ Việt Nam) */
export const upcomingDepartures = (today: string) => DEPARTURES.filter((d) => d.date > today);
export const flightOf = (o: CruiseOption) => o.flight ?? { ok: true, text: "Đã gồm vé máy bay khứ hồi" };

/** 1 tour trong 1 tháng. deps rỗng = tour tham khảo chưa có ngày đi cố định */
export interface MonthTour {
  o: CruiseOption;
  deps: Departure[];
  price: number | null;
  /** Tháng này chỉ có ngày dự kiến: giá lấy theo chuyến mẫu, cần xác nhận lại */
  ref: boolean;
}
/** Các tour đi trong tháng m ("2027-03"): tour có ngày trước, theo thứ tự ngày; tour chưa có ngày xếp cuối, tháng nào cũng hiện. */
export function toursOfMonth(m: string, options: CruiseOption[], today: string): MonthTour[] {
  const deps = upcomingDepartures(today).filter((d) => d.date.startsWith(m));
  const out = options.flatMap((o): MonthTour[] => {
    const mine = deps.filter((d) => d.option === o.slug);
    if (!mine.length && DEPARTURES.some((d) => d.option === o.slug)) return [];
    const rows = mine.flatMap((d) => (d.cabin ? o.cabins.filter((c) => c.name === d.cabin) : []));
    const price = rows.length ? minPrice({ ...o, cabins: rows }) : minPrice(o);
    return [{ o, deps: mine, price, ref: mine.length > 0 && !o.policy && mine.every((d) => d.state === "tau") }];
  });
  return out.sort((a, b) => (a.deps[0]?.date ?? "9").localeCompare(b.deps[0]?.date ?? "9"));
}
