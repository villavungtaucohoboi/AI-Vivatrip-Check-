"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowLeft, KeyRound, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

type Info = { enabled: boolean; updated_at: string | null; updated_by: string | null };

export default function AdminSiteLockPage() {
  const [info, setInfo] = useState<Info | null>(null);
  const [pw, setPw] = useState("");
  const [pw2, setPw2] = useState("");
  const [by, setBy] = useState("");
  const [saving, setSaving] = useState(false);

  const load = () =>
    fetch("/api/admin/site-lock")
      .then((r) => r.json())
      .then((r) => (r.error ? toast.error(r.error) : setInfo(r)))
      .catch(() => toast.error("Không tải được thông tin khoá"));
  useEffect(() => {
    load();
  }, []);

  async function save(e: React.FormEvent) {
    e.preventDefault();
    if (pw !== pw2) return toast.error("Hai lần nhập khoá không giống nhau");
    if (!confirm("Đổi khoá? Mọi máy đang vào web sẽ phải nhập khoá mới.")) return;
    setSaving(true);
    const res = await fetch("/api/admin/site-lock", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ password: pw, updated_by: by }) });
    const r = await res.json().catch(() => ({ error: "Có lỗi xảy ra" }));
    setSaving(false);
    if (!res.ok || r.error) return toast.error(r.error ?? "Có lỗi xảy ra");
    toast.success("Đã đổi khoá. Các máy khác sẽ phải nhập khoá mới.");
    setPw("");
    setPw2("");
    load();
  }

  const days = info?.updated_at ? Math.floor((Date.now() - new Date(info.updated_at).getTime()) / 86_400_000) : null;

  return (
    <div className="mx-auto max-w-lg px-4 py-6">
      <Link href="/admin/products" className="inline-flex items-center gap-1.5 text-sm font-medium text-ink-muted hover:text-ink">
        <ArrowLeft className="h-4 w-4" /> Quản lý sản phẩm
      </Link>
      <h1 className="mt-3 flex items-center gap-2 font-display text-2xl text-ink">
        <KeyRound className="h-6 w-6 text-teal" /> Khoá trang nội bộ
      </h1>
      <p className="mt-1 text-sm text-ink-muted">
        Ai vào web cũng phải nhập khoá này. Máy đã nhập được nhớ cho đến khi đổi khoá. Trang gửi khách (lịch trình /lt/…, báo giá /bg/…, du thuyền) vẫn mở tự do.
      </p>

      <div className="mt-4 rounded-2xl border border-border bg-white p-4 text-sm">
        {!info ? (
          <span className="text-ink-muted">Đang tải…</span>
        ) : info.enabled ? (
          <>
            <b className="text-teal-dark">Đang bật khoá.</b> Đổi lần cuối: {new Date(info.updated_at!).toLocaleString("vi-VN")}
            {days != null && ` (${days} ngày trước)`}
            {info.updated_by && ` · bởi ${info.updated_by}`}
          </>
        ) : (
          <b className="text-danger">Chưa đặt khoá — web đang mở cho mọi người.</b>
        )}
      </div>

      <form onSubmit={save} className="mt-5 space-y-4">
        <div>
          <Label htmlFor="pw">Khoá mới</Label>
          <Input id="pw" type="password" required minLength={6} autoComplete="new-password" value={pw} onChange={(e) => setPw(e.target.value)} />
        </div>
        <div>
          <Label htmlFor="pw2">Nhập lại khoá mới</Label>
          <Input id="pw2" type="password" required minLength={6} autoComplete="new-password" value={pw2} onChange={(e) => setPw2(e.target.value)} />
        </div>
        <div>
          <Label htmlFor="by">Người đổi (không bắt buộc)</Label>
          <Input id="by" value={by} onChange={(e) => setBy(e.target.value)} placeholder="VD: Sale 2" />
        </div>
        <Button type="submit" size="lg" className="w-full" disabled={saving}>
          {saving && <Loader2 className="h-4 w-4 animate-spin" />}
          {info?.enabled ? "Đổi khoá" : "Đặt khoá"}
        </Button>
      </form>
    </div>
  );
}
