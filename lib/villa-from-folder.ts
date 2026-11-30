// TẠO CĂN MỚI TỪ THƯ MỤC ẢNH (Admin → Up ảnh hàng loạt): tên căn = tên thư mục, khu vực = thư mục cha,
// nội dung = file Word/txt trong thư mục, đoán số phòng/khách + tiện ích từ nội dung. Giá để trống (Admin nhập sau).

const plain = (s: string) =>
  s
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/đ/gi, "d")
    .toLowerCase();

const title = (s: string) =>
  s
    .toLowerCase()
    .split(/\s+/)
    .filter(Boolean)
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join(" ");

/** Tên thư mục → tên căn gọn: bỏ khoảng trắng thừa, bỏ số thứ tự đầu ("01. ", "1 - ") */
export function cleanVillaName(folder: string): string {
  return folder.replace(/^\s*\d{1,3}\s*[.)\-–_]\s*/, "").replace(/\s+/g, " ").trim();
}

/** "VILLA SÓC SƠN" / "CĐ HOMESTAY HÒA BÌNH" → "Sóc Sơn" / "Hòa Bình". Không đoán được → "" */
export function areaFromFolder(parent: string): string {
  const SKIP = new Set(["cd", "villa", "villas", "homestay", "homestays", "can", "hn", "ha", "noi"]);
  const words = parent.replace(/[-–_|,.]+/g, " ").split(/\s+/).filter(Boolean);
  // bỏ "Hà Nội" (thư mục tổng), các chữ loại hình; so sánh không dấu
  const rest = words.filter((w, i) => {
    const p = plain(w);
    if (p === "ha" && plain(words[i + 1] ?? "") === "noi") return false;
    if (p === "noi" && plain(words[i - 1] ?? "") === "ha") return false;
    return !SKIP.has(p) || p === "ha" || p === "noi";
  });
  const out = rest.join(" ").trim();
  return out.length >= 2 ? title(out) : "";
}

export interface ContentGuess {
  bedrooms: number | null;
  standard_guests: number | null;
  max_guests: number | null;
  pool: boolean;
  karaoke: boolean;
  bbq: boolean;
  pickleball: boolean;
  near_lake: boolean;
}

/** Đoán thông tin cơ bản từ nội dung giới thiệu căn */
export function guessFromContent(text: string): ContentGuess {
  const t = plain(text);
  const num = (re: RegExp) => {
    const m = re.exec(t);
    return m ? Number(m[1]) : null;
  };
  // "20-30 khách" → tiêu chuẩn 20, tối đa 30; chỉ số lẻ → lấy số lớn nhất ≥ 4 (bỏ "phụ thu 1 khách"…)
  const range = /(\d{1,3})\s*-\s*(\d{1,3})\s*(?:khach|nguoi)/.exec(t);
  const singles = [...t.matchAll(/(\d{1,3})\s*(?:khach|nguoi)/g)].map((m) => Number(m[1])).filter((n) => n >= 4 && n <= 200);
  return {
    // "tổng 4 phòng ngủ" ưu tiên; không có thì lấy số lớn nhất ("2 căn, mỗi căn 2 phòng ngủ… tổng 4 phòng ngủ")
    bedrooms:
      num(/tong(?: cong)?\s*:?\s*(\d{1,2})\s*(?:phong ngu|pn\b)/) ??
      (() => {
        const all = [...t.matchAll(/(\d{1,2})\s*(?:phong ngu|pn\b)/g)].map((m) => Number(m[1])).filter((n) => n > 0 && n <= 40);
        return all.length ? Math.max(...all) : null;
      })(),
    standard_guests: range ? Number(range[1]) : singles.length ? Math.max(...singles) : null,
    max_guests: range ? Number(range[2]) : null,
    pool: /be boi|ho boi|pool/.test(t),
    karaoke: /karaoke/.test(t),
    bbq: /bbq|nuong/.test(t),
    pickleball: /pickleball/.test(t),
    // "hồ bơi", "hỗ trợ" không tính là gần hồ
    near_lake: /(view|ven|canh|ben|sat|nhin ra|huong|mat) ho\b(?! boi)|\bho (dong do|ham lon|ke ca|da|suoi|xa)\b/.test(t),
  };
}

/** Mã căn mới không trùng: "HN-SALSA-VIEW-HO", trùng thì thêm -2, -3… */
export function makeVillaCode(name: string, taken: Set<string>, prefix = "HN"): string {
  const base = `${prefix}-${plain(name).replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 24).replace(/-$/, "")}`.toUpperCase();
  let code = base;
  for (let i = 2; taken.has(code.toLowerCase()); i++) code = `${base}-${i}`;
  taken.add(code.toLowerCase());
  return code;
}

/** Khoá so trùng tên căn: bỏ dấu, hoa/thường, chữ "villa/homestay/căn", ký tự đặc biệt */
export const dupKey = (name: string) =>
  plain(name)
    .replace(/\b(villa|homestay|can|the)\b/g, " ")
    .replace(/[^a-z0-9]+/g, " ")
    .trim();

/** Nhóm các căn trùng tên (≥ 2 căn cùng khoá) */
export function duplicateGroups<T extends { product_name: string }>(items: T[]): T[][] {
  const by = new Map<string, T[]>();
  for (const p of items) {
    const k = dupKey(p.product_name);
    if (k) by.set(k, [...(by.get(k) ?? []), p]);
  }
  return [...by.values()].filter((g) => g.length > 1).sort((a, b) => a[0].product_name.localeCompare(b[0].product_name, "vi"));
}
