/**
 * ĐỌC GOOGLE SHEET CỦA ĐỐI TÁC QUA LINK (không cần đăng nhập, chỉ cần link mở quyền xem).
 *  - danh sách tab:  /spreadsheets/d/<id>/htmlview
 *  - nội dung 1 tab: /spreadsheets/d/<id>/htmlview/sheet?headers=true&gid=<gid>  → 1 bảng HTML (giữ ô gộp, link, chữ gạch ngang)
 * File này chỉ xử lý chuỗi → test được, không gọi mạng.
 */
export interface SheetTab {
  name: string;
  gid: string;
}
export interface SheetGrid {
  /** rows[r][c] = chữ trong ô; ô gộp được trải ra mọi ô nó phủ */
  rows: string[][];
  /** link có trong từng dòng */
  links: string[][];
}

export function sheetIdOf(url: string | null | undefined): string | null {
  return url?.match(/docs\.google\.com\/spreadsheets\/d\/([\w-]{20,})/)?.[1] ?? null;
}
export function gidOf(url: string | null | undefined): string | null {
  return url?.match(/[?#&]gid=(\d+)/)?.[1] ?? null;
}

const ENT: Record<string, string> = { amp: "&", lt: "<", gt: ">", quot: '"', apos: "'", nbsp: " " };
const decode = (s: string) =>
  s.replace(/&(#x[\da-f]+|#\d+|\w+);/gi, (m, e: string) => {
    if (e[0] !== "#") return ENT[e.toLowerCase()] ?? m;
    const n = e[1].toLowerCase() === "x" ? parseInt(e.slice(2), 16) : Number(e.slice(1));
    return n > 0 && n < 0x110000 ? String.fromCodePoint(n) : "";
  });

export function parseTabs(html: string): SheetTab[] {
  const out: SheetTab[] = [];
  for (const m of html.matchAll(/items\.push\(\{name: "((?:[^"\\]|\\.)*)"[^}]*?gid: "(\d+)"/g)) {
    const name = m[1].replace(/\\x([\da-f]{2})/gi, (_, h) => String.fromCharCode(parseInt(h, 16))).replace(/\\u([\da-f]{4})/gi, (_, h) => String.fromCharCode(parseInt(h, 16))).replace(/\\(.)/g, "$1");
    out.push({ name: name.replace(/\s+/g, " ").trim(), gid: m[2] });
  }
  return out;
}

/** Link thật nằm sau "google.com/url?q=…" */
const realLink = (href: string) => {
  const h = decode(href);
  const q = h.match(/^https?:\/\/www\.google\.com\/url\?(?:.*&)?q=([^&]+)/)?.[1];
  try {
    return q ? decodeURIComponent(q) : h;
  } catch {
    return h;
  }
};

export function parseSheetHtml(html: string): SheetGrid {
  const start = html.indexOf("<tbody");
  const end = html.lastIndexOf("</tbody>");
  const body = start < 0 ? "" : html.slice(start, end < 0 ? undefined : end);
  const rows: string[][] = [];
  const links: string[][] = [];
  const trs = body.split(/<tr\b/).slice(1);
  trs.forEach((_, i) => {
    rows[i] = [];
    links[i] = [];
  });
  const taken = new Set<string>();
  trs.forEach((tr, r) => {
    let c = 0;
    for (const m of tr.matchAll(/<td\b([^>]*)>([\s\S]*?)<\/td>/g)) {
      while (taken.has(`${r},${c}`)) c++;
      const rs = Number(m[1].match(/rowspan="(\d+)"/)?.[1] ?? 1);
      const cs = Number(m[1].match(/colspan="(\d+)"/)?.[1] ?? 1);
      for (const a of m[2].matchAll(/href="([^"]+)"/g)) links[r].push(realLink(a[1]));
      const v = decode(
        m[2]
          // chữ gạch ngang (giá cũ) → đánh dấu ~~…~~
          .replace(/<span[^>]*line-through[^>]*>([\s\S]*?)<\/span>/g, "~~$1~~")
          .replace(/<br\s*\/?>/g, "\n")
          .replace(/<[^>]+>/g, "")
      ).trim();
      for (let i = 0; i < rs; i++)
        for (let j = 0; j < cs; j++) {
          taken.add(`${r + i},${c + j}`);
          if (rows[r + i]) rows[r + i][c + j] = v;
        }
      c += cs;
    }
  });
  for (const row of rows) for (let c = 0; c < row.length; c++) row[c] ??= "";
  while (rows.length && !rows[rows.length - 1].some(Boolean)) {
    rows.pop();
    links.pop();
  }
  return { rows, links };
}

/** "Đà Nẵng 5*" → "da nang 5" */
export const nz = (s: string | null | undefined): string =>
  (s ?? "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/đ/gi, "d")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, " ")
    .trim();

/** Chữ gọn của 1 tab (gửi AI / so sánh): ô gộp chỉ ghi 1 lần */
export function gridText(g: Pick<SheetGrid, "rows">): string {
  return g.rows
    .map((row, r) => {
      const cells: string[] = [];
      row.forEach((v, c) => {
        if (!v) return;
        if (c > 0 && row[c - 1] === v) return;
        if (r > 0 && v.length > 60 && g.rows[r - 1]?.[c] === v) return;
        cells.push(v.replace(/\s*\n\s*/g, " / ").replace(/[ \t]+/g, " "));
      });
      return cells.length ? `R${r + 1}: ${cells.join(" | ")}` : "";
    })
    .filter(Boolean)
    .join("\n");
}
