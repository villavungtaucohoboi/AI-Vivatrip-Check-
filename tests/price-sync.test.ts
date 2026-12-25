import test from "node:test";
import assert from "node:assert/strict";
import { gridText, nz, parseSheetHtml, parseTabs, sheetIdOf } from "@/lib/price-sync/sheet-html";
import { cellMoney, diffHotel, lastDate, tabNameScore } from "@/lib/price-sync/hotel";
import { diffTour, matchTours, parseDates, parseTourTab, type SyncTour } from "@/lib/price-sync/tour";

const TODAY = "2026-12-23";
const html = (rows: string[]) => `<table><tbody>${rows.map((r) => `<tr>${r}</tr>`).join("")}</tbody></table>`;
const td = (v: string, a = "") => `<td class="s" ${a}>${v}</td>`;
const grid = (rows: string[][]) => ({ rows, links: rows.map(() => [] as string[]) });

test("đọc tab: ô gộp trải ra, giữ link và chữ gạch ngang", () => {
  const g = parseSheetHtml(
    html([
      td("Loại phòng", 'rowspan="2"') + td("Tháng 12", 'colspan="2"'),
      td("CN-T5") + td("T6&amp;T7"),
      td('<a href="https://www.google.com/url?q=https://drive.google.com/x%3Fid%3D1&amp;sa=D">Villa</a>') + td('<span style="text-decoration:line-through;">2.000.000</span><br>1.800.000') + td("2.100.000"),
    ])
  );
  assert.deepEqual(g.rows[1], ["Loại phòng", "CN-T5", "T6&T7"]);
  assert.equal(g.rows[0][2], "Tháng 12");
  assert.equal(g.links[2][0], "https://drive.google.com/x?id=1");
  assert.equal(cellMoney(g.rows[2][1]), 1_800_000);
  assert.ok(gridText(g).startsWith("R1: Loại phòng | Tháng 12"));
  assert.deepEqual(parseTabs('items.push({name: "A \\x26 B", pageUrl: "x", gid: "12",initialSheet: false})'), [{ name: "A & B", gid: "12" }]);
  assert.equal(sheetIdOf("https://docs.google.com/spreadsheets/d/1AbCdEfGhIjKlMnOpQrStUvWxYz0123456789abcdefg/edit?gid=1#gid=1"), "1AbCdEfGhIjKlMnOpQrStUvWxYz0123456789abcdefg");
});

test("số tiền trong ô: nghìn/triệu, bỏ năm, điện thoại, ngày", () => {
  assert.equal(cellMoney("1.450"), 1_450_000);
  assert.equal(cellMoney("2,150,000 đ/đêm"), 2_150_000);
  for (const v of ["2027", "0942988699", "18/12/2026", "1/1 - 3/1/2027", "10%", "1.000.000 - 2.000.000"]) assert.equal(cellMoney(v), null, v);
  assert.equal(lastDate(grid([["1/1 - 28/2/2027", "Từ 1/2-28/2"]])), "2027-02-28");
});

const T = (a: string[], b: string[], c: string[], h = ["Loại phòng", "1/12 - 17/12", "18/12 - 31/12"]) => grid([h, ["Villa Room (28m2)", ...a], ["Villa Studio (40m2)", ...b], ["Villa Suite", ...c]]);
const rates = [
  { id: "a", room_type: "Villa Room", period_prices: { d: { wd: 2_450_000 }, p: { wd: 3_350_000 } } },
  { id: "b", room_type: "Villa Studio", period_prices: { d: { wd: 2_950_000 }, p: { wd: 3_750_000 } } },
  { id: "c", room_type: "Villa Suite", period_prices: { d: { wd: 3_350_000 }, p: { wd: 4_250_000 } } },
];
const periods = [
  { key: "d", name: "Đầu tháng 12", ranges: [{ from: "2026-12-01", to: "2026-12-17" }] },
  { key: "p", name: "Cao điểm", ranges: [{ from: "2026-12-18", to: "2026-12-31" }] },
];
const old = T(["2.450.000", "3.350.000"], ["2.950.000", "3.750.000"], ["3.350.000", "4.250.000"]);

test("khách sạn: chỉ báo đúng ô đối tác đã đổi số", () => {
  assert.equal(diffHotel(old, old, rates, periods).changes.length, 0);
  const d = diffHotel(T(["2.450.000", "3.500.000"], ["2.950.000", "3.750.000"], ["3.350.000", "4.250.000"]), old, rates, periods);
  assert.deepEqual(d.changes.map((c) => [c.rateId, c.periodKey, c.old, c.new]), [["a", "p", 3_350_000, 3_500_000]]);
  assert.equal(d.otherCells, 0);
  assert.equal(d.bound, 6);
});

test("khách sạn: đối tác chèn cột mới → không lệch giá sang giai đoạn khác, báo cần đọc kỹ", () => {
  const now = grid([
    ["Loại phòng", "1/12 - 17/12", "Q1/2027", "18/12 - 31/12"],
    ["Villa Room (28m2)", "2.450.000", "1.900.000", "3.350.000"],
    ["Villa Studio (40m2)", "2.950.000", "2.100.000", "3.900.000"],
    ["Villa Suite", "3.350.000", "2.500.000", "4.250.000"],
  ]);
  const d = diffHotel(now, old, rates, periods);
  assert.deepEqual(d.changes.map((c) => [c.rateId, c.periodKey, c.new]), [["b", "p", 3_900_000]]);
});

