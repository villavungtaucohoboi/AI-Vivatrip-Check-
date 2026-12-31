import { test } from "node:test";
import assert from "node:assert/strict";
import { DEFAULT_EUROPA, cleanEuropa, describeDate, groupByMonth, lowest, todayVN, upcoming } from "@/lib/europa-tour-core";

const dep = (date: string, x = {}) => ({ date, price: null, status: "con", ...x });
test("MSC World Europa: nhận dữ liệu đúng, xếp ngày theo thứ tự", () => {
  assert.deepEqual(cleanEuropa(DEFAULT_EUROPA), DEFAULT_EUROPA);
  const x = cleanEuropa({ std: 126390000, street: null, sea: 130900000, departures: [dep("2027-06-12"), dep("2027-06-05", { price: 120000000, status: "it" })] });
  assert.ok(typeof x !== "string");
  assert.deepEqual(x.departures.map((d) => d.date), ["2027-06-05", "2027-06-12"]);
  assert.equal(x.departures[0].price, 120000000);
});
test("MSC World Europa: dữ liệu sai thì báo lỗi", () => {
  const b = { std: null, street: null, sea: null };
  for (const bad of [null, {}, { ...b, departures: "x" }, { ...b, std: -1, departures: [] }, { ...b, std: "126", departures: [] }, { ...b, departures: [null] }, { ...b, departures: [dep("")] }, { ...b, departures: [dep("2027-02-30")] }, { ...b, departures: [dep("2027-06-05"), dep("2027-06-05")] }, { ...b, departures: [dep("2027-06-05", { status: "toString" })] }, { ...b, departures: [dep("2027-06-05", { price: 5 })] }])
    assert.equal(typeof cleanEuropa(bad), "string", JSON.stringify(bad));
});
test("MSC World Europa: giá từ bỏ qua ngày hết chỗ", () => {
  const l = [dep("2027-06-05", { price: 90000000, status: "het" }), dep("2027-06-12", { price: 120000000 })] as never;
  assert.equal(lowest(DEFAULT_EUROPA, l), 120000000);
  assert.equal(lowest({ ...DEFAULT_EUROPA, std: null }, []), null);
});
test("MSC World Europa: ẩn ngày đã qua theo giờ Việt Nam, tính đúng thứ và ngày về", () => {
  assert.equal(todayVN(new Date("2027-06-04T17:00:00Z")), "2027-06-05");
  const l = [dep("2027-06-04"), dep("2027-06-05")] as never;
  assert.deepEqual(upcoming(l, "2027-06-05").map((d) => d.date), ["2027-06-05"]);
  assert.deepEqual(describeDate("2027-06-26"), { dow: "Thứ bảy", go: "26/06/2027", back: "05/07/2027" });
  assert.equal(describeDate("2027-05-28", 11).back, "07/06/2027");
});
test("MSC World Europa: gom ngày theo tháng, không lẫn năm", () => {
  const l = ["2027-05-01", "2027-05-08", "2027-06-05", "2028-06-03"].map((d) => dep(d)) as never;
  assert.deepEqual(groupByMonth(l).map((m) => [m.label, m.list.length]), [["Tháng 5/2027", 2], ["Tháng 6/2027", 1], ["Tháng 6/2028", 1]]);
  assert.deepEqual(groupByMonth([]), []);
});
