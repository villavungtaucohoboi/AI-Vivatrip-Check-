// LỊCH TRÌNH TOUR GỬI KHÁCH (in A4 / lưu PDF) — /lich-trinh/[id]
// Chỉ thông tin gửi khách được: KHÔNG có đối tác, com, số chỗ, điều khoản sale, link file gốc.
import { COMPANY } from "@/lib/quote-types";
import {
  attractionsOf,
  cleanTourName,
  hotelWorthShowing,
  isSmall,
  pairImages,
  placeImages,
  type PdfImg,
} from "@/lib/tour-pdf-layout";
import type { TourDeparture, TourWithDeps } from "@/lib/tour-types";
import { WDL, dmy, flagOf, vnd, weekday } from "@/lib/tour-utils";
import { cn } from "@/lib/utils";

/** Ảnh tour: images, thiếu thì dùng cover_url */
export function tourImages(
  t: Pick<TourWithDeps, "images" | "cover_url">,
): string[] {
  const list = (t.images ?? []).filter(Boolean);
  return list.length ? list : t.cover_url ? [t.cover_url] : [];
}

export { cleanTourName };

const H2 =
  "mb-2.5 flex items-center gap-2 font-display text-[16px] font-bold uppercase tracking-wide text-teal-dark [break-after:avoid]";
const Bar = () => (
  <span className="inline-block h-4 w-1 rounded-full bg-teal" />
);

function Photo({ img, className }: { img: PdfImg; className?: string }) {
  return (
    <figure
      className={cn(
        "relative overflow-hidden rounded-xl bg-paper-dim",
        className,
      )}
    >
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={img.src} alt={img.cap} className="h-full w-full object-cover" />
      {img.cap && (
        <figcaption className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/70 to-transparent px-2.5 pb-1.5 pt-5 text-[11px] font-semibold text-white">
          {img.cap}
        </figcaption>
      )}
    </figure>
  );
}

/** 1 ảnh: dải ngang; 2 ảnh: hai ô; 3+: lưới 3 cột */
function PhotoRow({ imgs }: { imgs: PdfImg[] }) {
  if (!imgs.length) return null;
  // 1 ảnh lớn: dải ngang; 1 ảnh nhỏ: nửa khổ (giữ độ nét); 2 ảnh: 2 ô; 3+: 3 ô
  const wide = imgs.length === 1 && !isSmall(imgs[0]);
  return (
    <div className={cn("quote-block mt-2 grid gap-1.5", wide ? "grid-cols-1" : imgs.length >= 3 ? "grid-cols-3" : "grid-cols-2")}>
      {imgs.map((img) => (
        <Photo key={img.src} img={img} className={wide ? "aspect-[21/8]" : "aspect-[4/3]"} />
      ))}
    </div>
  );
}

