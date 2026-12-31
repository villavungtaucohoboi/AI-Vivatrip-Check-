import { test } from "node:test";
import assert from "node:assert/strict";
import { decideRoute, isCustomerPath } from "@/lib/route-guard";

const QH = "baogia.vivatrip.vn";
const at = (host: string, pathname: string, o: { sale?: boolean; admin?: boolean; search?: string; lt?: boolean } = {}) =>
  decideRoute({ host, pathname, search: o.search ?? "", sale: !!o.sale, admin: !!o.admin, lt: !!o.lt }, QH);

test("tên miền báo giá chỉ mở /bg và tài nguyên tĩnh", () => {
  assert.deepEqual(at(QH, "/bg/ABC23456"), { action: "next" });
  assert.deepEqual(at(QH, "/_next/static/chunks/a.js"), { action: "next" });
  assert.deepEqual(at(QH, "/brand/vivatrip-logo.png"), { action: "next" });
  for (const p of ["/search", "/api/search", "/admin/products", "/bao-gia", "/api/quotes", "/tours", "/bgx"]) {
    assert.deepEqual(at(QH, p, { sale: true, admin: true }), { action: "notfound" }, p);
  }
});

test("so tên miền không phân biệt hoa thường, bỏ cổng", () => {
  assert.deepEqual(at("BaoGia.vivatrip.vn:443", "/search"), { action: "notfound" });
  assert.deepEqual(at("BaoGia.vivatrip.vn:443", "/bg/X"), { action: "next" });
});

test("tên miền nội bộ: khu báo giá cần mật khẩu sale hoặc Admin", () => {
  const H = "vivatripcheck.vercel.app";
  assert.deepEqual(at(H, "/bao-gia"), { action: "redirect", to: "/bao-gia/login?next=%2Fbao-gia" });
  assert.deepEqual(at(H, "/bao-gia/abc", { search: "?x=1" }), { action: "redirect", to: "/bao-gia/login?next=%2Fbao-gia%2Fabc%3Fx%3D1" });
  assert.deepEqual(at(H, "/bao-gia", { sale: true }), { action: "next" });
  assert.deepEqual(at(H, "/bao-gia", { admin: true }), { action: "next" });
  assert.deepEqual(at(H, "/bao-gia/login"), { action: "next" });
  assert.deepEqual(at(H, "/api/quotes"), { action: "unauthorized" });
  assert.deepEqual(at(H, "/api/quotes/abc/duplicate"), { action: "unauthorized" });
  assert.deepEqual(at(H, "/api/quotes/login"), { action: "next" });
  assert.deepEqual(at(H, "/api/quotes", { sale: true }), { action: "next" });
  assert.deepEqual(at(H, "/bg/X"), { action: "next" });
  assert.deepEqual(at(H, "/search"), { action: "next" });
  assert.deepEqual(at(H, "/bao-giax"), { action: "next" });
});

test("tên miền báo giá có dấu chấm cuối (baogia.vivatrip.vn.) vẫn bị chặn", () => {
  assert.deepEqual(at("baogia.vivatrip.vn.", "/search"), { action: "notfound" });
  assert.deepEqual(at("BAOGIA.vivatrip.vn.:443", "/admin/products"), { action: "notfound" });
  assert.deepEqual(at("baogia.vivatrip.vn.", "/bg/X"), { action: "next" });
});

test("safeNext chỉ nhận đường dẫn nội bộ", async () => {
  const { safeNext } = await import("@/lib/route-guard");
  assert.equal(safeNext("/bao-gia/abc?x=1"), "/bao-gia/abc?x=1");
  for (const bad of ["//evil.com", "/\\evil.com", "/\\/evil.com", "https://evil.com", "javascript:alert(1)", "", null]) {
    assert.equal(safeNext(bad as string | null), "/bao-gia", String(bad));
  }
});

