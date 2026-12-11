"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, Loader2, Sparkles } from "lucide-react";
import { toast } from "sonner";
import { AREA_SUGGESTIONS, STAY_TYPE_LABEL, type StayType } from "@/lib/ai-quote-options";
import { Field, NumIn, TextIn, fieldCls } from "@/components/quote/fields";
import { cn } from "@/lib/utils";

const QUICK = ["Team building", "Gala dinner", "Tiệc BBQ", "Có trẻ nhỏ", "Nghỉ dưỡng nhẹ nhàng", "Tâm linh"];

const addDays = (iso: string, n: number) => {
  const [y, m, d] = iso.split("-").map(Number);
  return new Date(Date.UTC(y, m - 1, d + n)).toISOString().slice(0, 10);
};

/** Form "✨ Tạo báo giá bằng AI": sale nhập đoàn + lợi nhuận → máy chủ tính giá, AI viết lịch trình → mở trình soạn */
export function AiQuoteForm({ ai }: { ai?: { claude: boolean; gemini: boolean; chatgpt: boolean } }) {
  const router = useRouter();
  const [adults, setAdults] = useState<number | null>(20);
  const [children, setChildren] = useState<number | null>(0);
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");
  const [area, setArea] = useState("");
  const [stay, setStay] = useState<StayType>("");
  const [budget, setBudget] = useState<number | null>(null);
  const [requests, setRequests] = useState("");
  const [mode, setMode] = useState<"pct" | "per_pax">("pct");
  const [profit, setProfit] = useState<number | null>(null);
  const [customer, setCustomer] = useState("");
  const [company, setCompany] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (profit == null) return toast.error("Nhập lợi nhuận (% hoặc số tiền/khách) — có thể nhập 0.");
    setBusy(true);
    try {
      const r = await fetch("/api/quotes/ai", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ adults, children, date_from: from, date_to: to, area, stay_type: stay, budget, requests, profit: { mode, value: profit }, customer_name: customer, company }),
      });
      const d = await r.json().catch(() => ({}));
      if (!r.ok) throw new Error(d.error ?? "Không tạo được báo giá");
      if (d.usedAI) toast.success("AI đã soạn xong — kiểm tra & sửa trước khi gửi khách");
      else toast.warning(`Đã tạo bản nháp tự động (không dùng AI${d.aiError ? `: ${d.aiError}` : ""})`);
      if (!d.candidateCount) toast.warning("Không tìm thấy nơi ở phù hợp trong kho cho khu vực / số khách này — hãy chọn nơi ở thủ công.");
      router.push(`/bao-gia/${d.quote.id}`);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Lỗi");
      setBusy(false);
    }
  }

  const chip = (on: boolean) => cn("h-9 rounded-lg px-3 text-[13px] font-bold", on ? "bg-teal text-white" : "border border-border bg-white text-ink");

  return (
    <main className="mx-auto max-w-3xl px-4 py-5 sm:px-6">
      <Link href="/bao-gia" className="mb-3 inline-flex items-center gap-1 text-[13px] font-semibold text-ink-muted">
        <ArrowLeft className="h-4 w-4" /> Danh sách báo giá
      </Link>
      <h1 className="flex items-center gap-2 font-display text-[24px] font-bold text-ink">
        <Sparkles className="h-6 w-6 text-teal" /> Tạo báo giá bằng AI
      </h1>
      <p className="mb-4 text-[13.5px] text-ink-muted">
        Nhập thông tin đoàn — hệ thống tự chọn 2–3 nơi ở trong kho đủ chỗ, tính giá đúng ngày, cộng xe, ăn, vé tham quan; AI viết tên chương trình và lịch trình từng ngày. Giá luôn do hệ thống tính, sau đó
        bạn sửa được mọi thứ trong trình soạn.
      </p>

      {ai && (
        <div className="mb-4 flex flex-wrap gap-1.5 text-[12px] font-semibold">
          {([
            ["Claude · viết báo giá (chính)", ai.claude],
            ["Gemini · dự phòng + tra cứu", ai.gemini],
            ["ChatGPT · vẽ ảnh", ai.chatgpt],
          ] as const).map(([label, on]) => (
            <span key={label} className={on ? "rounded-full bg-teal/10 px-2.5 py-1 text-teal" : "rounded-full bg-black/5 px-2.5 py-1 text-ink-muted"}>
              {on ? "✓" : "○"} {label}{on ? "" : " — chưa cài"}
            </span>
          ))}
        </div>
      )}

      <form onSubmit={submit} className="space-y-4">
        <section className="rounded-2xl border border-border bg-white p-4">
          <h2 className="mb-2.5 text-[12px] font-extrabold uppercase tracking-wider text-ink-muted">Đoàn khách</h2>
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
            <Field label="Người lớn *">
              <NumIn value={adults} onChange={setAdults} placeholder="VD: 20" />
            </Field>
            <Field label="Trẻ em">
              <NumIn value={children} onChange={setChildren} placeholder="0" />
            </Field>
            <Field label="Ngày đi *">
              <TextIn
                type="date"
                value={from}
                onChange={(v) => {
                  setFrom(v);
                  if (v && (!to || to <= v)) setTo(addDays(v, 1));
                }}
              />
            </Field>
            <Field label="Ngày về *">
              <TextIn type="date" value={to} onChange={setTo} />
            </Field>
            <Field label="Khách hàng (tuỳ chọn)" className="col-span-2">
              <TextIn value={customer} onChange={setCustomer} placeholder="VD: Chị Lan" />
            </Field>
            <Field label="Công ty / đoàn (tuỳ chọn)" className="col-span-2">
              <TextIn value={company} onChange={setCompany} placeholder="VD: Công ty ABC" />
            </Field>
          </div>
        </section>

        <section className="rounded-2xl border border-border bg-white p-4">
          <h2 className="mb-2.5 text-[12px] font-extrabold uppercase tracking-wider text-ink-muted">Điểm đến & nơi ở</h2>
          <Field label="Khu vực * (gõ hoặc chọn)">
            <input list="ai-areas" value={area} onChange={(e) => setArea(e.target.value)} placeholder="VD: Ba Vì, Tam Đảo, Hạ Long…" className={fieldCls} />
            <datalist id="ai-areas">
              {AREA_SUGGESTIONS.map((a) => (
                <option key={a} value={a} />
              ))}
            </datalist>
          </Field>
          <div className="mt-2 flex flex-wrap gap-1.5">
            {AREA_SUGGESTIONS.slice(0, 10).map((a) => (
              <button type="button" key={a} onClick={() => setArea(a)} className={cn("h-8 rounded-full px-3 text-[12.5px] font-semibold", area === a ? "bg-teal text-white" : "bg-paper-dim text-ink")}>
                {a}
              </button>
            ))}
          </div>
          <p className="mb-1 mt-3 text-[11.5px] font-semibold text-ink-muted">Loại nơi ở</p>
          <div className="flex flex-wrap gap-1.5">
            {(Object.keys(STAY_TYPE_LABEL) as StayType[]).map((k) => (
              <button type="button" key={k} onClick={() => setStay(k)} className={chip(stay === k)}>
                {STAY_TYPE_LABEL[k]}
              </button>
            ))}
          </div>
          <div className="mt-3 grid gap-2 sm:grid-cols-2">
            <Field label="Ngân sách dự kiến / khách (tuỳ chọn)">
              <NumIn value={budget} onChange={setBudget} placeholder="VD: 2.500.000" />
            </Field>
          </div>
          <Field label="Yêu cầu thêm" className="mt-2">
            <textarea value={requests} onChange={(e) => setRequests(e.target.value)} rows={2} placeholder="VD: team building buổi sáng ngày 2, gala dinner tối ngày 1, có 3 bé dưới 5 tuổi…" className={cn(fieldCls, "h-auto py-2")} />
          </Field>
          <div className="mt-2 flex flex-wrap gap-1.5">
            {QUICK.map((x) => (
              <button type="button" key={x} onClick={() => setRequests((r) => (r.toLowerCase().includes(x.toLowerCase()) ? r : [r.trim(), x].filter(Boolean).join(", ")))} className="h-8 rounded-full bg-paper-dim px-3 text-[12.5px] font-semibold text-ink">
                + {x}
              </button>
            ))}
          </div>
        </section>

        <section className="rounded-2xl border-2 border-teal/30 bg-white p-4">
          <h2 className="mb-1 text-[12px] font-extrabold uppercase tracking-wider text-teal-dark">Lợi nhuận (chỉ sale thấy) *</h2>
          <p className="mb-2.5 text-[12.5px] text-ink-muted">Giá bán = giá thu về (phòng theo bảng giá kho, xe / ăn / vé theo bảng giá tham khảo) + lợi nhuận bạn nhập. Khách không thấy giá thu về.</p>
          <div className="flex flex-wrap items-end gap-2">
            <div className="flex gap-1.5">
              <button type="button" onClick={() => setMode("pct")} className={chip(mode === "pct")}>
                Theo %
              </button>
              <button type="button" onClick={() => setMode("per_pax")} className={chip(mode === "per_pax")}>
                Số tiền / khách
              </button>
            </div>
            <Field label={mode === "pct" ? "Lợi nhuận (%)" : "Lợi nhuận mỗi khách (đ)"} className="w-48">
              <NumIn value={profit} onChange={setProfit} placeholder={mode === "pct" ? "VD: 15" : "VD: 300.000"} />
            </Field>
          </div>
        </section>

        <button type="submit" disabled={busy} className="flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-teal to-sand text-[15px] font-bold text-white shadow-card disabled:opacity-70">
          {busy ? (
            <>
              <Loader2 className="h-5 w-5 animate-spin" /> Đang chọn nơi ở, tính giá & viết lịch trình… (10–40 giây)
            </>
          ) : (
            <>
              <Sparkles className="h-5 w-5" /> Tạo báo giá
            </>
          )}
        </button>
      </form>
    </main>
  );
}
