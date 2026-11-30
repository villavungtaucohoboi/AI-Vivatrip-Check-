"use client";

import { Suspense, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Loader2, Map as MapIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { ltNext } from "@/lib/route-guard";

function LtLoginForm() {
  const router = useRouter();
  const sp = useSearchParams();
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError(null);
    const res = await fetch("/api/lt/login", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ password }) });
    const r = await res.json().catch(() => ({ error: "Có lỗi xảy ra, vui lòng thử lại." }));
    if (!res.ok || "error" in r) {
      setError(r.error ?? "Có lỗi xảy ra, vui lòng thử lại.");
      setLoading(false);
      return;
    }
    router.replace(ltNext(sp.get("next")));
    router.refresh();
  }

  return (
    <div className="flex min-h-[80dvh] items-center justify-center bg-paper px-4">
      <div className="w-full max-w-sm">
        <div className="mb-8 text-center">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/brand/vivatrip-logo.png" alt="VivaTrip" className="mx-auto mb-5 h-10 w-auto" />
          <div className="mx-auto mb-3 flex h-11 w-11 items-center justify-center rounded-2xl bg-teal text-white">
            <MapIcon className="h-5 w-5" />
          </div>
          <h1 className="font-display text-2xl text-ink">Lịch trình tour VivaTrip</h1>
          <p className="mt-1 text-sm text-ink-muted">Nhập mật khẩu để xem danh sách</p>
        </div>
        <form onSubmit={submit} className="space-y-4">
          <div>
            <Label htmlFor="password">Mật khẩu</Label>
            <Input id="password" type="password" required autoFocus value={password} onChange={(e) => setPassword(e.target.value)} placeholder="••••••••" />
          </div>
          {error && <p className="rounded-xl bg-danger-light px-3.5 py-2.5 text-sm text-danger">{error}</p>}
          <Button type="submit" className="w-full" size="lg" disabled={loading}>
            {loading && <Loader2 className="h-4 w-4 animate-spin" />}
            Vào xem
          </Button>
        </form>
      </div>
    </div>
  );
}

export default function LtLoginPage() {
  return (
    <Suspense>
      <LtLoginForm />
    </Suspense>
  );
}
