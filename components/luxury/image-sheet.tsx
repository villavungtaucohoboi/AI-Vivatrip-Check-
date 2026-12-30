"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { Copy, Download, Loader2, Send, X } from "lucide-react";
import { toast } from "sonner";
import { cn } from "@/lib/utils";
import { inApp } from "./pdf-buttons";

type Kind = "gon" | "bo";
type Pic = { file: File; url: string };

/** Trọn bộ ảnh về trong 1 lần tải: mỗi ảnh gồm 4 byte độ dài rồi tới nội dung (xem route ./anh) */
function split(b: ArrayBuffer) {
  const out: Blob[] = [];
  const v = new DataView(b);
  for (let i = 0; i + 4 <= b.byteLength; ) {
    const n = v.getUint32(i);
    out.push(new Blob([b.slice(i + 4, i + 4 + n)], { type: "image/jpeg" }));
    i += 4 + n;
  }
  return out;
}
/** Bộ nhớ chép của máy tính chỉ nhận ảnh PNG */
async function toPng(f: Blob) {
  const m = await createImageBitmap(f);
  const c = document.createElement("canvas");
  c.width = m.width;
  c.height = m.height;
  c.getContext("2d")!.drawImage(m, 0, 0);
  return new Promise<Blob>((ok, no) => c.toBlob((x) => (x ? ok(x) : no(new Error())), "image/png"));
}