export function TourPdf({
  tour: t,
  departures,
}: {
  tour: TourWithDeps;
  departures: TourDeparture[];
}) {
  const placed = placeImages(
    pairImages(tourImages(t).slice(0, 12), t.image_captions),
    t.itinerary,
  );
  const spots = attractionsOf(t.itinerary, t.from_city);
  const facts = [
    t.days ? `${t.days} ngày ${t.nights ?? t.days - 1} đêm` : "",
    t.from_city ? `Khởi hành ${t.from_city}` : "",
    t.airline ? `Bay ${t.airline.split(/[,(]/)[0].trim()}` : "",
  ].filter(Boolean);
  // Các ngày cùng giá (người lớn/trẻ em/em bé/giá gạch/nhãn) gộp thành 1 ô, liệt kê ngày.
  const priceGroups: TourDeparture[][] = [];
  {
    const byKey = new Map<string, TourDeparture[]>();
    for (const d of departures) {
      const key = [d.adult, d.old_adult ?? "", d.child ?? "", d.infant ?? "", d.tag ?? ""].join("|");
      const g = byKey.get(key);
      if (g) g.push(d);
      else {
        const ng = [d];
        byKey.set(key, ng);
        priceGroups.push(ng);
      }
    }
  }
  const minDep = departures.reduce<TourDeparture | null>(
    (m, d) => (!m || d.adult < m.adult ? d : m),
    null,
  );
  const visaTitle = t.visa_notes.some((x) =>
    /visa|hộ chiếu|thị thực|passport/i.test(x),
  )
    ? "Visa & lưu ý"
    : "Thông tin thêm";

  return (
    <article className="tour-pdf quote-doc mx-auto w-full max-w-[860px] overflow-hidden bg-white [overflow-wrap:anywhere] text-[13.5px] leading-relaxed text-ink shadow-card sm:rounded-2xl print:max-w-none print:rounded-none print:shadow-none">
      <header className="flex items-center justify-between gap-4 px-5 pb-3 pt-4 sm:px-8">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/brand/vivatrip-logo.png"
          alt="VivaTrip"
          className="h-9 w-auto sm:h-11"
        />
        <div className="hidden text-right text-[11px] leading-snug text-ink-muted sm:block print:block">
          <p className="text-[12px] font-bold text-ink">{COMPANY.name}</p>
          <p>{COMPANY.address}</p>
          <p>
            {COMPANY.hotline} · {COMPANY.email} · {COMPANY.website}
          </p>
        </div>
      </header>

      {/* Ảnh bìa + tên tour. Ảnh bìa nhỏ (ảnh Google Docs ~300px) thì đặt cạnh tên tour, không phóng tràn khổ */}
      {placed.hero && isSmall(placed.hero) ? (
        <section className="quote-block mx-5 grid overflow-hidden rounded-2xl bg-gradient-to-br from-teal-dark via-teal to-coral sm:mx-8 sm:grid-cols-[1fr_42%] print:grid-cols-[1fr_42%]">
          <div className="flex flex-col justify-center px-5 py-5 sm:px-7">
          <p className="text-[12.5px] font-bold uppercase tracking-[0.18em] text-white/90">
            {flagOf(t)} {t.country}
            {t.days ? ` · ${t.days}N${t.nights ?? t.days - 1}Đ` : ""}
          </p>
          <h1 className="mt-1 font-display text-[26px] font-bold leading-tight text-white sm:text-[30px]">{cleanTourName(t.name)}</h1>
          {(spots.length > 0 || t.route_text) && (
            <p className="mt-2 text-[13.5px] font-semibold leading-snug text-white">
              <span className="mr-1">📍</span>
              {spots.length ? spots.join("  ·  ") : t.route_text}
            </p>
          )}
          </div>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={placed.hero.src} alt={placed.hero.cap} className="h-full min-h-[200px] w-full object-cover" />
        </section>
      ) : (
        <section className="quote-block relative mx-5 overflow-hidden rounded-2xl bg-gradient-to-br from-teal-dark via-teal to-coral sm:mx-8">
          {placed.hero && (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={placed.hero.src} alt={placed.hero.cap} className="absolute inset-0 h-full w-full object-cover" />
          )}
          <div
            className={cn(
              "relative flex flex-col justify-end px-5 pb-5 sm:px-7",
              placed.hero ? "min-h-[330px] bg-gradient-to-t from-black/85 via-black/40 to-black/0 pt-24" : "pt-6",
            )}
          >
          <p className="text-[12.5px] font-bold uppercase tracking-[0.18em] text-white/90">
            {flagOf(t)} {t.country}
            {t.days ? ` · ${t.days}N${t.nights ?? t.days - 1}Đ` : ""}
          </p>
          <h1 className="mt-1 font-display text-[26px] font-bold leading-tight text-white sm:text-[30px]">{cleanTourName(t.name)}</h1>
          {(spots.length > 0 || t.route_text) && (
            <p className="mt-2 text-[13.5px] font-semibold leading-snug text-white">
              <span className="mr-1">📍</span>
              {spots.length ? spots.join("  ·  ") : t.route_text}
            </p>
          )}
          </div>
        </section>
      )}

      {/* Thông tin nhanh + giá từ */}
      <div className="quote-block mx-5 mt-3 flex flex-wrap items-center gap-2 sm:mx-8">
        {facts.map((f) => (
          <span
            key={f}
            className="rounded-full bg-teal-light px-3 py-1 text-[12px] font-bold text-teal-dark"
          >
            {f}
          </span>
        ))}
        {minDep && (
          <span className="ml-auto rounded-full bg-gradient-to-r from-teal to-coral px-3.5 py-1 text-[12.5px] font-bold text-white">
            Chỉ từ {vnd(minDep.adult)}/khách
          </span>
        )}
      </div>

      {/* Điểm nổi bật */}
      {t.highlights.length > 0 && (
        <section className="quote-block mx-5 mt-5 rounded-2xl bg-gradient-to-br from-teal-light to-sand-light p-4 sm:mx-8">
          <h2 className={H2}>
            <Bar /> Điểm nổi bật của tour
          </h2>
          <ul className="grid gap-1.5 sm:grid-cols-2 print:grid-cols-2">
            {t.highlights.map((h) => (
              <li key={h} className="flex gap-2">
                <span className="mt-[3px] flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-teal text-[10px] font-bold text-white">
                  ✓
                </span>
                <span>{h}</span>
              </li>
            ))}
          </ul>
        </section>
      )}

      {/* Lịch trình xen ảnh */}
      {t.itinerary.length > 0 && (
        <section className="mt-6 px-5 sm:px-8">
          <h2 className={H2}>
            <Bar /> Lịch trình chi tiết
          </h2>
          <ol className="space-y-4">
            {t.itinerary.map((d, i) => (
              <li key={i}>
                {/* tiêu đề ngày luôn đi cùng dòng đầu tiên — không bị bỏ lơ lửng cuối trang */}
                <div className="quote-block">
                  <div className="flex items-start gap-2.5">
                    <span className="flex h-11 w-11 shrink-0 flex-col items-center justify-center rounded-xl bg-teal text-white">
                      <span className="text-[8.5px] font-bold uppercase leading-none">
                        Ngày
                      </span>
                      <span className="font-display text-[17px] font-bold leading-none">
                        {i + 1}
                      </span>
                    </span>
                    <div className="min-w-0 pt-0.5">
                      <p className="font-display text-[15px] font-bold leading-snug text-ink">
                        {d.t}
                      </p>
                      {d.meals && (
                        <p className="text-[11.5px] font-semibold text-emerald-700">
                          🍽 Bữa ăn: {d.meals}
                        </p>
                      )}
                    </div>
                  </div>
                  {d.items
                    .filter(Boolean)
                    .slice(0, 1)
                    .map((x, j) => (
                      <p key={j} className="mt-1.5 text-[13px] sm:pl-[54px] print:pl-[54px]">
                        • {x}
                      </p>
                    ))}
                </div>
                <div className="mt-0.5 space-y-0.5 text-[13px] sm:pl-[54px] print:pl-[54px]">
                  {d.items
                    .filter(Boolean)
                    .slice(1)
                    .map((x, j) => (
                      <p key={j}>• {x}</p>
                    ))}
                  {hotelWorthShowing(d.hotel) && (
                    <p className="text-[12px] text-ink-muted">
                      🏨 Nghỉ đêm: {d.hotel}
                    </p>
                  )}
                </div>
                <div className="sm:pl-[54px] print:pl-[54px]">
                  <PhotoRow imgs={placed.byDay[i] ?? []} />
                </div>
              </li>
            ))}
          </ol>
          {placed.rest.length > 0 && (
            <div className="mt-4">
              <PhotoRow imgs={placed.rest.slice(0, 3)} />
              <PhotoRow imgs={placed.rest.slice(3, 6)} />
            </div>
          )}
        </section>
      )}

      {/* Giá */}
      {departures.length > 0 && (
        <section className="quote-block mx-5 mt-7 overflow-hidden rounded-2xl border-2 border-teal sm:mx-8">
          <div className="flex flex-wrap items-end justify-between gap-3 bg-gradient-to-r from-teal-dark via-teal to-coral px-5 py-4 text-white">
            <div>
              <p className="text-[12px] font-bold uppercase tracking-[0.18em] text-white/90">
                Giá tour trọn gói
              </p>
              {minDep && (
                <p className="font-display text-[30px] font-bold leading-tight">
                  {departures.length > 1 && (
                    <span className="mr-1.5 text-[15px] font-semibold">
                      chỉ từ
                    </span>
                  )}
                  {vnd(minDep.adult)}
                  <span className="ml-1 text-[14px] font-semibold">/khách</span>
                </p>
              )}
            </div>
            <p className="text-left text-[12px] font-semibold leading-snug text-white/95 sm:text-right">
              {departures.length === 1
                ? "Khởi hành"
                : `${departures.length} ngày khởi hành`}
              <br />
              <b className="text-[14px]">
                {departures.length === 1
                  ? dmy(departures[0].depart_date)
                  : `${dmy(departures[0].depart_date).slice(0, 5)} → ${dmy(departures[departures.length - 1].depart_date)}`}
              </b>
            </p>
          </div>
          <div
            className={cn(
              "grid gap-2 bg-sand-light/50 p-3",
              priceGroups.length === 1
                ? "grid-cols-1"
                : "grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 print:grid-cols-3",
            )}
          >
            {priceGroups.map((g) => {
              const d = g[0];
              return (
              <div
                key={d.depart_date}
                className={cn(
                  "quote-row rounded-xl border border-border bg-white p-3",
                  g.length > 1 && priceGroups.length > 1 && "sm:col-span-2 lg:col-span-3 print:col-span-3",
                )}
              >
                <div className="flex items-start justify-between gap-1">
                  {g.length === 1 ? (
                    <p className="whitespace-nowrap font-display text-[15px] font-bold text-ink">
                      {dmy(d.depart_date)}{" "}
                      <span className="text-[11px] font-semibold text-ink-muted">
                        {WDL[weekday(d.depart_date)]}
                      </span>
                    </p>
                  ) : (
                    <div>
                      <p className="text-[11px] font-semibold text-ink-muted">
                        {g.length} ngày khởi hành cùng giá
                      </p>
                      <div className="mt-1 flex flex-wrap gap-1.5">
                        {g.map((x) => (
                          <span
                            key={x.depart_date}
                            className="whitespace-nowrap rounded-lg bg-sand-light px-2 py-0.5 text-[13px] font-bold text-ink"
                          >
                            {dmy(x.depart_date).slice(0, 5)}{" "}
                            <span className="text-[10.5px] font-semibold text-ink-muted">
                              {WDL[weekday(x.depart_date)]}
                            </span>
                          </span>
                        ))}
                      </div>
                    </div>
                  )}
                  {d.tag && (
                    <span className="shrink-0 whitespace-nowrap rounded bg-sand px-1.5 text-[10px] font-extrabold text-white">
                      {d.tag}
                    </span>
                  )}
                </div>
                <div
                  className={cn(
                    "mt-1.5 grid gap-x-3 gap-y-1 text-[12px]",
                    (departures.length === 1 || g.length > 1) &&
                      "sm:grid-cols-3 print:grid-cols-3",
                  )}
                >
                  <p className="flex items-baseline justify-between gap-2 sm:block print:block">
                    <span className="text-ink-muted">Người lớn</span>{" "}
                    <span className="whitespace-nowrap">
                      {d.old_adult && d.old_adult > d.adult ? (
                        <s className="mr-1 text-[11px] text-ink-muted">
                          {vnd(d.old_adult)}
                        </s>
                      ) : null}
                      <b className="text-[15px] text-hot">{vnd(d.adult)}</b>
                    </span>
                  </p>
                  <p className="flex items-baseline justify-between gap-2 sm:block print:block">
                    <span className="text-ink-muted">Trẻ em</span>{" "}
                    <b className="whitespace-nowrap">
                      {d.child != null ? vnd(d.child) : "Liên hệ"}
                    </b>
                  </p>
                  <p className="flex items-baseline justify-between gap-2 sm:block print:block">
                    <span className="text-ink-muted">Em bé</span>{" "}
                    <b className="whitespace-nowrap">
                      {d.infant != null ? vnd(d.infant) : "Liên hệ"}
                    </b>
                  </p>
                </div>
              </div>
              );
            })}
          </div>
          <p className="bg-sand-light/50 px-4 pb-3 text-[11px] text-ink-muted">
            Giá tính theo khách, áp dụng tại thời điểm gửi và có thể thay đổi
            theo tình trạng chỗ. Giá trẻ em/em bé phụ thuộc độ tuổi và giường
            ngủ — VivaTrip báo chính xác khi nhận thông tin đoàn.
          </p>
        </section>
      )}

      {/* Bao gồm / không bao gồm */}
      {(t.includes.length > 0 || t.excludes.length > 0) && (
        <div className="mt-6 grid gap-4 px-5 sm:grid-cols-2 sm:px-8 print:grid-cols-2">
          {t.includes.length > 0 && (
            <section className="rounded-2xl bg-emerald-50 p-4">
              <h2 className="mb-1.5 text-[13px] font-extrabold uppercase tracking-wider text-emerald-700 [break-after:avoid]">
                ✓ Giá tour bao gồm
              </h2>
              <ul className="list-disc space-y-0.5 pl-4 text-[12.5px]">
                {t.includes.map((x) => (
                  <li key={x}>{x}</li>
                ))}
              </ul>
            </section>
          )}
          {t.excludes.length > 0 && (
            <section className="rounded-2xl bg-hot-light/60 p-4">
              <h2 className="mb-1.5 text-[13px] font-extrabold uppercase tracking-wider text-hot [break-after:avoid]">
                ✕ Không bao gồm
              </h2>
              <ul className="list-disc space-y-0.5 pl-4 text-[12.5px]">
                {t.excludes.map((x) => (
                  <li key={x}>{x}</li>
                ))}
              </ul>
            </section>
          )}
        </div>
      )}

      {t.visa_notes.length > 0 && (
        <section className="mt-5 px-5 sm:px-8">
          <h2 className={H2}>
            <Bar /> {visaTitle}
          </h2>
          <ul className="list-disc space-y-0.5 pl-4 text-[12.5px]">
            {t.visa_notes.map((x) => (
              <li key={x}>{x}</li>
            ))}
          </ul>
        </section>
      )}

      {(t.image_credits ?? []).length > 0 && (
        <p className="mt-4 px-5 text-[9.5px] leading-snug text-ink-muted sm:px-8">
          Ảnh minh hoạ: {t.image_credits.join(" · ")}
        </p>
      )}

      <footer className="quote-block mt-6 bg-gradient-to-r from-teal-dark to-teal px-5 py-4 text-center text-[12.5px] text-white sm:px-8">
        <p className="font-display text-[15px] font-bold">
          Liên hệ VivaTrip để giữ chỗ và nhận tư vấn chi tiết
        </p>
        <p className="text-white/90">
          {COMPANY.hotline} · {COMPANY.email} · {COMPANY.website}
        </p>
      </footer>
    </article>
  );
}