test("khách sạn: giá trên web đã cộng phụ thu (khác ô gốc) → không tự sửa", () => {
  const plus = [{ ...rates[0], period_prices: { d: { wd: 2_450_000 }, p: { wd: 3_550_000 } } }, rates[1], rates[2]];
  const d = diffHotel(T(["2.450.000", "3.500.000"], ["2.950.000", "3.750.000"], ["3.350.000", "4.250.000"]), old, plus, periods);
  assert.equal(d.changes.length, 0);
  assert.ok(d.otherCells > 0);
});

test("ghép khách sạn với tab theo tên", () => {
  assert.ok(tabNameScore("Ana Mandara Villas Đà Lạt", "ĐL - Ana Mandara") >= 0.4);
  assert.ok(tabNameScore("Wyndham Garden Hội An", "HA - Wyndham Garden Hoi An COMMIT") > tabNameScore("Wyndham Garden Hội An", "PQ - Wyndham Grand Phú Quốc"));
});

test("tour: đọc mọi kiểu ghi ngày", () => {
  const d = (s: string) => parseDates(s, TODAY);
  assert.deepEqual(d("07/02/2027 (Mùng 2 Tết)"), ["2027-02-07"]);
  assert.deepEqual(d("19/12- 23/12"), ["2026-12-19"]);
  assert.deepEqual(d("29/12- 02/01"), ["2026-12-29"]);
  assert.deepEqual(d("Tháng 01/2027: 06, 13, 20 \nTháng 02 /2027: 17, 24"), ["2027-01-06", "2027-01-13", "2027-01-20", "2027-02-17", "2027-02-24"]);
  assert.deepEqual(d("Tết Âm Lịch: 6/2, 7/2, 8/2"), ["2027-02-06", "2027-02-07", "2027-02-08"]);
  assert.deepEqual(d("Tháng 12: 30/12 - Tết Dương"), ["2026-12-30"]);
  assert.deepEqual(d("28/02/27"), ["2027-02-28"]);
  // dấu "/" ngăn các ngày trong cùng tháng (dấu hai chấm kiểu Trung Quốc)
  assert.deepEqual(d("THÁNG 1：3/4/10/11"), ["2027-01-03", "2027-01-04", "2027-01-10", "2027-01-11"]);
  assert.deepEqual(d("Tháng 02: 7/8"), ["2027-02-07", "2027-02-08"]);
  assert.deepEqual(d("Tháng 12: 29/30/31"), ["2026-12-29", "2026-12-30", "2026-12-31"]);
  assert.deepEqual(d("Tháng 12: 30/12"), ["2026-12-30"]);
  assert.deepEqual(d("Tháng 12: 1/12/26"), ["2026-12-01"]);
});

test("tour: đọc bảng, ghép tour, so ngày", () => {
  const F = "1AbCdEfGhIjKlMnOpQrStUvWx";
  const g = {
    rows: [
      ["ĐỘ DÀI", "CHƯƠNG TRÌNH", "Ngày Đi", "Giá bán", "Com Đại Lý", "Số lượng", "Đã bán", "Còn nhận"],
      ["5N4Đ", "BẮC KINH – CỔ BẮC THỦY TRẤN", "24/12", "~~22.190.000~~\n21.190.000 đ", "1.000.000 đ", "25", "18", "7"],
      ["5N4Đ", "BẮC KINH – CỔ BẮC THỦY TRẤN", "31/12", "23.490.000", "", "25", "0", "25"],
      ["5N4Đ", "THƯỢNG HẢI – Ô TRẤN", "31/12", "18.490", "800.000", "", "", ""],
    ],
    links: [[], [`https://docs.google.com/document/d/${F}/edit`], [], []],
  };
  const b = parseTourTab(g, { gid: "1", name: "TQ" }, TODAY);
  assert.equal(b.length, 2);
  assert.deepEqual(b[0].rows[0], { depart_date: "2026-12-24", adult: 21_190_000, old_adult: 22_190_000, com: 1_000_000, seats: 25, sold: 18 });
  assert.equal(b[0].rows[1].com, 1_000_000);
  assert.equal(b[1].rows[0].adult, 18_490_000);
  const dep = (depart_date: string, adult: number) => ({ depart_date, adult, old_adult: null, com: 1_000_000, seats: 25, sold: 0 });
  const tours: SyncTour[] = [
    { id: "bk", name: "Bắc Kinh – Cổ Bắc Thủy Trấn", days: 5, source_link: `https://docs.google.com/document/d/${F}/view`, departures: [dep("2026-12-24", 22_190_000), dep("2027-01-05", 20_000_000)] },
    { id: "nguoc", name: "Ô Trấn – Thượng Hải", days: 5, departures: [] },
  ];
  const m = matchTours(tours, b);
  assert.equal(m.get("bk")?.sure, true);
  assert.notEqual(m.get("nguoc")?.sure, true); // chiều ngược lại: không được coi là chắc
  assert.deepEqual(diffTour(tours[0], m.get("bk")!.blocks, TODAY).map((c) => [c.date, c.kind]), [["2026-12-24", "price"], ["2026-12-31", "add"], ["2027-01-05", "gone"]]);
  assert.equal(nz("Đà Nẵng 5*"), "da nang 5");
});
