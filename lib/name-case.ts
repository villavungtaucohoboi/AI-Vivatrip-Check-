// TÊN SẢN PHẨM ĐỒNG NHẤT: viết hoa chữ cái đầu mỗi từ ("the chill vạn hạnh" → "The Chill Vạn Hạnh",
// "ROSES - PEACE SEEKER" → "Roses - Peace Seeker").
// Giữ nguyên: chữ viết tắt quen dùng (BBQ, TP.HCM, VIP…), số La Mã (II, III), từ có số ("4PN", "Y1", "DL07", "6.6"),
// từ đã viết hoa xen kẽ có chủ ý ("VinHolidays", "iHome", "McLaren").

const ACRONYMS = new Set([
  "BBQ", "VIP", "TP", "HCM", "HN", "SG", "DN", "PQ", "NT", "VT", "KDL", "KQH", "LLQ", "CTC", "NHC", "MCC", "HHT", "DIC",
  "FLC", "BRG", "TTC", "VTC", "HD", "QT", "TT", "CT", "ĐL", "DL", "HH", "NTH", "CN", "PN", "WC", "TV", "AB", "XO",
  "II", "III", "IV", "VI", "VII", "VIII", "IX", "XI", "XII", "A", "B", "C", "D", "E", "M", "K", "L", "S", "X", "Y", "Z",
  "NCB", "HTM", "HXH", "BW", "LV", "VVIP", "MGallery", "RTX", "HMT", "BC", "JW", "AVS", "SHB", "KLC", "LDR", "MLD",
]);

// Viết tắt chắc chắn (≥ 2 chữ, không trùng chữ tiếng Việt / số La Mã): viết hoa cả khi dữ liệu gõ thường ("ncb 1" → "NCB 1").
const ALWAYS_UPPER = new Set([
  "BBQ", "VIP", "VVIP", "HCM", "KDL", "LLQ", "NCB", "HHT", "DIC", "FLC", "BRG", "TTC", "ĐL", "BC", "JW", "AVS", "SHB",
  "KLC", "LDR", "MLD", "HMT",
]);

// Từ nối tiếng nước ngoài trong tên thương hiệu: giữ thường khi không đứng đầu ("Four Points by Sheraton", "Fleur de Lys").
const MINOR = new Set(["by", "de", "du", "des", "la", "of", "and", "at"]);

// Thương hiệu viết thường chính thức.
const KEEP_LOWER = new Set(["voco"]);

const isUpper = (w: string) => w === w.toUpperCase() && w !== w.toLowerCase();
const isLower = (w: string) => w === w.toLowerCase();

function fixWord(w: string, ctx: { first: boolean; allCaps: boolean; afterHyphen: boolean }): string {
  if (!w) return w;
  const core = w.replace(/^[^\p{L}\p{N}]+|[^\p{L}\p{N}]+$/gu, "");
  if (!core) return w;
  const lc = core.toLowerCase();
  if (KEEP_LOWER.has(lc)) return w.replace(core, lc);
  if (!ctx.first && !ctx.afterHyphen && MINOR.has(core)) return w; // chỉ giữ khi đã gõ thường ("Xa La" vẫn giữ hoa)
  if (ctx.afterHyphen && core.length === 1 && core === lc && /\p{L}/u.test(core)) return w; // "Bi-a" giữ, "A-B" giữ
  if (ALWAYS_UPPER.has(core.toUpperCase()) && !/\d/.test(core)) return w.replace(core, core.toUpperCase());
  // tên có chữ thường mà một từ 2–3 chữ được gõ HOA toàn bộ → là viết tắt có chủ ý ("JW Marriott", "DC Aroma", "MT Ba Vì")
  if (!ctx.allCaps && isUpper(core) && core.length >= 2 && core.length <= 3 && /^\p{L}+$/u.test(core)) return w;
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
  const allCaps = s === s.toUpperCase();
  return s
    .split(" ")
    .map((tok, i) =>
      tok
        .split(/([-–(/])/)
        .map((part, j, arr) =>
          /^[-–(/]$/.test(part)
            ? part
            : fixWord(part, { first: i === 0 && j === 0, allCaps, afterHyphen: j > 0 && /^[-–]$/.test(arr[j - 1]) && arr[j - 2] !== "" }),
        )
        .join(""),
    )
    .join(" ");
}
