/**
 * LỊCH TRÌNH TÀU CAO CẤP — trang gửi khách (/lt/tau-cao-cap, link khách: baogia.vivatrip.vn/tau-cao-cap).
 * Nội dung tĩnh: các phương án + lịch khởi hành. Sửa ngày / chữ: sửa ngay trong file này.
 * NGÀY + GIÁ TỪNG THÁNG: Admin xếp ở /admin/gia-tau và ghi đè file này (lib/cruise-plan.ts). Trang khách phải lấy tour qua getPlan() + toursOfMonth().
 * Ảnh nằm ở public/tau/<tên>.webp (bản nhỏ <tên>_t.webp).
 */
export const HOTLINE = "0942988699";

export interface CruiseImage {
  src: string;
  alt: string;
  /** Cắt từ ảnh ghép, chỉ nét khi hiện nhỏ (≤190px): không làm ảnh lớn, ảnh bìa */
  small?: true;
}
const sm = (name: string, alt: string): CruiseImage => ({ ...im(name, alt), small: true });
const im = (name: string, alt: string): CruiseImage => ({ src: `/tau/${name}.webp`, alt });
export const thumb = (i: CruiseImage) => i.src.replace(/\.(webp|jpg)$/, "_t.$1");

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
  hkJunk: im("hk-thuyen-buom", "Thuyền buồm đỏ trên vịnh Victoria, Hong Kong"),
  szCivic: im("tham-quyen-trung-tam", "Shenzhen Civic Center, Thâm Quyến"),
  ponagar: sm("thap-ba-ponagar", "Tháp Bà Ponagar, Nha Trang"),
  stoneChurch: sm("nha-tho-nui", "Nhà thờ Núi, Nha Trang"),
  honChong: sm("hon-chong", "Hòn Chồng, Nha Trang"),
  voyagerZip: sm("star-voyager-zipline", "Đu dây zipline trên du thuyền Star Voyager"),
  voyagerDining: sm("star-voyager-nha-hang", "Nhà hàng trên du thuyền Star Voyager"),
  hkStatue: sm("hk-tuong-ngoi-sao", "Tượng nữ thần điện ảnh tại Đại lộ Ngôi Sao, Hong Kong"),
  hkVictoriaPeak: sm("hk-dinh-thai-binh", "Đỉnh núi Thái Bình, Hong Kong"),
  windowWorld: sm("cua-so-the-gioi", "Công viên Cửa Sổ Thế Giới, Thâm Quyến"),
  canton: sm("thap-quang-chau", "Tháp truyền hình Quảng Châu"),
  shamian: sm("sa-dien", "Khu phố châu Âu Sa Diện, Quảng Châu"),
  snArt: im("star-navigator-bia", "Du thuyền Star Navigator"),
  snSail: sm("star-navigator-ra-khoi", "Star Navigator trên biển"),
  snPool: sm("star-navigator-ho-boi", "Hồ bơi trên du thuyền Star Navigator"),
  snAft: im("star-navigator-boong-sau", "Hồ bơi boong sau, Star Navigator"),
  snLobby: sm("star-navigator-sanh", "Sảnh chính Star Navigator"),
  snPalm: im("star-navigator-palm-court", "Palm Court Bar trên Star Navigator"),
  lantern: im("shifen-den-troi", "Thả đèn trời tại phố cổ Shifen, Đài Loan"),
  shifen: im("shifen-duong-tau", "Đường tàu giữa phố cổ Shifen (Thập Phần)"),
  colorHouses: im("nha-mau-keelung", "Dãy nhà sắc màu Zhengbin, Keelung"),
  taoyuan: im("cho-dem-dao-vien", "Chợ đêm Đào Viên, Đài Loan"),
  taipei: im("taipei-toan-canh", "Toàn cảnh Đài Bắc và tháp Taipei 101"),
  taipei101: im("taipei-101", "Tháp Taipei 101"),
  jejuPeak: sm("jeju-seongsan", "Đỉnh Seongsan Ilchulbong, đảo Jeju"),
  jejuVillage: sm("jeju-lang-co", "Làng dân gian trên đảo Jeju"),
  kagoAqua: sm("kagoshima-thuy-cung", "Thuỷ cung thành phố Kagoshima"),
  sakurajima: sm("kagoshima-sakurajima", "Kagoshima và núi lửa Sakurajima"),
  naminoue: im("den-naminoue", "Đền Naminoue, Naha"),
  umikaji: im("umikaji", "Umikaji Terrace, Okinawa"),
  kokusai: sm("naha-kokusai", "Phố Kokusai Dori, Naha"),
  ishigaki: im("cho-ishigaki", "Chợ Ishigaki"),
  monkeys: im("khi-soc-yaima", "Khỉ sóc tại làng văn hoá Ishigaki Yaima"),
  irabu: im("cau-irabu", "Cầu Irabu, Miyakojima"),
  maehama: im("maehama", "Bãi biển Maehama, Miyakojima"),
  miyako: im("miyakojima", "Biển xanh Miyakojima, Nhật Bản"),
  glacier: im("glacier-bay", "Ngắm sông băng tại Vườn quốc gia Glacier Bay, Alaska"),
  glacierPeaks: sm("glacier-nui", "Núi tuyết và mặt nước Glacier Bay"),
  glacierDeck: sm("glacier-boong", "Boong tàu giữa vịnh sông băng"),
  seattle: sm("seattle", "Bến cảng Seattle"),
  rpDeck: sm("royal-princess-boong", "Boong tàu Royal Princess lên đèn"),
  rpWalk: sm("royal-princess-seawalk", "SeaWalk, lối đi sàn kính trên biển"),
  rpMovie: sm("royal-princess-rap-phim", "Rạp phim ngoài trời Movies Under the Stars"),
  rpFountain: sm("royal-princess-nhac-nuoc", "Nhạc nước bên hồ bơi Royal Princess"),
  rpShow: sm("royal-princess-bieu-dien", "Biểu diễn tại nhà hát Princess Theater"),
  juneauTram: sm("juneau-cap-treo", "Cáp treo Goldbelt Tram, Juneau"),
  juneauWhale: sm("juneau-ca-voi", "Tượng cá voi Tahku, Juneau"),
  skagway: sm("skagway", "Thị trấn Skagway, Alaska"),
  skagway2: sm("skagway-pho", "Phố cổ Skagway dưới chân núi tuyết"),
  daysOf98: sm("skagway-show", "The Days of ’98 Show, Skagway"),
  rpFood: sm("royal-princess-bep", "Đầu bếp trên du thuyền Royal Princess"),
  ketchikan: sm("ketchikan", "Cổng chào Ketchikan, Alaska"),
  creek: sm("ketchikan-creek", "Creek Street, Ketchikan"),
  victoria: sm("victoria-canada", "Cảng Victoria, Canada"),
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
  /** Khởi hành được từ nhiều nơi, VD "TP.HCM hoặc Hà Nội" (vẫn là tour trọn gói có vé máy bay) */
  depart?: string;
  /** Tour chưa có ngày: các tháng hiện sẵn trong lịch mẫu (không ghi = mọi tháng) */
  season?: number[];
  /** Chặng hiện trên lịch khởi hành */
  leg: string;
  /** Cùng lịch trình với tour khác, chỉ khác ngày mẫu: không hiện 2 lần trong kho tour của Admin */
  sameAs?: string;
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

