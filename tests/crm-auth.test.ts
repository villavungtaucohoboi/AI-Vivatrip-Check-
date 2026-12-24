import { test } from "node:test";
import assert from "node:assert/strict";
import { crmMessage, isCrmPath, isCrmRequest, verifyCrmSignature } from "@/lib/crm-auth";

const b64url = (b: ArrayBuffer) => Buffer.from(b).toString("base64url");
const mk = () => crypto.subtle.generateKey({ name: "ECDSA", namedCurve: "P-256" }, true, ["sign", "verify"]) as Promise<CryptoKeyPair>;
const sign = async (k: CryptoKeyPair, ts: string, path: string) =>
  b64url(await crypto.subtle.sign({ name: "ECDSA", hash: "SHA-256" }, k.privateKey, new TextEncoder().encode(crmMessage(ts, path))));

test("chỉ mở đúng các đường CRM lấy căn", () => {
  for (const p of ["/api/crm/catalog", "/api/crm/item", "/api/crm/price", "/api/products/names", "/products/2f0c-11"]) assert.equal(isCrmPath(p), true, p);
  for (const p of ["/", "/admin", "/api/admin/session", "/api/search", "/api/products", "/products/a/b", "/payroll", "/api/crm/catalog/x", "/bao-gia"]) assert.equal(isCrmPath(p), false, p);
});

test("chữ ký: đúng khoá, đúng đường, còn hạn mới được", async () => {
  const k = await mk(), other = await mk(), jwk = await crypto.subtle.exportKey("jwk", k.publicKey);
  const ts = String(Date.now()), p = "/api/crm/catalog", sig = await sign(k, ts, p);
  assert.equal(await verifyCrmSignature(jwk, ts, sig, p), true);
  assert.equal(await verifyCrmSignature(jwk, ts, sig, "/api/crm/item"), false);
  assert.equal(await verifyCrmSignature(jwk, ts, await sign(other, ts, p), p), false);
  assert.equal(await verifyCrmSignature(jwk, ts, sig, p, Date.now() + 6 * 60_000), false);
  assert.equal(await verifyCrmSignature(jwk, ts, "sai", p), false);
});

test("lượt gọi: đọc khoá công khai từ CRM, chỉ GET, không có chữ ký thì không gọi ra ngoài", async () => {
  const k = await mk(), jwk = await crypto.subtle.exportKey("jwk", k.publicKey), old = globalThis.fetch;
  let n = 0;
  globalThis.fetch = (async (u: string) => { n++; assert.equal(String(u), "https://crm.vivatrip.vn/vc-key"); return new Response(JSON.stringify(jwk)); }) as typeof fetch;
  try {
    const ts = String(Date.now()), p = "/products/abc-1", h = new Headers({ "x-crm-ts": ts, "x-crm-sig": await sign(k, ts, p) });
    assert.equal(await isCrmRequest("GET", p, new Headers()), false);
    assert.equal(n, 0);
    assert.equal(await isCrmRequest("GET", p, h), true);
    assert.equal(await isCrmRequest("POST", p, h), false);
    assert.equal(await isCrmRequest("GET", "/api/admin/session", h), false);
    assert.equal(await isCrmRequest("GET", "/products/khac", h), false);
    assert.equal(n, 1);
  } finally { globalThis.fetch = old; }
});