test("lịch trình tour cho khách: link 1 tour mở tự do, danh sách cần mật khẩu", async () => {
  const { ltNext } = await import("@/lib/route-guard");
  for (const H of [QH, "vivatripcheck.vercel.app"]) {
    assert.deepEqual(at(H, "/lt/dubai-6n5d"), { action: "next" }, H);
    assert.deepEqual(at(H, "/lt/dubai-6n5d/pdf"), { action: "next" }, H);
    assert.deepEqual(at(H, "/lt/login"), { action: "next" }, H);
    assert.deepEqual(at(H, "/lt"), { action: "redirect", to: "/lt/login?next=%2Flt" }, H);
    assert.deepEqual(at(H, "/lt/"), { action: "redirect", to: "/lt/login?next=%2Flt" }, H);
    assert.deepEqual(at(H, "/lt", { lt: true }), { action: "next" }, H);
    assert.deepEqual(at(H, "/lt", { sale: true, admin: true }), { action: "redirect", to: "/lt/login?next=%2Flt" }, H);
  }
  assert.deepEqual(at(QH, "/"), { action: "redirect", to: "/lt/login?next=%2Flt" });
  assert.deepEqual(at(QH, "/", { lt: true }), { action: "redirect", to: "/lt" });
  assert.deepEqual(at(QH, "/api/lt/login"), { action: "next" });
  assert.deepEqual(at(QH, "/ltx"), { action: "notfound" });
  assert.deepEqual(at(QH, "/lich-trinh/abc"), { action: "notfound" });
  assert.equal(ltNext("/lt/dubai-6n5d"), "/lt/dubai-6n5d");
  for (const bad of ["//evil.com", "https://x", "/bao-gia", "/lt/../admin", null]) assert.equal(ltNext(bad as string | null), "/lt", String(bad));
});

test("tàu cao cấp: check tự chuyển sang baogia, baogia có link ngắn", () => {
  assert.deepEqual(at("check.vivatrip.vn", "/lt/tau-cao-cap"), { action: "redirect", to: "https://baogia.vivatrip.vn/tau-cao-cap" });
  assert.deepEqual(at("check.vivatrip.vn", "/lt/tau-cao-cap/genting-dream-tet", { search: "?di=2027-02-13" }), { action: "redirect", to: "https://baogia.vivatrip.vn/tau-cao-cap/genting-dream-tet?di=2027-02-13" });
  assert.deepEqual(at("check.vivatrip.vn", "/tau/merlion.webp"), { action: "next" });
  assert.deepEqual(at(QH, "/tau-cao-cap"), { action: "rewrite", to: "/lt/tau-cao-cap" });
  assert.deepEqual(at(QH, "/tau-cao-cap/genting-dream-tet"), { action: "rewrite", to: "/lt/tau-cao-cap/genting-dream-tet" });
  assert.deepEqual(at(QH, "/lt/tau-cao-cap"), { action: "next" });
});

test("chương trình riêng: link ngắn trên baogia, check tự chuyển sang, không mở thêm đường khác", () => {
  for (const P of ["/star-navigator-20-02-2027", "/ha-long-yen-tu-quang-hanh", "/du-thuyen-cao-cap-chau-au", "/du-thuyen-cao-cap-chau-au/msc-world-europa", "/du-thuyen-cao-cap-chau-au/royal-princess-alaska", "/du-thuyen-cao-cap-chau-au/demo", "/du-thuyen-cao-cap-chau-au/demo/trang", "/du-thuyen-cao-cap-chau-au/demo/msc", "/du-thuyen-cao-cap-chau-au/demo/alaska"]) {
    assert.deepEqual(at(QH, P), { action: "rewrite", to: `/lt${P}` });
    assert.deepEqual(at("check.vivatrip.vn", P), { action: "redirect", to: `https://baogia.vivatrip.vn${P}` });
    assert.deepEqual(at("check.vivatrip.vn", `/lt${P}`), { action: "redirect", to: `https://baogia.vivatrip.vn${P}` });
    assert.deepEqual(at(QH, `${P}/khac`), { action: "notfound" });
    assert.deepEqual(at(QH, "/star-navigator"), { action: "notfound" });
    assert.equal(isCustomerPath(P), true);
  }
});

test("link MSC World Europa cũ tự chuyển sang link mới", () => {
  const to = "https://baogia.vivatrip.vn/du-thuyen-cao-cap-chau-au/msc-world-europa";
  for (const h of [QH, "check.vivatrip.vn"]) for (const p of ["/msc-world-europa", "/lt/msc-world-europa"]) assert.deepEqual(at(h, p), { action: "redirect", to }, h + p);
});

test("trang gửi khách không hiện thanh công cụ nội bộ", () => {
  for (const p of ["/tau-cao-cap", "/tau-cao-cap/genting-dream-tet", "/lt", "/lt/tau-cao-cap", "/lt/dubai-6n5d", "/bg/ABC23456", "/cruises/abc"]) assert.equal(isCustomerPath(p), true, p);
  for (const p of ["/", "/search", "/cruises", "/admin", "/bao-gia", "/tau-khac"]) assert.equal(isCustomerPath(p), false, p);
});