/** Tour chưa có giá: Admin tự điền ở /admin/gia-tau */
const ASK_CABINS: CabinPrice[] = [
  { name: "Cabin trong", note: "Interior · ấm cúng, không cửa sổ" },
  { name: "Cabin cửa sổ biển", note: "Ocean View · cửa sổ nhìn ra biển" },
  { name: "Cabin ban công biển", note: "Ocean Balcony · ngắm biển riêng tư" },
];
const ASK_NOTES = ["Giá theo ngày khởi hành và hạng cabin, VivaTrip báo khi xác nhận chỗ"];
const ASK_EX = ["Hộ chiếu và chi phí cá nhân", "Các dịch vụ không ghi trong chương trình: VivaTrip nêu rõ trong báo giá"];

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
    hero: IMG.marinaSunset,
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
    sameAs: "genting-dream-thang-1",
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
    hero: IMG.gardensDay,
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
    hero: IMG.hkDay,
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
      { name: "Hạng cabin thấp nhất", note: "Giá vé tàu thấp nhất của chuyến", price: 22_428_000 },
      { name: "Cabin cửa sổ biển", note: "Ocean View · cửa sổ nhìn ra biển" },
      { name: "Cabin ban công biển", note: "Ocean Balcony · ngắm biển riêng tư" },
    ],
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
  {
    slug: "star-voyager-quang-chau",
    leg: "Nha Trang – Hong Kong – Quảng Châu",
    short: "Quảng Châu",
    name: "Nha Trang – Hong Kong – Thâm Quyến – Quảng Châu",
    tagline: "Lên tàu tại Đồng Nai, đi qua 3 thành phố lớn",
    ship: "Star Voyager",
    dates: "Khởi hành theo lịch tàu",
    from: "",
    to: "",
    season: [5, 6, 7, 8, 9, 10],
    duration: "7 ngày 6 đêm",
    gallery: [IMG.voyager2, IMG.voyagerSuite, IMG.voyagerLobby],
    start: "Trung tâm TP.HCM, xe đưa ra cảng Đồng Nai",
    route: ["TP.HCM", "Cam Ranh", "Hong Kong", "Thâm Quyến", "Quảng Châu", "TP.HCM"],
    air: "Vietjet Air (chiều về, dự kiến)",
    badge: "Mới",
    cover: IMG.hkJunk,
    flight: { ok: true, text: "Đã gồm vé máy bay chiều về" },
    sights: ["Tháp Bà Ponagar", "Hòn Chồng", "Đại lộ Ngôi Sao", "Đỉnh núi Thái Bình", "Cửa Sổ Thế Giới", "Tháp Quảng Châu", "Phố Bắc Kinh"],
    highlights: ["Lên tàu tại Đồng Nai, không cần bay chiều đi", "3 đêm trên du thuyền 5 sao Star Voyager", "Hong Kong, Thâm Quyến, Quảng Châu trong một chuyến"],
    cabins: ASK_CABINS,
    priceNotes: ASK_NOTES,
    days: [
      {
        title: "TP.HCM – Lên du thuyền Star Voyager",
        meals: "Trưa, tối",
        items: [
          { t: "10:00", d: "Xe đón tại điểm hẹn trung tâm TP.HCM, đi cảng Đồng Nai." },
          { d: "Làm thủ tục lên tàu, ăn trưa và ăn tối trên du thuyền." },
          { t: "19:00", d: "Tàu rời cảng. Xem biểu diễn tại nhà hát lớn, nghỉ đêm trên tàu." },
        ],
        images: [IMG.voyager],
      },
      {
        title: "Cam Ranh – Nha Trang",
        meals: "Sáng, trưa, tối",
        items: [
          { t: "11:00", d: "Tàu cập cảng Cam Ranh, xe đưa đoàn về Nha Trang (khoảng 45 phút), ăn trưa tại nhà hàng địa phương." },
          { d: "Tháp Bà Ponagar, quần thể đền tháp Chăm xây từ thế kỷ VIII–XIII." },
          { d: "Nhà thờ Núi bằng đá theo phong cách Gothic, và Hòn Chồng nhìn ra vịnh Nha Trang." },
          { d: "Mua đặc sản tại Chợ Đầm nếu còn thời gian." },
          { t: "17:30", d: "Xe đưa đoàn về cảng, ăn tối trên tàu. 21:00 tàu khởi hành đi Hong Kong." },
        ],
        images: [IMG.ponagar, IMG.stoneChurch, IMG.honChong],
      },
      {
        title: "Một ngày trọn vẹn trên biển",
        meals: "Sáng, trưa, tối",
        items: [
          { d: "Hồ bơi, công viên nước và các hoạt động thể thao trên boong." },
          { d: "Phòng trải nghiệm ESC với trò chơi thực tế ảo." },
          { d: "Lớp nhảy, gameshow, làm đồ thủ công; trẻ em có câu lạc bộ riêng Little Dreamers Club." },
          { d: "Ăn tối và xem biểu diễn tại nhà hát lớn." },
        ],
        images: [IMG.voyager2, IMG.voyagerZip, IMG.voyagerDining, IMG.voyagerLobby],
      },
      {
        title: "Hong Kong – Đại lộ Ngôi Sao – Đỉnh Thái Bình",
        meals: "Sáng, trưa, tối",
        items: [
          { d: "Ăn sáng, ăn trưa trên tàu và làm thủ tục trả cabin." },
          { t: "14:00", d: "Tàu cập cảng Hong Kong, xe đón đoàn đi Đại lộ Ngôi Sao bên vịnh Victoria." },
          { d: "Đỉnh núi Thái Bình cao 552 m, điểm ngắm toàn cảnh thành phố. Ghé cửa hàng vàng bạc phong thuỷ." },
          { d: "Ăn tối, tự do dạo Mong Kok, Chợ Quý Bà. Nghỉ đêm tại Hong Kong." },
        ],
        images: [IMG.hkJunk, IMG.hkStatue, IMG.hkVictoriaPeak, IMG.hkPeak],
      },
      {
        title: "Hong Kong – Thâm Quyến",
        meals: "Sáng, trưa, tối",
        items: [
          { d: "Ăn sáng kiểu Hong Kong cùng trà sữa, sang Thâm Quyến qua cửa khẩu Liên Đường (Liantang)." },
          { d: "Công viên Cửa Sổ Thế Giới, nơi tái hiện hơn 130 kỳ quan và công trình nổi tiếng." },
          { d: "Chụp hình bên ngoài Shenzhen Civic Center. Ghé cửa hàng thuốc Đông y và cửa hàng đá quý, trang sức." },
          { d: "Ăn tối, tự do mua sắm tại phố đi bộ Đông Môn. Nghỉ đêm tại Thâm Quyến." },
        ],
        images: [IMG.szCivic, IMG.windowWorld, IMG.shenzhenBay, IMG.shenzhen],
      },
      {
        title: "Thâm Quyến – Quảng Châu",
        meals: "Sáng, trưa, tối",
        items: [
          { d: "Ăn sáng, trả phòng, đi Quảng Châu và ăn trưa tại nhà hàng địa phương." },
          { d: "Chụp hình bên ngoài tháp truyền hình Quảng Châu; dạo khu phố châu Âu Sa Diện." },
          { d: "Tự do mua sắm tại phố Bắc Kinh. Ăn tối buffet nướng và lẩu." },
          { t: "21:00", d: "Xe đưa đoàn ra sân bay Quảng Châu làm thủ tục về TP.HCM." },
        ],
        images: [IMG.canton, IMG.shamian],
      },
      {
        title: "Quảng Châu – TP.HCM",
        meals: "Chuyến bay đêm",
        items: [{ t: "02:30", d: "Chuyến bay dự kiến VJ3909, về đến TP.HCM 04:10. Kết thúc chuyến đi." }],
        images: [],
      },
    ],
    includes: [
      "Xe từ TP.HCM ra cảng Đồng Nai",
      "Hải trình 3 đêm trên du thuyền Star Voyager, 2 khách/cabin",
      "1 đêm khách sạn tại Hong Kong và 1 đêm tại Thâm Quyến, 2 khách/phòng",
      "Vé máy bay Quảng Châu – TP.HCM",
      "Các bữa ăn, xe và hướng dẫn viên theo chương trình",
    ],
    excludes: ASK_EX,
    visa: "Hành trình qua Hong Kong và Trung Quốc: khách quốc tịch Việt Nam cần visa. VivaTrip báo hồ sơ và chi phí khi xác nhận chỗ.",
    policy: ASK_POLICY,
  },
  {
    slug: "star-navigator-han-nhat",
    leg: "Đài Loan – Jeju – Nhật Bản",
    short: "Đài – Hàn – Nhật",
    name: "Đài Loan – Hàn Quốc – Nhật Bản",
    tagline: "Một chuyến đi, 3 quốc gia và vùng lãnh thổ",
    ship: "Star Navigator",
    dates: "Khởi hành theo lịch tàu",
    from: "",
    to: "",
    season: [5, 6, 7, 8, 9, 10],
    duration: "8 ngày 7 đêm",
    gallery: [IMG.snAft, IMG.snPalm, IMG.snArt],
    start: "Sân bay Tân Sơn Nhất hoặc Nội Bài",
    depart: "TP.HCM hoặc Hà Nội",
    route: ["Việt Nam", "Đài Bắc", "Jeju", "Kagoshima", "Naha", "Đài Bắc", "Việt Nam"],
    air: "China Airlines (dự kiến)",
    badge: "Mới",
    cover: IMG.snArt,
    sights: ["Phố cổ Shifen", "Làng sắc màu Keelung", "Đỉnh Seongsan Ilchulbong", "Thuỷ cung Kagoshima", "Đền Naminoue", "Umikaji Terrace", "Taipei 101"],
    highlights: ["5 đêm trên du thuyền 5 sao Star Navigator", "Đảo Jeju, Kagoshima và Naha trong một hải trình", "Thả đèn trời Shifen, học làm bánh dứa Đài Loan"],
    cabins: ASK_CABINS,
    priceNotes: ASK_NOTES,
    days: [
      {
        title: "Việt Nam – Đài Bắc",
        meals: "Tối",
        items: [
          { d: "Đoàn TP.HCM: có mặt tại Tân Sơn Nhất 07:50, chuyến bay dự kiến CI782 cất cánh 10:50, đến Đào Viên 15:20." },
          { d: "Đoàn Hà Nội: có mặt tại Nội Bài 08:35, chuyến bay dự kiến CI792 cất cánh 11:35, đến Đào Viên 15:20." },
          { t: "16:30", d: "Xe đón đoàn đi ăn tối, dạo chợ đêm Đào Viên. Nghỉ đêm tại Đài Bắc." },
        ],
        images: [IMG.taoyuan],
      },
      {
        title: "Phố cổ Shifen – Lên du thuyền Star Navigator",
        meals: "Sáng, trưa, tối",
        items: [
          { d: "Phố cổ Shifen, viết điều ước và thả đèn trời (4 khách 1 đèn)." },
          { d: "Dãy nhà sắc màu Zhengbin bên bến cảng, ăn trưa tại nhà hàng địa phương." },
          { t: "14:00", d: "Ra cảng Keelung làm thủ tục lên tàu, tham quan tàu và nhận cabin." },
          { t: "20:00", d: "Tàu rời cảng. Xem biểu diễn tại nhà hát lớn." },
        ],
        images: [IMG.shifen, IMG.lantern, IMG.colorHouses],
      },
      {
        title: "Một ngày trọn vẹn trên biển",
        meals: "Sáng, trưa, tối",
        items: [
          { d: "Hồ bơi, thể thao trên boong, trò chơi thực tế ảo." },
          { d: "Lớp nhảy, gameshow, làm đồ thủ công; trẻ em có câu lạc bộ riêng Little Dreamers Club." },
          { d: "Tối xem biểu diễn tại nhà hát lớn." },
        ],
        images: [IMG.snAft, IMG.snPool, IMG.snLobby, IMG.snSail],
      },
      {
        title: "Đảo Jeju, Hàn Quốc",
        meals: "Sáng, trưa, tối",
        items: [
          { t: "07:00", d: "Tàu cập cảng Jeju." },
          { d: "Đỉnh Seongsan Ilchulbong, miệng núi lửa đã tắt vươn ra biển. Khách khó đi bộ có thể chụp hình từ điểm gần đó." },
          { d: "Làng dân gian Seongeup với mái tranh, tường đá và nghề thủ công xưa. Ăn trưa món cá nướng Jeju." },
          { t: "18:00", d: "Tàu rời Jeju. Ăn tối và xem biểu diễn trên tàu." },
        ],
        images: [IMG.jejuPeak, IMG.jejuVillage],
      },
      {
        title: "Kagoshima, Nhật Bản",
        meals: "Sáng, trưa, tối",
        items: [
          { t: "11:00", d: "Tàu cập cảng Kagoshima." },
          { d: "Thuỷ cung thành phố Kagoshima với cá mập voi, cá heo và sứa." },
          { d: "Đài quan sát Shiroyama nhìn ra vịnh và núi lửa Sakurajima. Ghé cửa hàng miễn thuế." },
          { t: "16:30", d: "Trở lại tàu, ăn tối. 20:00 tàu rời Kagoshima." },
        ],
        images: [IMG.sakurajima, IMG.kagoAqua],
      },
      {
        title: "Naha – Okinawa, Nhật Bản",
        meals: "Sáng, trưa, tối",
        items: [
          { t: "15:00", d: "Tàu cập cảng Naha, thủ phủ của Okinawa." },
          { d: "Đền Naminoue trên vách đá sát biển, và khu Umikaji Terrace trắng muốt bên bờ biển." },
          { d: "Dạo phố chính Kokusai Dori, thử mì soba Okinawa." },
          { t: "19:30", d: "Trở lại tàu ăn tối. 22:00 tàu rời Naha." },
        ],
        images: [IMG.naminoue, IMG.umikaji],
      },
      {
        title: "Trở lại Đài Bắc – Taipei 101 – Tây Môn Đình",
        meals: "Sáng, trưa, tối",
        items: [
          { t: "15:00", d: "Làm thủ tục rời tàu, chụp hình bên ngoài tháp Taipei 101." },
          { t: "18:00", d: "Ăn tối, nhận phòng khách sạn. Tự do dạo phố Tây Môn Đình." },
        ],
        images: [IMG.taipei101, IMG.taipei],
      },
      {
        title: "Đài Bắc – Việt Nam",
        meals: "Sáng",
        items: [
          { t: "08:00", d: "Ăn sáng, trả phòng. Tham gia lớp làm bánh dứa đặc sản Đài Loan." },
          { t: "11:00", d: "Ra sân bay. Chuyến bay dự kiến: về TP.HCM CI783, 13:45 – 16:20; về Hà Nội CI793, 14:40 – 16:50." },
        ],
        images: [],
      },
    ],
    includes: [
      "Vé máy bay khứ hồi từ TP.HCM hoặc Hà Nội đến Đài Bắc",
      "Hải trình 5 đêm trên du thuyền Star Navigator, 2 khách/cabin",
      "2 đêm khách sạn tại Đài Bắc, 2 khách/phòng",
      "Các bữa ăn, xe và hướng dẫn viên theo chương trình",
      "Đèn trời Shifen (4 khách 1 đèn) và lớp làm bánh dứa",
    ],
    excludes: ASK_EX,
    visa: "Hành trình qua Đài Loan, Hàn Quốc và Nhật Bản. VivaTrip báo giấy tờ nhập cảnh từng nơi và chi phí khi xác nhận chỗ.",
    policy: ASK_POLICY,
  },
  {
    slug: "star-navigator-okinawa",
    leg: "Đài Loan – Okinawa",
    short: "Đài – Nhật",
    name: "Đài Loan – Naha – Ishigaki – Miyakojima",
    tagline: "Ba hòn đảo xanh ngọc của Okinawa",
    ship: "Star Navigator",
    dates: "Khởi hành theo lịch tàu",
    from: "",
    to: "",
    season: [5, 6, 7, 8, 9, 10],
    duration: "7 ngày 6 đêm",
    gallery: [IMG.snAft, IMG.snPalm, IMG.snArt],
    start: "Sân bay Tân Sơn Nhất hoặc Nội Bài",
    depart: "TP.HCM hoặc Hà Nội",
    route: ["Việt Nam", "Đài Bắc", "Naha", "Ishigaki", "Miyakojima", "Đài Bắc", "Việt Nam"],
    air: "Starlux Airlines (dự kiến)",
    badge: "Mới",
    cover: IMG.miyako,
    sights: ["Phố cổ Shifen", "Đền Naminoue", "Umikaji Terrace", "Làng Ishigaki Yaima", "Cầu Irabu", "Bãi biển Maehama", "Taipei 101"],
    highlights: ["4 đêm trên du thuyền 5 sao Star Navigator", "Naha, Ishigaki và Miyakojima trong một hải trình", "Bãi biển Maehama cát trắng dài 7 km"],
    cabins: ASK_CABINS,
    priceNotes: ASK_NOTES,
    days: [
      {
        title: "Việt Nam – Đài Bắc",
        meals: "Trưa nhẹ trên máy bay, tối",
        items: [
          { d: "Đoàn TP.HCM: có mặt tại Tân Sơn Nhất 08:30, chuyến bay dự kiến JX712, 11:30 – 16:00. Đến nơi dạo chợ đêm Đào Viên với hơn 200 quầy hàng." },
          { d: "Đoàn Hà Nội: có mặt tại Nội Bài 14:30, chuyến bay dự kiến JX718, 17:50 – 21:40, ăn tối trên máy bay." },
          { d: "Nhận phòng khách sạn, nghỉ đêm tại Đài Bắc." },
        ],
        images: [IMG.taoyuan],
      },
      {
        title: "Phố cổ Shifen – Lên du thuyền Star Navigator",
        meals: "Sáng, trưa, tối",
        items: [
          { d: "Phố cổ Shifen với đường tàu chạy giữa phố, thả đèn trời gửi điều ước (4 khách 1 đèn)." },
          { d: "Ăn trưa, chụp hình tại dãy nhà sắc màu Zhengbin." },
          { t: "14:00", d: "Ra cảng Keelung làm thủ tục lên tàu, tham quan tàu và nhận cabin." },
          { t: "17:00", d: "Tàu rời cảng. Xem biểu diễn tại nhà hát lớn." },
        ],
        images: [IMG.shifen, IMG.lantern, IMG.colorHouses],
      },
      {
        title: "Naha – Okinawa",
        meals: "Sáng, trưa, tối",
        items: [
          { d: "Buổi sáng tự do vui chơi trên tàu." },
          { t: "15:00", d: "Tàu cập cảng Naha. Tham quan đền Naminoue trên vách đá sát biển." },
          { d: "Umikaji Terrace ngắm hoàng hôn, dạo phố Kokusai Dori thử mì soba Okinawa." },
          { t: "19:30", d: "Trở lại tàu ăn tối. 23:00 tàu rời Naha." },
        ],
        images: [IMG.umikaji, IMG.naminoue],
      },
      {
        title: "Đảo Ishigaki",
        meals: "Sáng, trưa, tối",
        items: [
          { t: "13:00", d: "Tàu cập cảng Ishigaki sau bữa trưa trên tàu." },
          { d: "Chợ Ishigaki trên phố đi bộ Euglena Mall: thịt bò Ishigaki, hải sản, dứa và xoài. Ghé cửa hàng miễn thuế." },
          { d: "Làng văn hoá Ishigaki Yaima: nhà cổ mái ngói đỏ và khu vườn khỉ sóc." },
          { t: "18:00", d: "Trở lại tàu ăn tối, xem biểu diễn. 21:00 tàu rời cảng." },
        ],
        images: [IMG.monkeys, IMG.ishigaki],
      },
      {
        title: "Đảo Miyakojima",
        meals: "Sáng, trưa, tối",
        items: [
          { t: "09:00", d: "Tàu cập cảng Miyakojima. Ghé cửa hàng miễn thuế." },
          { d: "Đi qua cầu Irabu dài 3.540 m bắc ngang biển." },
          { d: "Chụp hình tại bãi biển Maehama cát trắng dài 7 km, tham quan thành phố Miyakojima." },
          { t: "15:00", d: "Trở lại cảng. 17:00 tàu rời Miyakojima, ăn tối và xem biểu diễn." },
        ],
        images: [IMG.miyako, IMG.maehama, IMG.irabu],
      },
      {
        title: "Trở lại Đài Bắc – Taipei 101 – Tây Môn Đình",
        meals: "Sáng, trưa, tối",
        items: [
          { t: "15:00", d: "Làm thủ tục rời tàu, tham quan tháp Taipei 101." },
          { t: "18:00", d: "Ăn tối, nhận phòng khách sạn. Dạo phố Tây Môn Đình." },
        ],
        images: [IMG.taipei101, IMG.taipei],
      },
      {
        title: "Đài Bắc – Việt Nam",
        meals: "Sáng",
        items: [
          { d: "Đoàn TP.HCM: ăn sáng, học làm bánh dứa đặc sản Đài Loan, ra sân bay. Chuyến bay dự kiến JX713, 14:20 – 16:55." },
          { d: "Đoàn Hà Nội: ra sân bay từ sáng sớm. Chuyến bay dự kiến JX715, 08:00 – 10:10." },
        ],
        images: [],
      },
    ],
    includes: [
      "Vé máy bay khứ hồi từ TP.HCM hoặc Hà Nội đến Đài Bắc",
      "Hải trình 4 đêm trên du thuyền Star Navigator, 2 khách/cabin",
      "2 đêm khách sạn tại Đài Bắc, 2 khách/phòng",
      "Các bữa ăn, xe và hướng dẫn viên theo chương trình",
      "Đèn trời Shifen (4 khách 1 đèn); lớp làm bánh dứa cho đoàn TP.HCM",
    ],
    excludes: ASK_EX,
    visa: "Hành trình qua Đài Loan và Nhật Bản. VivaTrip báo giấy tờ nhập cảnh từng nơi và chi phí khi xác nhận chỗ.",
    policy: ASK_POLICY,
  },
  {
    slug: "royal-princess-alaska",
    leg: "Seattle – Alaska – Victoria",
    short: "Alaska",
    name: "Alaska – Vịnh sông băng Glacier Bay",
    tagline: "Mùa hè giữa sông băng, cá voi và rừng vân sam",
    ship: "Royal Princess",
    dates: "Khởi hành theo lịch tàu",
    from: "",
    to: "",
    season: [5, 6, 7, 8, 9],
    duration: "11 ngày 10 đêm",
    gallery: [IMG.rpDeck, IMG.rpWalk, IMG.rpMovie, IMG.rpFountain, IMG.rpShow],
    start: "Sân bay Tân Sơn Nhất hoặc Nội Bài",
    depart: "TP.HCM hoặc Hà Nội",
    route: ["Việt Nam", "Seattle", "Juneau", "Skagway", "Glacier Bay", "Ketchikan", "Victoria", "Seattle", "Việt Nam"],
    air: "Nối chuyến tại Đài Bắc",
    badge: "Mới",
    cover: IMG.glacier,
    sights: ["Vịnh sông băng Glacier Bay", "Cáp treo Juneau", "Thị trấn vàng Skagway", "Ketchikan", "Creek Street", "Victoria, Canada", "Bến cảng Seattle"],
    highlights: ["7 đêm trên du thuyền 5 sao Royal Princess", "Trọn ngày ngắm sông băng Glacier Bay", "Đã gồm vé cáp treo Juneau, tour Skagway và show thợ rừng Ketchikan"],
    cabins: [
      { name: "Cabin trong", note: "Interior · ấm cúng, không cửa sổ" },
      { name: "Cabin ban công biển", note: "Balcony · ngắm sông băng từ ban công" },
    ],
    priceNotes: ASK_NOTES,
    days: [
      {
        title: "Việt Nam – Đài Bắc – Seattle",
        meals: "Tối",
        items: [
          { d: "Đoàn tập trung tại sân bay Tân Sơn Nhất hoặc Nội Bài, bay đến Đài Bắc." },
          { d: "Hai đoàn gặp nhau tại Đài Bắc, nối chuyến đi Seattle (Mỹ)." },
        ],
        images: [],
      },
      {
        title: "Đến Seattle",
        meals: "Tối",
        items: [
          { d: "Đến sân bay Seattle – Tacoma, làm thủ tục nhập cảnh. Xe đón đoàn đi ăn tối." },
          { d: "Nghỉ đêm tại khách sạn 4 sao ở Seattle." },
        ],
        images: [],
      },
      {
        title: "Seattle – Lên du thuyền Royal Princess",
        meals: "Sáng, trưa, tối",
        items: [
          { t: "09:00", d: "Trả phòng, dạo Pier 56, Waterfront Park và chụp hình vòng quay Great Wheel ở Pier 57." },
          { d: "Ra cảng lên du thuyền Royal Princess, ăn trưa buffet và tham quan tàu." },
          { t: "15:00", d: "Tàu rời bến. Tối xem nhạc kịch hoặc phim ngoài trời." },
        ],
        images: [IMG.seattle, IMG.rpDeck, IMG.rpFountain],
      },
      {
        title: "Một ngày trọn vẹn trên biển",
        meals: "Sáng, trưa, tối",
        items: [
          { d: "SeaWalk, lối đi sàn kính vươn ra ngoài mạn tàu, cao 39 m so với mặt nước." },
          { d: "Lớp khiêu vũ, nấu ăn, thể thao; hồ bơi Hollywood Pool Club; phòng tranh nghệ thuật." },
          { d: "Đêm Formal Night: diện trang phục dạ hội, chụp hình cùng thuyền trưởng." },
          { d: "Xem phim dưới trời sao tại Movies Under the Stars." },
        ],
        images: [IMG.rpWalk, IMG.rpMovie, IMG.rpShow],
      },
      {
        title: "Juneau, thủ phủ Alaska",
        meals: "Sáng, trưa, tối",
        items: [
          { t: "13:00", d: "Tàu cập cảng Juneau, thành phố chỉ đến được bằng máy bay hoặc tàu thuỷ." },
          { d: "Đi cáp treo Goldbelt Tram (đã gồm vé, dùng cả ngày) ngắm toàn cảnh." },
          { d: "Dạo bến cảng, chụp hình cùng tượng cá voi Tahku, mua hải sản và quà lưu niệm." },
          { d: "Tour trực thăng, xem cá voi, xe chó kéo: tự chọn, chi phí riêng." },
          { t: "21:00", d: "Tàu rời bến đi Skagway." },
        ],
        images: [IMG.juneauTram, IMG.juneauWhale],
      },
      {
        title: "Skagway, thị trấn của cơn sốt vàng",
        meals: "Sáng, trưa, tối",
        items: [
          { t: "07:00", d: "Tàu cập cảng Skagway. Tham quan trung tâm lịch sử và nghĩa trang Gold Rush (đã gồm vé)." },
          { d: "Đi dọc đường Klondike song song tuyến tàu hoả White Pass, ngắm thung lũng từ The Lookout." },
          { d: "Xem The Days of ’98 Show, tái hiện thời tìm vàng 1897–1898." },
          { t: "18:00", d: "Lên tàu ăn tối. 20:00 tàu đi vịnh Glacier." },
        ],
        images: [IMG.skagway, IMG.daysOf98, IMG.skagway2],
      },
      {
        title: "Vườn quốc gia Glacier Bay",
        meals: "Sáng, trưa, tối",
        items: [
          { t: "06:00", d: "Tàu tiến vào vịnh Glacier, di sản thiên nhiên thế giới. Lên boong ngắm sông băng." },
          { d: "Có thể gặp cá voi lưng gù, hải cẩu, đại bàng và gấu (tuỳ thời điểm)." },
          { t: "14:30", d: "Tàu rời vịnh đi Ketchikan." },
        ],
        images: [IMG.glacier, IMG.glacierPeaks, IMG.glacierDeck, IMG.rpWalk],
      },
      {
        title: "Ketchikan, thủ phủ cá hồi",
        meals: "Sáng, trưa, tối",
        items: [
          { t: "07:00", d: "Tàu cập cảng Ketchikan. 07:30 tham quan tượng The Rock, cổng chào Ketchikan và Eagle Park." },
          { d: "Totem Bight State Park với các cột totem của người bản địa; dạo phố Creek Street trên cọc gỗ." },
          { d: "Xem Great Alaskan Lumberjack Show, thi tài của các thợ rừng (đã gồm vé)." },
          { t: "12:00", d: "Trở lại tàu nghỉ ngơi. 16:00 tàu rời bến." },
        ],
        images: [IMG.creek, IMG.ketchikan],
      },
      {
        title: "Trên biển – Victoria về đêm, Canada",
        meals: "Sáng, trưa, tối",
        items: [
          { d: "Tự do tận hưởng tàu: nhà hát Princess Theater, hồ bơi, bồn sục, các nhà hàng." },
          { t: "21:00", d: "Tàu cập cảng Victoria. Xe đưa đoàn ngắm thành phố lên đèn: công viên Beacon Hill, phố Tàu, Toà nhà Quốc hội, khách sạn Empress." },
          { d: "Dừng chân uống cà phê, ăn bánh tại Tim Hortons, nhận quà lưu niệm Canada." },
          { t: "23:59", d: "Tàu rời Victoria về Seattle." },
        ],
        images: [IMG.victoria, IMG.rpShow, IMG.rpFood],
      },
      {
        title: "Seattle – Bay về Việt Nam",
        meals: "Theo chuyến bay",
        items: [{ d: "Tàu về đến Seattle, làm thủ tục rời tàu và ra sân bay. Nghỉ đêm trên máy bay." }],
        images: [],
      },
      {
        title: "Về đến Việt Nam",
        meals: "Theo chuyến bay",
        items: [{ d: "Hạ cánh tại Tân Sơn Nhất hoặc Nội Bài. Kết thúc chuyến đi." }],
        images: [],
      },
    ],
    includes: [
      "Vé máy bay khứ hồi từ TP.HCM hoặc Hà Nội đến Seattle, nối chuyến tại Đài Bắc",
      "Hải trình 7 đêm trên du thuyền Royal Princess, 2 khách/cabin",
      "1 đêm khách sạn 4 sao tại Seattle, 2 khách/phòng",
      "Các bữa ăn, xe và trưởng đoàn theo chương trình",
      "Vé cáp treo Goldbelt Tram, tour Skagway và The Days of ’98 Show, Great Alaskan Lumberjack Show",
    ],
    excludes: ["Tour tự chọn: trực thăng, xem cá voi, xe chó kéo", ...ASK_EX],
    visa: "Khách quốc tịch Việt Nam cần visa Mỹ. Tàu có ghé Victoria (Canada): VivaTrip báo giấy tờ cần thêm khi xác nhận chỗ.",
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
  /** Giá riêng của ngày này, cho hạng cabin đầu tiên */
  price?: number;
}
export const DEPARTURES: Departure[] = [
  { date: "2027-01-09", back: "2027-01-12", option: "genting-dream-thang-1", state: "tau" },
  { date: "2027-01-16", back: "2027-01-19", option: "genting-dream-thang-1", state: "chot" },
  { date: "2027-01-23", back: "2027-01-26", option: "genting-dream-thang-1", state: "tau" },
  { date: "2027-01-23", back: "2027-01-28", option: "navigator-of-the-seas", state: "chot" },
  { date: "2027-02-07", back: "2027-02-10", option: "genting-dream-tet", state: "chot" },
  { date: "2027-02-13", back: "2027-02-16", option: "genting-dream-thang-1", state: "tau" },
  { date: "2027-02-20", back: "2027-02-23", option: "genting-dream-thang-1", state: "tau" },
  { date: "2027-03-06", back: "2027-03-09", option: "genting-dream-thang-3", state: "tau" },
  { date: "2027-03-13", back: "2027-03-16", option: "genting-dream-thang-3", state: "tau" },
  { date: "2027-03-19", back: "2027-03-24", option: "star-voyager-hong-kong", state: "chot" },
  { date: "2027-03-20", back: "2027-03-23", option: "genting-dream-thang-3", state: "chot" },
  { date: "2027-03-21", back: "2027-03-26", option: "navigator-of-the-seas", state: "chot", price: 24_828_000 },
  { date: "2027-04-03", back: "2027-04-06", option: "genting-dream-thang-3", state: "tau" },
  { date: "2027-04-10", back: "2027-04-13", option: "genting-dream-thang-3", state: "tau" },
  { date: "2027-04-24", back: "2027-04-27", option: "genting-dream-thang-3", state: "tau" },
  { date: "2027-05-28", back: "2027-06-07", option: "royal-princess-alaska", state: "chot" },
  { date: "2027-06-25", back: "2027-07-05", option: "royal-princess-alaska", state: "chot" },
  { date: "2027-07-30", back: "2027-08-09", option: "royal-princess-alaska", state: "chot" },
  { date: "2027-08-27", back: "2027-09-06", option: "royal-princess-alaska", state: "chot" },
];
/** Tháng khách được chọn ở trang chính */
export const MONTHS = Array.from({ length: 10 }, (_, i) => `2027-${String(i + 1).padStart(2, "0")}`);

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
export const cityOf = (o: CruiseOption) => o.depart ?? o.city ?? "TP.HCM";
export const optionOf = (slug: string) => OPTIONS.find((o) => o.slug === slug) ?? null;
export const flightOf = (o: CruiseOption) => o.flight ?? { ok: true, text: "Đã gồm vé máy bay khứ hồi" };
