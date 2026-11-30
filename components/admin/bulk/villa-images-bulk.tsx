"use client";

import { useMemo, useRef, useState } from "react";
import { CheckCircle2, FolderOpen, Loader2, Square, Upload, XCircle } from "lucide-react";
import { toast } from "sonner";
import { r2Put, shrinkImage } from "@/lib/r2-upload";
import { R2_PUBLIC_URL } from "@/lib/img-url";
import { cn } from "@/lib/utils";
import { docxToText } from "@/lib/docx-text";
import { areaFromFolder, cleanVillaName, guessFromContent, makeVillaCode } from "@/lib/villa-from-folder";

export interface VillaImgRow {
  id: string;
  code: string;
  name: string;
  area: string;
  type: string;
  images: string[];
}

type Status = { kind: "idle" | "work" | "done" | "error"; text?: string; done?: number };
interface Group {
  key: string; // đường dẫn thư mục (duy nhất)
  folder: string; // tên thư mục căn
  files: File[];
  productId: string; // "" = chưa ghép
  auto: boolean;
  suggest: string; // gợi ý căn gần giống (khi tên không trùng hẳn)
  docs: File[]; // file nội dung (.docx/.txt) trong thư mục
  parent: string; // tên thư mục cha (đoán khu vực)
  create: boolean; // chưa có trên web → tạo căn mới
  area: string;
}

const LARGE = 1280; // ảnh xem / gửi khách (~120-180KB)
const THUMB = 480; // ảnh nhỏ cho danh sách (~20-30KB)
const PARALLEL = 4;
const DONE_KEY = "vivatrip-r2-done-v1";

const plain = (s: string) =>
  s
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/đ/gi, "d")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, " ")
    .trim();
const slug = (s: string) => plain(s).replace(/\s+/g, "-").slice(0, 60) || "can";
const natural = new Intl.Collator("vi", { numeric: true, sensitivity: "base" });

/** Ghép CHẶT: tên thư mục trùng đúng mã căn hoặc đúng tên căn (bỏ dấu, hoa/thường, ký tự đặc biệt). */
function matchExact(folder: string, rows: VillaImgRow[]): string {
  const f = plain(folder);
  const fc = f.replace(/\s/g, "");
  return (rows.find((r) => r.code && plain(r.code).replace(/\s/g, "") === fc) ?? rows.find((r) => plain(r.name) === f))?.id ?? "";
}

/** Ghép tên thư mục với căn: trùng mã → trùng tên → chứa nhau → trùng nhiều chữ nhất (chỉ dùng làm GỢI Ý khi bật ghép chặt). */
function matchFolder(folder: string, rows: VillaImgRow[]): string {
  const f = plain(folder);
  const fc = f.replace(/\s/g, "");
  const byCode = rows.find((r) => r.code && plain(r.code).replace(/\s/g, "") === fc);
  if (byCode) return byCode.id;
  const byName = rows.find((r) => plain(r.name) === f);
  if (byName) return byName.id;
  const contain = rows.filter((r) => (r.code && fc.includes(plain(r.code).replace(/\s/g, "")) && plain(r.code).length >= 4) || (plain(r.name).length >= 5 && (f.includes(plain(r.name)) || plain(r.name).includes(f))));
  if (contain.length === 1) return contain[0].id;
  const fw = new Set(f.split(" ").filter((w) => w.length >= 2));
  let best = { id: "", score: 0 };
  for (const r of rows) {
    const rw = new Set(plain(`${r.name} ${r.code}`).split(" ").filter((w) => w.length >= 2));
    let inter = 0;
    fw.forEach((w) => rw.has(w) && inter++);
    const score = inter / Math.max(fw.size, 1);
    if (score > best.score) best = { id: r.id, score };
  }
  return best.score >= 0.67 ? best.id : "";
}

/** Nén 1 ảnh về cạnh dài `max`, ưu tiên WebP (Safari cũ không hỗ trợ → JPEG). */