/** Bảng gửi lịch trình bằng ảnh: xem trước rồi gửi / chép / lưu */
export function ImageSheet({ path, file, onClose }: { path: string; file: string; onClose: () => void }) {
  const [kind, setKind] = useState<Kind>("gon");
  const [pics, setPics] = useState<Partial<Record<Kind, Pic[]>>>({});
  const [failed, setFailed] = useState(false);
  const urls = useRef<string[]>([]);
  const box = useRef<HTMLDivElement>(null);
  const list = pics[kind];

  const get = useCallback(async (k: Kind, signal: AbortSignal) => {
    setFailed(false);
    try {
      const res = await fetch(k === "bo" ? `${path}&bo=1` : path, { signal });
      if (!res.ok) throw new Error();
      const blobs = k === "bo" ? split(await res.arrayBuffer()) : [await res.blob()];
      if (!blobs.length) throw new Error();
      const made = blobs.map((b, i) => {
        const f = new File([b], `${file}${k === "bo" ? `-${String(i + 1).padStart(2, "0")}` : ""}.jpg`, { type: "image/jpeg" });
        const url = URL.createObjectURL(f);
        urls.current.push(url);
        return { file: f, url };
      });
      setPics((p) => ({ ...p, [k]: made }));
    } catch {
      if (!signal.aborted) setFailed(true);
    }
  }, [path, file]);

  useEffect(() => {
    if (list || failed) return;
    const a = new AbortController();
    get(kind, a.signal);
    return () => a.abort();
  }, [kind, list, failed, get]);

  useEffect(() => {
    const back = document.activeElement as HTMLElement | null;
    const made = urls.current;
    const key = (e: KeyboardEvent) => {
      if (e.key === "Escape") return onClose();
      if (e.key !== "Tab") return;
      const all = [...(box.current?.querySelectorAll<HTMLElement>("button:not(:disabled), [tabindex='0']") ?? [])];
      const [first, last] = [all[0], all[all.length - 1]];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    };
    document.addEventListener("keydown", key);
    document.body.style.overflow = "hidden";
    box.current?.querySelector("button")?.focus();
    return () => {
      document.removeEventListener("keydown", key);
      document.body.style.overflow = "";
      made.forEach((u) => URL.revokeObjectURL(u));
      back?.focus();
    };
  }, [onClose]);

  const touch = window.matchMedia("(pointer: coarse)").matches;
  const ios = /iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
  const chat = inApp();
  const canSend = touch && !chat && !!list && !!navigator.canShare?.({ files: list.map((x) => x.file) });

  async function send() {
    try {
      await navigator.share({ files: list!.map((x) => x.file) });
    } catch (e) {
      if ((e as Error).name !== "AbortError") toast.error("Máy chưa gửi được. Bạn nhấn giữ vào ảnh để lưu rồi gửi nhé.");
    }
  }
  async function copy() {
    try {
      await navigator.clipboard.write([new ClipboardItem({ "image/png": toPng(list![0].file) })]);
      toast.success("Đã chép ảnh. Mở Zalo, bấm Ctrl + V để gửi.");
    } catch {
      toast.error("Trình duyệt không cho chép ảnh. Bạn bấm Lưu về máy nhé.");
    }
  }
  async function save() {
    for (const { file: f, url } of list!) {
      const a = document.createElement("a");
      a.href = url;
      a.download = f.name;
      a.click();
      await new Promise((r) => setTimeout(r, 250)); // tải liền nhau quá nhanh thì trình duyệt bỏ bớt ảnh
    }
    toast.success(list!.length > 1 ? `Đã lưu ${list!.length} ảnh về máy.` : "Đã lưu ảnh về máy.");
  }

  const hint = chat
    ? "Nhấn giữ vào ảnh để lưu hoặc gửi."
    : canSend
      ? ios ? "Muốn lưu vào máy: bấm Gửi ảnh, rồi chọn Lưu hình ảnh." : "Bấm Gửi ảnh rồi chọn Zalo."
      : kind === "gon" ? "Chép ảnh rồi dán thẳng vào khung chat Zalo." : "Lưu về máy, rồi kéo cả bộ ảnh vào khung chat Zalo.";
  const main = "bg-gradient-to-r from-teal to-coral text-white";
  const soft = "bg-sea-light text-sea";
  const btn = "flex h-12 flex-1 items-center justify-center gap-2 whitespace-nowrap rounded-full px-4 text-[15.5px] font-bold disabled:opacity-50";

  return createPortal(
    <div className="fixed inset-0 z-[60] flex items-end justify-center sm:items-center sm:p-5">
      <div className="absolute inset-0 bg-sea/70" onClick={onClose} />
      <div ref={box} role="dialog" aria-modal="true" aria-label="Gửi lịch trình bằng ảnh" className="relative flex h-[92dvh] w-full flex-col rounded-t-3xl bg-white text-ink sm:h-[88vh] sm:max-w-[520px] sm:rounded-3xl">
        <div className="flex items-center justify-between pl-5 pr-2 pt-2">
          <h2 className="text-[19px] font-bold text-sea">Gửi lịch trình bằng ảnh</h2>
          <button type="button" onClick={onClose} aria-label="Đóng" className="flex h-11 w-11 items-center justify-center rounded-full text-ink-muted hover:bg-sea-light"><X className="h-5 w-5" /></button>
        </div>
        <div className="mx-5 mt-1 grid grid-cols-2 rounded-full bg-sea-light p-1" role="group" aria-label="Chọn kiểu ảnh">
          {([["gon", "1 ảnh tóm tắt"], ["bo", pics.bo ? `Trọn bộ ${pics.bo.length} ảnh` : "Trọn bộ ảnh"]] as const).map(([k, label]) => (
            <button key={k} type="button" aria-pressed={kind === k} onClick={() => { setFailed(false); setKind(k); }} className={cn("h-11 rounded-full text-[15px] font-bold", kind === k ? "bg-sea text-white" : "text-sea")}>{label}</button>
          ))}
        </div>
        <div key={kind} tabIndex={0} aria-label="Xem trước ảnh" className={cn("mt-3 min-h-0 flex-1 bg-[#dfe9ee]", kind === "gon" ? "overflow-y-auto px-5 py-4" : "flex snap-x snap-mandatory gap-3 overflow-x-auto px-5 py-4")}>
          {list?.map((x, i) => (
            // eslint-disable-next-line @next/next/no-img-element
            <img key={x.url} src={x.url} alt={kind === "gon" ? "Ảnh tóm tắt lịch trình" : `Ảnh ${i + 1} trên ${list.length}`} className={kind === "gon" ? "mx-auto block w-full max-w-[420px]" : "h-full w-auto max-w-[86%] shrink-0 snap-center self-center object-contain"} />
          ))}
          {!list && (
            <div className="flex h-full w-full flex-col items-center justify-center gap-3 px-6 text-center text-[15.5px] text-sea" role="status">
              {failed ? (
                <>
                  <p>Chưa tạo được ảnh. Kiểm tra mạng rồi thử lại.</p>
                  <button type="button" onClick={() => setFailed(false)} className="h-11 rounded-full bg-sea px-6 font-bold text-white">Thử lại</button>
                </>
              ) : (
                <>
                  <Loader2 className="h-7 w-7 animate-spin" />
                  <p><b>Đang tạo ảnh</b><br />{kind === "bo" ? "Lần đầu mất khoảng 15–30 giây." : "Lần đầu mất khoảng 10 giây."}</p>
                </>
              )}
            </div>
          )}
        </div>
        <div className="px-5 pb-[max(16px,env(safe-area-inset-bottom))] pt-3">
          <p className="text-center text-[14.5px] text-ink-muted">{hint}</p>
          {!chat && (
            <div className="mt-2.5 flex gap-2.5">
              {canSend && <button type="button" onClick={send} className={`${btn} ${main}`}><Send className="h-5 w-5" /> Gửi ảnh</button>}
              {!touch && kind === "gon" && <button type="button" disabled={!list} onClick={copy} className={`${btn} ${main}`}><Copy className="h-5 w-5" /> Chép ảnh</button>}
              {!(ios && canSend) && <button type="button" disabled={!list} onClick={save} className={cn(btn, canSend || (!touch && kind === "gon") ? soft : main)}><Download className="h-5 w-5" /> {kind === "bo" ? "Lưu cả bộ" : "Lưu về máy"}</button>}
            </div>
          )}
        </div>
      </div>
    </div>,
    document.body,
  );
}
