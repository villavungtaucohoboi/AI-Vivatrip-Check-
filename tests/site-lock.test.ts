import { test } from "node:test";
import assert from "node:assert/strict";
import { hashSitePassword, isSiteLockOpenPath, siteNext, siteToken } from "@/lib/site-lock";
import { isSaleTokenValid } from "@/lib/sale-auth";

test("trang gửi khách + trang nhập khoá + file tĩnh mở tự do", () => {
  for (const p of ["/lt/tau-cao-cap", "/lt/tau-cao-cap/pdf", "/lt", "/lt/login", "/api/lt/login", "/bg/ABC23456", "/lich-trinh/123", "/api/lich-trinh/123/pdf", "/cruises/abc", "/khoa", "/api/khoa/login", "/_next/static/a.js", "/brand/vivatrip-logo.png", "/icons/icon-192.png", "/tau/1.webp", "/manifest.webmanifest", "/sw.js", "/favicon.ico"]) {
    assert.equal(isSiteLockOpenPath(p), true, p);
  }
});

test("trang nội bộ cần khoá", () => {
  for (const p of ["/", "/search", "/search-resort", "/products/abc", "/cruises", "/tours", "/admin/products", "/admin/login", "/api/admin/login", "/api/search", "/bao-gia", "/payroll", "/khoax", "/bg", "/api/lich-trinh/1", "/ltx"]) {
    assert.equal(isSiteLockOpenPath(p), false, p);
  }
});

test("quay lại sau khi nhập khoá chỉ nhận đường dẫn nội bộ", () => {
  assert.equal(siteNext("/search?q=1"), "/search?q=1");
  for (const bad of [null, "", "//evil.com", "/\\evil", "https://evil.com", "/khoa"]) assert.equal(siteNext(bad), "/");
});

test("cookie hết hiệu lực khi đổi khoá", async () => {
  const h1 = await hashSitePassword("khoa-cu-123", "salt1");
  const h2 = await hashSitePassword("khoa-moi-456", "salt2");
  assert.equal(h1, await hashSitePassword("khoa-cu-123", "salt1"));
  assert.notEqual(h1, await hashSitePassword("khoa-cu-123", "salt2"));
  const t1 = await siteToken(h1);
  assert.equal(await isSaleTokenValid(t1, h1, "vivatrip-site-v1"), true);
  assert.equal(await isSaleTokenValid(t1, h2, "vivatrip-site-v1"), false);
});
