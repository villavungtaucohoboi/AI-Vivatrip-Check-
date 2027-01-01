// CHƯƠNG TRÌNH RIÊNG MSC World Europa: giá từng hạng phòng và ngày khởi hành do Admin cài ở /admin/gia-msc-europa (hàm thuần để test được).
/** Trang cho khách chọn giữa 2 hành trình */
export const GROUP_PATH = "/du-thuyen-cao-cap-chau-au";
export const EUROPA_PATH = `${GROUP_PATH}/msc-world-europa`;
export const ALASKA_PATH = `${GROUP_PATH}/royal-princess-alaska`;
/** Đi 10 ngày: ngày về = ngày đi + 9 */
const TRIP_DAYS = 10;
export const STATUS = { con: "Còn chỗ", it: "Sắp hết chỗ", het: "Hết chỗ", hoi: "Liên hệ giữ chỗ" } as const;
export type DepStatus = keyof typeof STATUS;
export interface Departure {
  /** YYYY-MM-DD */
  date: string;
  /** Giá phòng tiêu chuẩn riêng cho ngày này; null = theo giá chung */
  price: number | null;
  status: DepStatus;
  /** Ngày dự kiến, chưa chốt */
  maybe?: true;
}
export interface EuropaInfo {
  /** null = trang khách hiện "Liên hệ" */
  std: number | null;
  street: number | null;
  sea: number | null;
  departures: Departure[];
}
export const DEFAULT_EUROPA: EuropaInfo = { std: 126_390_000, street: null, sea: 130_900_000, departures: [] };

const okPrice = (x: unknown): x is number => typeof x === "number" && Number.isInteger(x) && x >= 1_000_000 && x <= 5_000_000_000;
const okDate = (s: unknown): s is string => {
  if (typeof s !== "string" || !/^20\d\d-\d\d-\d\d$/.test(s)) return false;
  const d = new Date(`${s}T00:00:00Z`);
  return !Number.isNaN(+d) && d.toISOString().slice(0, 10) === s;
};
const viDate = (iso: string) => iso.split("-").reverse().join("/");

/** Trả câu báo lỗi nếu dữ liệu sai */
export function cleanEuropa(raw: unknown): EuropaInfo | string {
  if (!raw || typeof raw !== "object") return "Dữ liệu không hợp lệ.";
  const r = raw as Record<string, unknown>;
  const p: (number | null)[] = [];
  for (const k of ["std", "street", "sea"]) {
    const v = r[k] ?? null;
    if (v !== null && !okPrice(v)) return "Giá phải là số tiền đồng, từ 1.000.000 trở lên. Chưa có giá thì để trống.";
    p.push(v as number | null);
  }
  if (!Array.isArray(r.departures)) return "Danh sách ngày khởi hành không hợp lệ.";
  if (r.departures.length > 60) return "Tối đa 60 ngày khởi hành.";
  const departures: Departure[] = [];
  for (const x of r.departures as Record<string, unknown>[]) {
    if (!okDate(x?.date)) return "Có ngày khởi hành chưa chọn hoặc không đúng.";
    if (departures.some((d) => d.date === x.date)) return `Ngày ${viDate(x.date)} bị nhập hai lần.`;
    const price = x.price ?? null;
    if (price !== null && !okPrice(price)) return `Giá của ngày ${viDate(x.date)} không đúng. Để trống nếu dùng giá chung.`;
    if (typeof x.status !== "string" || !Object.hasOwn(STATUS, x.status)) return `Tình trạng chỗ của ngày ${viDate(x.date)} không đúng.`;
    departures.push({ date: x.date, price: price as number | null, status: x.status as DepStatus });
  }
  departures.sort((a, b) => a.date.localeCompare(b.date));
  return { std: p[0], street: p[1], sea: p[2], departures };
}

/** Ngày hôm nay theo giờ Việt Nam, YYYY-MM-DD */
export const todayVN = (now = new Date()) => new Date(+now + 7 * 3600_000).toISOString().slice(0, 10);
/** Trang khách chỉ hiện ngày chưa qua */
export const upcoming = (list: Departure[], today: string) => list.filter((d) => d.date >= today);

/** Giá thấp nhất đang bán (bỏ ngày hết chỗ) */
export const lowest = (info: EuropaInfo, days: Departure[]): number | null => {
  const l = [info.std, ...days.filter((d) => d.status !== "het").map((d) => d.price)].filter((x): x is number => x !== null);
  return l.length ? Math.min(...l) : null;
};

/** Gom ngày đi (đã xếp thứ tự) theo tháng */
export function groupByMonth(list: Departure[]) {
  const out: { key: string; label: string; list: Departure[] }[] = [];
  for (const d of list) {
    const key = d.date.slice(0, 7);
    if (out.at(-1)?.key !== key) out.push({ key, label: `Tháng ${Number(key.slice(5))}/${key.slice(0, 4)}`, list: [] });
    out.at(-1)!.list.push(d);
  }
  return out;
}

const DOW = ["Chủ nhật", "Thứ hai", "Thứ ba", "Thứ tư", "Thứ năm", "Thứ sáu", "Thứ bảy"];
export function describeDate(iso: string, tripDays = TRIP_DAYS) {
  const d = new Date(`${iso}T00:00:00Z`);
  const back = new Date(+d + (tripDays - 1) * 86_400_000).toISOString().slice(0, 10);
  return { dow: DOW[d.getUTCDay()], go: viDate(iso), back: viDate(back) };
}
