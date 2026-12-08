// TÊN SẢN PHẨM ĐỒNG NHẤT: viết hoa chữ cái đầu mỗi từ ("the chill vạn hạnh" → "The Chill Vạn Hạnh",
// "ROSES - PEACE SEEKER" → "Roses - Peace Seeker").
// Giữ nguyên: chữ viết tắt quen dùng (BBQ, TP.HCM, VIP…), số La Mã (II, III), từ có số ("4PN", "Y1", "DL07", "6.6"),
// từ đã viết hoa xen kẽ có chủ ý ("VinHolidays", "iHome", "McLaren").

const ACRONYMS = new Set([
  "BBQ", "VIP", "TP", "HCM", "HN", "SG", "DN", "PQ", "NT", "VT", "KDL", "KQH", "LLQ", "CTC", "NHC", "MCC", "HHT", "DIC",
  "FLC", "BRG", "TTC", "VTC", "HD", "QT", "TT", "CT", "ĐL", "DL", "HH", "NTH", "CN", "PN", "WC", "TV", "AB", "XO",
  "II", "III", "IV", "VI", "VII", "VIII", "IX", "XI", "XII", "A", "B", "C", "D", "E", "M", "K", "L", "S", "X", "Y", "Z",
  "NCB", "HTM", "HXH", "BW", "LV", "VVIP", "MGallery", "RTX",
]);

const isUpper = (w: string) => w === w.toUpperCase() && w !== w.toLowerCase();
const isLower = (w: string) => w === w.toLowerCase();

function fixWord(w: string): string {
  if (!w) return w;
  const core = w.replace(/^[^\p{L}\p{N}]+|[^\p{L}\p{N}]+$/gu, "");
  if (!core) return w;
  if (/\d/.test(core)) return w.toUpperCase() === w ? w : w.replace(core, core.toUpperCase()); // "4pn" → "4PN", "y1" → "Y1"
  if (ACRONYMS.has(core.toUpperCase()) && (isUpper(core) || core.length <= 3 && isUpper(core))) return w; // giữ "BBQ", "II"
  if (core.includes(".") && isUpper(core)) return w; // "TP.HCM"
  if (!isUpper(core) && !isLower(core) && core.slice(1) !== core.slice(1).toLowerCase()) return w; // "VinHolidays", "iHome"
  const lower = w.toLowerCase();
  // viết hoa ký tự chữ đầu tiên; sau dấu ' giữ thường ("L'amour", "Fuhi's")
  return lower.replace(/\p{L}/u, (c) => c.toUpperCase());
}

/** Chuẩn hoá tên căn / khách sạn / resort: hoa đầu mỗi từ, gọn khoảng trắng. */
export function titleCaseName(name: string | null | undefined): string {
  const s = (name ?? "").replace(/\s+/g, " ").trim();
  if (!s) return s;
  // tách theo khoảng trắng, đồng thời coi "-", "(", "/" là ranh giới từ
  return s
    .split(" ")
    .map((tok) => tok.split(/([-–(/])/).map((part) => (/^[-–(/]$/.test(part) ? part : fixWord(part))).join(""))
    .join(" ");
}