function loadDone(): Record<string, number> {
  try {
    return JSON.parse(localStorage.getItem(DONE_KEY) ?? "{}");
  } catch {
    return {};
  }
}
function saveDone(d: Record<string, number>) {
  try {
    localStorage.setItem(DONE_KEY, JSON.stringify(d));
  } catch {
    /* bỏ qua */
  }
}

export function VillaImagesBulk({ initial }: { initial: VillaImgRow[] }) {
  const [rows, setRows] = useState(initial);
  const [scope, setScope] = useState<"villa" | "all">("all");
  const [strict, setStrict] = useState(true);
  const [groups, setGroups] = useState<Group[]>([]);
  const [mode, setMode] = useState<"replace" | "append">("replace");
  const [skipDone, setSkipDone] = useState(true);
  const [status, setStatus] = useState<Record<string, Status>>({});
  const [running, setRunning] = useState(false);
  const [stats, setStats] = useState({ files: 0, done: 0, bytes: 0, start: 0 });
  const cancel = useRef(false);
  const pool = useMemo(() => rows.filter((r) => scope === "all" || r.type === "villa"), [rows, scope]);
  const done = useMemo(() => (typeof window === "undefined" ? {} : loadDone()), [status]); // eslint-disable-line react-hooks/exhaustive-deps

  function onPick(list: FileList | null) {
    if (!list?.length) return;
    const match = (name: string) => (strict ? matchExact(name, pool) : matchFolder(name, pool));
    // Mỗi ảnh: tìm cấp thư mục nào trùng tên căn (thư mục lớn → khu vực → căn đều được); không cấp nào trùng thì lấy thư mục con cấp 1
    const map = new Map<string, { folder: string; files: File[]; id: string; docs: File[]; parent: string }>();
    const all = Array.from(list);
    const isImg = (f: File) => /^image\//.test(f.type) || /\.(jpe?g|png|webp|heic|heif)$/i.test(f.name);
    const isDoc = (f: File) => /\.(docx|txt)$/i.test(f.name) && !f.name.startsWith("~$");
    for (const f of all) {
      if (!isImg(f)) continue;
      const parts = (f.webkitRelativePath || f.name).split("/");
      let d = -1;
      let id = "";
      for (let i = 1; i <= parts.length - 2 && !id; i++) {
        id = match(parts[i]);
        if (id) d = i;
      }
      if (d < 0) d = parts.length >= 3 ? 1 : 0;
      const key = parts.slice(0, d + 1).join("/");
      const g = map.get(key) ?? { folder: parts[d], files: [], id, docs: [], parent: d >= 1 ? parts[d - 1] : "" };
      g.files.push(f);
      map.set(key, g);
    }
    // file nội dung (Word/txt) nằm trong thư mục căn
    for (const f of all) {
      if (!isDoc(f)) continue;
      const path = f.webkitRelativePath || f.name;
      for (const [key, g] of map) if (path.startsWith(key + "/")) g.docs.push(f);
    }
    const gs: Group[] = [...map.entries()]
      .map(([key, g]) => ({
        key,
        folder: g.folder,
        files: g.files.sort((a, b) => natural.compare(a.webkitRelativePath || a.name, b.webkitRelativePath || b.name)),
        productId: g.id,
        auto: !!g.id,
        suggest: g.id ? "" : matchFolder(g.folder, pool),
        docs: g.docs,
        parent: g.parent,
        create: !g.id,
        area: areaFromFolder(g.parent),
      }))
      .sort((a, b) => natural.compare(a.key, b.key));
    setGroups(gs);
    setStatus({});
    const ok = gs.filter((g) => g.productId).length;
    toast.success(`${gs.length} thư mục · ${gs.reduce((a, g) => a + g.files.length, 0)} ảnh · trùng tên ${ok} căn`);
  }

  // Báo cáo: thư mục không có căn trên web + căn trên web chưa có ảnh (lọc theo khu vực của các căn đã ghép)
  const matchedIds = new Set(groups.map((g) => g.productId).filter(Boolean));
  const unmatched = groups.filter((g) => !g.productId);
  const areas = [...new Set(pool.map((r) => r.area).filter(Boolean))].sort(natural.compare);
  const autoAreas = [...new Set(pool.filter((r) => matchedIds.has(r.id)).map((r) => r.area))];
  const [area, setArea] = useState<string | null>(null);
  const areaEff = area ?? (autoAreas.length === 1 ? autoAreas[0] : "");
  const noImg = pool.filter((r) => !r.images.length && !matchedIds.has(r.id) && (!areaEff || r.area === areaEff));
  const copyList = async (title: string, lines: string[]) => {
    try {
      await navigator.clipboard.writeText(`${title} (${lines.length}):\n` + lines.join("\n"));
      toast.success("Đã copy danh sách");
    } catch {
      toast.error("Trình duyệt chặn copy");
    }
  };

  const doneKey = (g: Group) => `${g.productId}|${g.key}|${g.files.length}`;
  const todo = groups.filter((g) => g.productId && !(skipDone && done[doneKey(g)]));

  // Thư mục chưa có căn → tạo căn mới (tên = tên thư mục, nội dung = file Word/txt, giá để trống) rồi up ảnh luôn
  const toCreate = groups.filter((g) => !g.productId && g.create);
  async function createAndUpload() {
    const missingArea = toCreate.filter((g) => !g.area.trim());
    if (missingArea.length) return void toast.error(`${missingArea.length} căn chưa có khu vực — điền ở cột “Khu vực”.`);
    if (!confirm(`Tạo ${toCreate.length} căn villa MỚI (giá để trống, nhập sau) rồi up ảnh?`)) return;
    setRunning(true);
    const taken = new Set(rows.map((r) => r.code.toLowerCase()).filter(Boolean));
    const created: VillaImgRow[] = [];
    const next = [...groups];
    for (const g of toCreate) {
      const set = (s: Status) => setStatus((p) => ({ ...p, [g.key]: s }));
      set({ kind: "work", text: "Đang tạo căn…" });
      try {
        let note = "";
        for (const d of g.docs) {
          const t = /\.txt$/i.test(d.name) ? await d.text() : await docxToText(await d.arrayBuffer());
          if (t.trim()) note += (note ? "\n\n" : "") + t.trim();
        }
        const name = cleanVillaName(g.folder);
        const guess = guessFromContent(`${name}\n${note}`);
        const input = {
          product_code: makeVillaCode(name, taken),
          product_name: name,
          type: "villa",
          area: g.area.trim(),
          bedrooms: guess.bedrooms,
          standard_guests: guess.standard_guests,
          max_guests: guess.max_guests,
          price: null,
          price_weekday: null,
          price_friday_sunday: null,
          price_saturday_holiday: null,
          discount_scheme: "uniform",
          discount_type: "percent",
          discount_value: 0,
          discount_weekday_type: "percent",
          discount_weekday_value: 0,
          discount_friday_sunday_type: "percent",
          discount_friday_sunday_value: 0,
          discount_saturday_holiday_type: "percent",
          discount_saturday_holiday_value: 0,
          pool: guess.pool,
          near_beach: false,
          sea_view: false,
          karaoke: guess.karaoke,
          bbq: guess.bbq,
          pickleball: guess.pickleball,
          near_lake: guess.near_lake,
          note: note.slice(0, 20000) || null,
        };
        const res = await fetch("/api/admin/products", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ input }) });
        const j = await res.json().catch(() => ({}));
        if (!res.ok) throw new Error(j.error || "Không tạo được căn");
        const row: VillaImgRow = { id: j.id, code: input.product_code, name, area: input.area, type: "villa", images: [] };
        created.push(row);
        const i = next.findIndex((x) => x.key === g.key);
        next[i] = { ...g, productId: j.id, auto: false, create: false };
        set({ kind: "idle", text: "Đã tạo — chờ up ảnh" });
      } catch (e) {
        set({ kind: "error", text: e instanceof Error ? e.message : "Lỗi tạo căn" });
      }
    }
    const allRows = [...rows, ...created];
    setRows(allRows);
    setGroups(next);
    setRunning(false);
    toast.success(`Đã tạo ${created.length} căn mới — bắt đầu up ảnh`);
    const ids = new Set(created.map((r) => r.id));
    await run(next.filter((g) => ids.has(g.productId)), allRows);
  }

  async function run(list: Group[] = todo, rowList: VillaImgRow[] = rows) {
    const todo = list;
    const rows = rowList;
    if (!todo.length) return void toast.message("Không có thư mục nào cần up.");
    cancel.current = false;
    setRunning(true);
    const total = todo.reduce((a, g) => a + g.files.length, 0);
    setStats({ files: total, done: 0, bytes: 0, start: Date.now() });
    let okCount = 0;
    for (const g of todo) {
      if (cancel.current) break;
      const row = rows.find((r) => r.id === g.productId)!;
      const set = (s: Status) => setStatus((p) => ({ ...p, [g.key]: s }));
      set({ kind: "work", done: 0, text: "Đang nén & up…" });
      try {
        const stamp = Date.now().toString(36);
        const base = `villa/${slug(row.code || row.name)}`;
        // xin link up cho cả căn 1 lần (ảnh to + ảnh nhỏ)
        const names = g.files.map((_, i) => `${base}/${String(i + 1).padStart(2, "0")}-${stamp}`);
        const urls: string[] = new Array(g.files.length);
        let n = 0;
        let next = 0;
        let failed = 0;
        const presigned = new Map<string, string>();
        const getLinks = async (keys: string[]) => {
          const res = await fetch("/api/admin/r2/presign", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ keys }) });
          const j = await res.json();
          if (!res.ok) throw new Error(j.error || "Không xin được link up");
          for (const [k, v] of Object.entries(j.urls as Record<string, string>)) presigned.set(k, v);
        };
        // đuôi file biết sau khi nén → xin link cho cả .webp và .jpg
        const allKeys = names.flatMap((k) => [`${k}.webp`, `${k}_t.webp`, `${k}.jpg`, `${k}_t.jpg`]);
        for (let i = 0; i < allKeys.length; i += 150) await getLinks(allKeys.slice(i, i + 150));
        const worker = async () => {
          while (next < g.files.length && !cancel.current) {
            const i = next++;
            try {
              const big = await shrinkImage(g.files[i], LARGE, 0.8);
              const small = await shrinkImage(g.files[i], THUMB, 0.72);
              const ext = big.type === "image/webp" ? "webp" : "jpg";
              const ext2 = small.type === "image/webp" ? "webp" : "jpg";
              if (ext !== ext2) throw new Error("định dạng lệch");
              await Promise.all([r2Put(presigned.get(`${names[i]}.${ext}`)!, big), r2Put(presigned.get(`${names[i]}_t.${ext}`)!, small)]);
              urls[i] = `${R2_PUBLIC_URL}/${names[i]}.${ext}`;
              setStats((s) => ({ ...s, done: s.done + 1, bytes: s.bytes + big.size + small.size }));
            } catch {
              failed++;
              setStats((s) => ({ ...s, done: s.done + 1 }));
            }
            set({ kind: "work", done: ++n, text: `${n}/${g.files.length} ảnh` });
          }
        };
        await Promise.all(Array.from({ length: PARALLEL }, worker));
        if (cancel.current) {
          set({ kind: "error", text: "Đã dừng" });
          break;
        }
        const ok = urls.filter(Boolean);
        if (!ok.length) throw new Error("Không up được ảnh nào (ảnh HEIC? mạng?)");
        const final = mode === "replace" ? ok : [...row.images, ...ok];
        const res = await fetch(`/api/admin/products/${row.id}/images`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ imageUrls: final }) });
        if (!res.ok) throw new Error((await res.json().catch(() => ({}))).error || "Không lưu được danh sách ảnh");
        setRows((rs) => rs.map((r) => (r.id === row.id ? { ...r, images: final } : r)));
        const d = loadDone();
        d[doneKey(g)] = Date.now();
        saveDone(d);
        okCount++;
        set({ kind: "done", text: `✓ ${ok.length} ảnh${failed ? ` · ${failed} ảnh lỗi (bỏ qua)` : ""}` });
      } catch (e) {
        set({ kind: "error", text: e instanceof Error ? e.message : "Lỗi" });
        if (/R2|Vercel|403/.test(String(e))) {
          toast.error(e instanceof Error ? e.message : "Lỗi R2");
          break;
        }
      }
    }
    setRunning(false);
    toast.success(`Xong ${okCount} căn.`);
  }

  const secs = stats.start ? (Date.now() - stats.start) / 1000 : 0;
  const eta = stats.done && running ? Math.round(((stats.files - stats.done) * secs) / stats.done / 60) : null;

  return (
    <div className="space-y-3 pb-24">
      <div className="space-y-3 rounded-2xl border border-border bg-white p-4">
        <div className="flex flex-wrap items-center gap-2">
          <label className={cn("flex cursor-pointer items-center gap-2 rounded-xl bg-teal px-4 py-2.5 text-[14px] font-bold text-white", running && "pointer-events-none opacity-50")}>
            <FolderOpen className="h-4 w-4" /> Chọn thư mục ảnh
            <input
              type="file"
              multiple
              className="hidden"
              // @ts-expect-error — chọn cả thư mục (Chrome/Edge/Safari đều hỗ trợ)
              webkitdirectory=""
              onChange={(e) => onPick(e.target.files)}
            />
          </label>
          <label className="flex items-center gap-1.5 text-[12.5px] font-bold text-ink">
            <input type="checkbox" checked={strict} onChange={(e) => setStrict(e.target.checked)} className="accent-teal" disabled={running} /> Chỉ ghép khi tên trùng
          </label>
          {(["villa", "all"] as const).map((s) => (
            <button key={s} onClick={() => setScope(s)} className={cn("rounded-xl px-3 py-2 text-[12.5px] font-bold", scope === s ? "bg-ink text-white" : "border border-border text-ink-muted")}>
              {s === "villa" ? "Chỉ Villa" : "Villa + Homestay + mọi loại"}
            </button>
          ))}
        </div>
        <p className="text-[12.5px] leading-relaxed text-ink-muted">
          VD: <b>Ảnh villa/</b> → <b>SS Rose Garden/</b>1.jpg, 2.jpg… · <b>Đại Dương Villa 1/</b>… — tên thư mục con = mã căn (khuyên dùng) hoặc tên căn. Mỗi ảnh được nén thành ảnh xem ~1280px và ảnh nhỏ ~480px, up 4 ảnh cùng lúc. Up bằng máy tính, cắm sạc, để tab mở đến khi xong.
        </p>
        <div className="flex flex-wrap gap-4 text-[13px]">
          <label className="flex items-center gap-1.5">
            <input type="radio" checked={mode === "replace"} onChange={() => setMode("replace")} className="accent-teal" /> Thay toàn bộ ảnh cũ của căn
          </label>
          <label className="flex items-center gap-1.5">
            <input type="radio" checked={mode === "append"} onChange={() => setMode("append")} className="accent-teal" /> Thêm vào sau ảnh đang có
          </label>
          <label className="flex items-center gap-1.5">
            <input type="checkbox" checked={skipDone} onChange={(e) => setSkipDone(e.target.checked)} className="accent-teal" /> Bỏ qua thư mục đã up xong (chạy lại sau khi mất mạng)
          </label>
        </div>
      </div>

      {groups.length > 0 && (
        <div className="grid gap-3 md:grid-cols-2">
          <div className="rounded-2xl border border-amber-300 bg-amber-50/60 p-3">
            <div className="mb-1.5 flex items-center justify-between gap-2">
              <p className="text-[13px] font-extrabold text-amber-900">Thư mục KHÔNG có căn trên web ({unmatched.length}) — tick “Tạo căn mới” để tạo + up</p>
              {unmatched.length > 0 && (
                <button onClick={() => copyList("Thư mục ảnh chưa có căn trên web", unmatched.map((g) => `${g.folder} (${g.files.length} ảnh)`))} className="text-[12px] font-bold text-teal-dark underline">
                  Copy
                </button>
              )}
            </div>
            <ul className="max-h-48 space-y-0.5 overflow-y-auto text-[12.5px] text-ink">
              {unmatched.map((g) => (
                <li key={g.key}>• {g.folder} <span className="text-ink-muted">({g.files.length} ảnh)</span></li>
              ))}
              {!unmatched.length && <li className="text-ink-muted">Không có — mọi thư mục đều trùng tên căn.</li>}
            </ul>
          </div>
          <div className="rounded-2xl border border-hot/40 bg-hot-light/40 p-3">
            <div className="mb-1.5 flex flex-wrap items-center justify-between gap-2">
              <p className="text-[13px] font-extrabold text-hot">Căn trên web CHƯA CÓ ẢNH, cũng không có thư mục ({noImg.length})</p>
              <div className="flex items-center gap-2">
                <select value={areaEff} onChange={(e) => setArea(e.target.value)} className="h-7 rounded-lg border border-border bg-white px-1.5 text-[12px]">
                  <option value="">Mọi khu vực</option>
                  {areas.map((a) => (
                    <option key={a} value={a}>{a}</option>
                  ))}
                </select>
                {noImg.length > 0 && (
                  <button onClick={() => copyList(`Căn chưa có ảnh${areaEff ? ` · ${areaEff}` : ""}`, noImg.map((r) => `${r.name}${r.code ? ` (${r.code})` : ""}`))} className="text-[12px] font-bold text-teal-dark underline">
                    Copy
                  </button>
                )}
              </div>
            </div>
            <ul className="max-h-48 space-y-0.5 overflow-y-auto text-[12.5px] text-ink">
              {noImg.map((r) => (
                <li key={r.id}>• {r.name} {r.code && <span className="text-ink-muted">· {r.code}</span>}</li>
              ))}
              {!noImg.length && <li className="text-ink-muted">Không có.</li>}
            </ul>
          </div>
        </div>
      )}

      {groups.length > 0 && (
        <div className="overflow-x-auto rounded-2xl border border-border bg-white">
          <table className="w-full min-w-[720px] text-[13px]">
            <thead className="bg-paper-dim text-left text-[11px] uppercase text-ink-muted">
              <tr>
                <th className="px-3 py-2">Thư mục</th>
                <th>Ảnh</th>
                <th>Ghép với căn</th>
                <th>Đang có</th>
                <th className="pr-3">Trạng thái</th>
              </tr>
            </thead>
            <tbody>
              {groups.map((g, gi) => {
                const st = status[g.key];
                const row = rows.find((r) => r.id === g.productId);
                const wasDone = g.productId && done[doneKey(g)];
                return (
                  <tr key={g.key} className={cn("border-t border-border/60", !g.productId && "bg-amber-50/60")}>
                    <td className="px-3 py-1.5 font-semibold text-ink" title={g.key}>
                      {g.folder}
                    </td>
                    <td>{g.files.length}</td>
                    <td className="py-1">
                      <select
                        value={g.productId}
                        disabled={running}
                        onChange={(e) => setGroups((gs) => gs.map((x, i) => (i === gi ? { ...x, productId: e.target.value, auto: false } : x)))}
                        className={cn("h-8 max-w-[300px] rounded-lg border px-2 text-[12.5px]", g.productId ? "border-border" : "border-amber-400 font-bold text-amber-800")}
                      >
                        <option value="">— Chưa ghép (bỏ qua) —</option>
                        {pool.map((r) => (
                          <option key={r.id} value={r.id}>
                            {r.name}
                            {r.code ? ` · ${r.code}` : ""} · {r.area}
                          </option>
                        ))}
                      </select>
                      {g.productId && g.auto && <span className="ml-1 text-[10.5px] text-ink-muted">trùng tên</span>}
                      {!g.productId && (
                        <div className="mt-1 flex flex-wrap items-center gap-1.5 text-[12px]">
                          <label className="flex items-center gap-1 font-bold text-teal-dark">
                            <input
                              type="checkbox"
                              checked={g.create}
                              disabled={running}
                              onChange={(e) => setGroups((gs) => gs.map((x, i) => (i === gi ? { ...x, create: e.target.checked } : x)))}
                              className="accent-teal"
                            />
                            Tạo căn mới
                          </label>
                          {g.create && (
                            <>
                              <input
                                value={g.area}
                                disabled={running}
                                placeholder="Khu vực"
                                onChange={(e) => setGroups((gs) => gs.map((x, i) => (i === gi ? { ...x, area: e.target.value } : x)))}
                                className={cn("h-7 w-28 rounded-md border px-1.5", g.area.trim() ? "border-border" : "border-hot")}
                              />
                              <span className={g.docs.length ? "text-emerald-700" : "text-ink-muted"}>
                                {g.docs.length ? `📄 ${g.docs.length} file nội dung` : "không có file nội dung"}
                              </span>
                            </>
                          )}
                        </div>
                      )}
                      {!g.productId && g.suggest && !running && (
                        <button
                          onClick={() => setGroups((gs) => gs.map((x, i) => (i === gi ? { ...x, productId: x.suggest, auto: false } : x)))}
                          className="ml-1.5 text-[11px] font-bold text-teal-dark underline"
                          title="Tên gần giống — bấm để ghép (kiểm tra kỹ trước khi up)"
                        >
                          Gợi ý: {rows.find((r) => r.id === g.suggest)?.name}
                        </button>
                      )}
                    </td>
                    <td className="text-ink-muted">{row ? `${row.images.length} ảnh` : "—"}</td>
                    <td className="pr-3">
                      {st?.kind === "work" && (
                        <span className="flex items-center gap-1 text-teal-dark">
                          <Loader2 className="h-3.5 w-3.5 animate-spin" /> {st.text}
                        </span>
                      )}
                      {st?.kind === "done" && (
                        <span className="flex items-center gap-1 text-emerald-700">
                          <CheckCircle2 className="h-3.5 w-3.5" /> {st.text}
                        </span>
                      )}
                      {st?.kind === "error" && (
                        <span className="flex items-center gap-1 text-hot">
                          <XCircle className="h-3.5 w-3.5" /> {st.text}
                        </span>
                      )}
                      {!st && wasDone && skipDone && <span className="text-[12px] text-emerald-700">Đã up trước đó</span>}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {groups.length > 0 && (
        <div className="sticky bottom-3 flex flex-wrap items-center gap-3 rounded-2xl border border-border bg-white/95 p-3 shadow-float backdrop-blur">
          {running ? (
            <button onClick={() => (cancel.current = true)} className="flex h-11 items-center gap-2 rounded-xl border border-border px-4 text-[14px] font-bold text-ink">
              <Square className="h-4 w-4" /> Dừng
            </button>
          ) : (
            <button onClick={() => run()} disabled={!todo.length} className="flex h-11 items-center gap-2 rounded-xl bg-gradient-to-r from-teal to-sand px-5 text-[14px] font-bold text-white disabled:opacity-50">
              <Upload className="h-4 w-4" /> Up {todo.length} căn ({todo.reduce((a, g) => a + g.files.length, 0)} ảnh)
            </button>
          )}
          {stats.start > 0 && (
            <span className="text-[12.5px] font-semibold text-ink-muted">
              {stats.done}/{stats.files} ảnh · {(stats.bytes / 1048576).toFixed(0)} MB
              {eta != null ? ` · còn khoảng ${eta} phút` : ""}
            </span>
          )}
          {!running && toCreate.length > 0 && (
            <button onClick={createAndUpload} className="flex h-11 items-center gap-2 rounded-xl bg-ink px-5 text-[14px] font-bold text-white">
              <Upload className="h-4 w-4" /> Tạo {toCreate.length} căn mới + up ảnh
            </button>
          )}
          {groups.some((g) => !g.productId) && (
            <span className="text-[12px] font-semibold text-amber-800">{groups.filter((g) => !g.productId).length} thư mục chưa ghép được — chọn căn ở cột “Ghép với căn” hoặc để bỏ qua.</span>
          )}
        </div>
      )}
    </div>
  );
}
