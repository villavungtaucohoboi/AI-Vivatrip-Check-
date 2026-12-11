// HOẠ TIẾT TRANG TRÍ cho slide báo giá — vẽ tay bằng SVG ngay trong trang (không dùng ảnh ngoài, không bản quyền).
// Biển: sao biển, vỏ sò, lá dừa, sóng · Núi: dãy núi nhiều lớp, rừng thông, mây · Di sản: hoa sen, mây cát tường, khung viền.
// Tất cả chỉ để trang trí: aria-hidden, không nhận chuột, không ảnh hưởng in (vẫn in ra cho đẹp).
import type { QuoteTheme } from "@/lib/quote-types";
import { cn } from "@/lib/utils";

type P = { className?: string; style?: React.CSSProperties };
const svgProps = { "aria-hidden": true, focusable: false } as const;

// ------------------------------------------------------------------ biển

/** Sao biển: 5 cánh bo tròn + chấm gai */
export function Starfish({ className, style, color = "#E8743B" }: P & { color?: string }) {
  const pts: string[] = [];
  for (let i = 0; i < 10; i++) {
    const a = -Math.PI / 2 + (i * Math.PI) / 5;
    const r = i % 2 === 0 ? 46 : 19;
    pts.push(`${(50 + r * Math.cos(a)).toFixed(1)},${(52 + r * Math.sin(a)).toFixed(1)}`);
  }
  const dots: [number, number][] = [];
  for (let k = 0; k < 5; k++) {
    const a = -Math.PI / 2 + (k * 2 * Math.PI) / 5;
    for (const r of [12, 21, 30]) dots.push([50 + r * Math.cos(a), 52 + r * Math.sin(a)]);
  }
  return (
    <svg viewBox="0 0 100 100" className={className} style={style} {...svgProps}>
      <defs>
        <radialGradient id="qs-star-g" cx="50%" cy="45%" r="60%">
          <stop offset="0" stopColor="#FFC089" />
          <stop offset="1" stopColor={color} />
        </radialGradient>
      </defs>
      <polygon points={pts.join(" ")} fill="url(#qs-star-g)" stroke="url(#qs-star-g)" strokeWidth="9" strokeLinejoin="round" />
      {dots.map(([x, y], i) => (
        <circle key={i} cx={x} cy={y} r={i % 3 === 0 ? 2.2 : 1.7} fill="#FFE3C6" opacity=".85" />
      ))}
    </svg>
  );
}

/** Vỏ sò quạt: mép lượn sóng + gân toả */
export function Shell({ className, style }: P) {
  const cx = 50, cy = 86, R = 66, n = 9;
  const a0 = (200 * Math.PI) / 180, a1 = (340 * Math.PI) / 180;
  const at = (a: number, r: number) => [cx + r * Math.cos(a), cy + r * Math.sin(a)] as const;
  const angs = Array.from({ length: n + 1 }, (_, i) => a0 + ((a1 - a0) * i) / n);
  let d = `M${cx},${cy} L${at(angs[0], R).map((v) => v.toFixed(1)).join(",")}`;
  for (let i = 0; i < n; i++) {
    const mid = (angs[i] + angs[i + 1]) / 2;
    const [qx, qy] = at(mid, R + 9);
    const [ex, ey] = at(angs[i + 1], R);
    d += ` Q${qx.toFixed(1)},${qy.toFixed(1)} ${ex.toFixed(1)},${ey.toFixed(1)}`;
  }
  d += " Z";
  return (
    <svg viewBox="0 0 100 100" className={className} style={style} {...svgProps}>
      <defs>
        <linearGradient id="qs-shell-g" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#FFF8EC" />
          <stop offset=".6" stopColor="#F6D9B8" />
          <stop offset="1" stopColor="#E7B48A" />
        </linearGradient>
      </defs>
      <path d={d} fill="url(#qs-shell-g)" stroke="#D79C6E" strokeWidth="1.2" strokeLinejoin="round" />
      {angs.slice(1, -1).map((a, i) => {
        const [x, y] = at(a, R - 2);
        return <line key={i} x1={cx} y1={cy} x2={x} y2={y} stroke="#D9A178" strokeWidth="1.4" opacity=".75" />;
      })}
      <path d={`M${cx - 13},${cy + 1} L${cx - 7},${cy - 8} L${cx + 7},${cy - 8} L${cx + 13},${cy + 1} Z`} fill="#EBC29C" stroke="#D79C6E" strokeWidth="1" />
    </svg>
  );
}

/** Tàu lá dừa: sống lá cong + lá chét hai bên */
export function PalmLeaf({ className, style, color = "var(--qs-leaf)" }: P & { color?: string }) {
  // Đường cong bậc 2 từ gốc (6,94) tới ngọn (94,20), điểm điều khiển (30,22)
  const B = (t: number) => {
    const u = 1 - t;
    return [u * u * 6 + 2 * u * t * 30 + t * t * 94, u * u * 94 + 2 * u * t * 22 + t * t * 20] as const;
  };
  const D = (t: number) => {
    const dx = 2 * (1 - t) * (30 - 6) + 2 * t * (94 - 30);
    const dy = 2 * (1 - t) * (22 - 94) + 2 * t * (20 - 22);
    const l = Math.hypot(dx, dy);
    return [dx / l, dy / l] as const;
  };
  const leaves: string[] = [];
  const N = 16;
  for (let i = 1; i <= N; i++) {
    const t = 0.08 + (i / N) * 0.88;
    const [x, y] = B(t);
    const [tx, ty] = D(t);
    // lá chét dài ở giữa, ngắn dần về ngọn; rủ xuống theo trọng lực
    const len = 44 * Math.sin(Math.PI * Math.min(0.98, t * 1.05)) + 8;
    for (const s of [1, -1]) {
      const nx = -ty * s, ny = tx * s;
      const ex = x + (nx * 0.62 + tx * 0.5) * len;
      const ey = y + (ny * 0.62 + ty * 0.5) * len + len * 0.42;
      const cx2 = x + (nx * 0.55 + tx * 0.25) * len;
      const cy2 = y + (ny * 0.55 + ty * 0.25) * len - len * 0.08;
      leaves.push(`M${x.toFixed(1)},${y.toFixed(1)} Q${cx2.toFixed(1)},${cy2.toFixed(1)} ${ex.toFixed(1)},${ey.toFixed(1)}`);
    }
  }
  return (
    <svg viewBox="-20 -20 140 140" className={className} style={style} {...svgProps}>
      <g fill="none" style={{ stroke: color }} strokeLinecap="round">
        {leaves.map((d, i) => (
          <path key={i} d={d} strokeWidth={3.4 - (i / leaves.length) * 1.6} opacity={i % 2 ? 0.85 : 1} />
        ))}
        <path d="M6,94 Q30,22 94,20" strokeWidth="3" />
      </g>
    </svg>
  );
}

/** Sóng biển nhiều lớp (đặt sát mép dưới slide) */
export function Waves({ className, style, c1 = "var(--qs-wave1)", c2 = "var(--qs-wave2)", c3 = "var(--qs-wave3)" }: P & { c1?: string; c2?: string; c3?: string }) {
  const wave = (y: number, amp: number, len: number, phase: number) => {
    let d = `M0,${y}`;
    for (let x = 0; x <= 1200; x += len / 2) {
      const up = Math.round((x + phase) / (len / 2)) % 2 === 0 ? -amp : amp;
      d += ` Q${x + len / 4},${y + up} ${x + len / 2},${y}`;
    }
    return d + ` L1200,120 L0,120 Z`;
  };
  return (
    <svg viewBox="0 0 1200 120" preserveAspectRatio="none" className={className} style={style} {...svgProps}>
      <path d={wave(46, 12, 300, 0)} style={{ fill: c1 }} opacity=".55" />
      <path d={wave(64, 10, 240, 120)} style={{ fill: c2 }} opacity=".5" />
      <path d={wave(84, 8, 200, 0)} style={{ fill: c3 }} opacity=".45" />
      <path d={wave(84, 8, 200, 0).split(" L1200")[0]} fill="none" stroke="#fff" strokeWidth="2" opacity=".6" />
    </svg>
  );
}

/** Mặt trời toả nắng */
export function Sun({ className, style, color = "#F6B24A" }: P & { color?: string }) {
  return (
    <svg viewBox="0 0 100 100" className={className} style={style} {...svgProps}>
      <circle cx="50" cy="50" r="20" fill={color} />
      {Array.from({ length: 12 }, (_, i) => {
        const a = (i * Math.PI) / 6;
        return <line key={i} x1={50 + 27 * Math.cos(a)} y1={50 + 27 * Math.sin(a)} x2={50 + 38 * Math.cos(a)} y2={50 + 38 * Math.sin(a)} stroke={color} strokeWidth="4" strokeLinecap="round" />;
      })}
    </svg>
  );
}

// ------------------------------------------------------------------ núi

/** Dãy núi nhiều lớp mờ dần + sương */
export function Mountains({ className, style, c1 = "var(--qs-m1)", c2 = "var(--qs-m2)", c3 = "var(--qs-m3)" }: P & { c1?: string; c2?: string; c3?: string }) {
  return (
    <svg viewBox="0 0 1200 260" preserveAspectRatio="none" className={className} style={style} {...svgProps}>
      <defs>
        <linearGradient id="qs-mt-fog" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#fff" stopOpacity="0" />
          <stop offset="1" stopColor="#fff" stopOpacity=".55" />
        </linearGradient>
      </defs>
      <path d="M0,150 L90,92 L160,128 L260,48 L350,118 L430,84 L520,140 L620,60 L720,126 L800,96 L900,150 L1010,70 L1110,124 L1200,96 L1200,260 L0,260 Z" style={{ fill: c1 }} opacity=".9" />
      <path d="M0,190 L110,128 L190,168 L300,104 L400,170 L500,126 L600,178 L700,112 L820,182 L930,130 L1040,176 L1130,140 L1200,160 L1200,260 L0,260 Z" style={{ fill: c2 }} opacity=".85" />
      <rect x="0" y="150" width="1200" height="60" fill="url(#qs-mt-fog)" />
      <path d="M0,228 L120,178 L230,214 L340,170 L470,222 L580,186 L700,226 L820,184 L950,224 L1070,190 L1200,214 L1200,260 L0,260 Z" style={{ fill: c3 }} opacity=".8" />
    </svg>
  );
}

/** Cụm cây thông */
export function Pines({ className, style, color = "var(--qs-leaf)" }: P & { color?: string }) {
  const tree = (x: number, h: number, k: number) => {
    const w = h * 0.42;
    const layers = [0, 0.28, 0.52].map((f, i) => {
      const top = 100 - h + f * h;
      const bw = w * (0.55 + i * 0.25);
      const bot = top + h * 0.42;
      return <path key={i} d={`M${x},${top} L${x - bw / 2},${bot} L${x + bw / 2},${bot} Z`} />;
    });
    return (
      <g key={k}>
        {layers}
        <rect x={x - 1.6} y={100 - h * 0.08} width="3.2" height={h * 0.1} />
      </g>
    );
  };
  return (
    <svg viewBox="0 0 120 100" className={className} style={style} {...svgProps}>
      <g style={{ fill: color }}>{[tree(30, 62, 0), tree(62, 92, 1), tree(92, 70, 2)]}</g>
    </svg>
  );
}

/** Đám mây mềm */
export function Cloud({ className, style, color = "#ffffff" }: P & { color?: string }) {
  return (
    <svg viewBox="0 0 200 80" className={className} style={style} {...svgProps}>
      <path d="M20,64 C4,64 4,42 22,40 C22,22 46,16 58,28 C66,8 100,6 108,28 C120,16 146,20 146,38 C166,32 188,46 176,64 Z" fill={color} />
    </svg>
  );
}

/** Đàn chim nhỏ */
export function Birds({ className, style, color = "var(--qs-muted)" }: P & { color?: string }) {
  return (
    <svg viewBox="0 0 100 40" className={className} style={style} {...svgProps}>
      <g fill="none" style={{ stroke: color }} strokeWidth="2" strokeLinecap="round">
        <path d="M8,20 q6,-7 12,0 q6,-7 12,0" />
        <path d="M44,10 q5,-6 10,0 q5,-6 10,0" />
        <path d="M70,26 q4,-5 8,0 q4,-5 8,0" />
      </g>
    </svg>
  );
}

// ------------------------------------------------------------------ di sản

/** Hoa sen nở + lá */
export function Lotus({ className, style }: P) {
  const petal = (rot: number, len: number, wid: number, fill: string) => (
    <path d={`M50,78 C${50 - wid},${78 - len * 0.45} ${50 - wid * 0.5},${78 - len * 0.9} 50,${78 - len} C${50 + wid * 0.5},${78 - len * 0.9} ${50 + wid},${78 - len * 0.45} 50,78 Z`} fill={fill} transform={`rotate(${rot} 50 78)`} />
  );
  return (
    <svg viewBox="0 0 100 100" className={className} style={style} {...svgProps}>
      <defs>
        <linearGradient id="qs-lotus-a" x1="0" y1="1" x2="0" y2="0">
          <stop offset="0" stopColor="#F5C6CC" />
          <stop offset="1" stopColor="#D9576A" />
        </linearGradient>
        <linearGradient id="qs-lotus-b" x1="0" y1="1" x2="0" y2="0">
          <stop offset="0" stopColor="#FBE3E4" />
          <stop offset="1" stopColor="#E8838F" />
        </linearGradient>
      </defs>
      <ellipse cx="50" cy="86" rx="44" ry="9" fill="#4F7A4E" opacity=".9" />
      <path d="M50,86 L50,77" stroke="#3E6A40" strokeWidth="2" />
      {petal(-62, 34, 13, "url(#qs-lotus-a)")}
      {petal(62, 34, 13, "url(#qs-lotus-a)")}
      {petal(-34, 44, 14, "url(#qs-lotus-a)")}
      {petal(34, 44, 14, "url(#qs-lotus-a)")}
      {petal(-14, 50, 13, "url(#qs-lotus-b)")}
      {petal(14, 50, 13, "url(#qs-lotus-b)")}
      {petal(0, 56, 12, "url(#qs-lotus-a)")}
    </svg>
  );
}

/** Mây cát tường (tường vân) — nét vàng kim */
export function CloudScroll({ className, style, color = "var(--qs-gold)" }: P & { color?: string }) {
  return (
    <svg viewBox="0 0 160 70" className={className} style={style} {...svgProps}>
      <g fill="none" style={{ stroke: color }} strokeWidth="3" strokeLinecap="round">
        <path d="M6,58 H120 C140,58 150,46 146,34 C142,22 126,20 120,30 C115,38 124,46 131,40" />
        <path d="M40,58 C28,58 22,46 28,36 C34,26 50,26 54,36 C57,44 50,50 44,46" />
        <path d="M70,58 C64,40 74,22 92,20 C110,18 120,32 114,42 C109,50 98,48 98,40 C98,34 106,33 108,38" />
        <path d="M22,66 H100" opacity=".6" />
      </g>
    </svg>
  );
}

// ------------------------------------------------------------------ mặc định

/** Cành lá mảnh */
export function Sprig({ className, style, color = "#EF4F58" }: P & { color?: string }) {
  return (
    <svg viewBox="0 0 100 100" className={className} style={style} {...svgProps}>
      <g fill={color}>
        <path d="M10,92 Q50,60 90,10" fill="none" stroke={color} strokeWidth="2.5" strokeLinecap="round" />
        {[0.2, 0.35, 0.5, 0.65, 0.8].map((t, i) => {
          const x = 10 + 80 * t, y = 92 - 82 * t + Math.sin(t * Math.PI) * 10;
          return (
            <g key={i}>
              <ellipse cx={x - 8} cy={y - 4} rx="9" ry="4" transform={`rotate(-50 ${x - 8} ${y - 4})`} opacity=".85" />
              <ellipse cx={x + 6} cy={y + 6} rx="9" ry="4" transform={`rotate(-10 ${x + 6} ${y + 6})`} opacity=".6" />
            </g>
          );
        })}
      </g>
    </svg>
  );
}

// ------------------------------------------------------------------ bố trí theo giao diện

type Slot = "content" | "cover" | "end";

/** Hoạ tiết góc slide theo giao diện. `slot`: slide nội dung / bìa / cuối (nền đậm). */
export function SlideDecor({ theme, slot = "content", alt = false }: { theme: QuoteTheme; slot?: Slot; alt?: boolean }) {
  const d = "qs-decor pointer-events-none absolute select-none";
  if (theme === "bien") {
    if (slot === "cover") return <Waves className={cn(d, "bottom-0 left-0 h-16 w-full sm:h-24")} c1="rgba(255,255,255,.22)" c2="rgba(255,255,255,.18)" c3="rgba(255,255,255,.22)" />;
    return (
      <>
        <PalmLeaf className={cn(d, "qs-sway -right-10 -top-12 w-36 opacity-80 sm:w-48 lg:w-56")} />
        <Starfish className={cn(d, "qs-float bottom-3 w-12 opacity-95 sm:w-16", alt ? "right-4" : "left-3")} style={{ rotate: "-14deg" }} />
        {slot === "content" && <Shell className={cn(d, "qs-float-slow bottom-2 hidden w-16 opacity-90 sm:block lg:w-20", alt ? "right-20 lg:right-24" : "left-20 lg:left-24")} style={{ rotate: "12deg" }} />}
        <Waves className={cn(d, "bottom-0 left-0 h-8 w-full opacity-70 sm:h-10")} />
      </>
    );
  }
  if (theme === "nui") {
    if (slot === "cover") return <Mountains className={cn(d, "bottom-0 left-0 h-24 w-full sm:h-36")} c1="rgba(255,255,255,.07)" c2="rgba(255,255,255,.09)" c3="rgba(255,255,255,.12)" />;
    return (
      <>
        <Mountains className={cn(d, "bottom-0 left-0 h-14 w-full opacity-60 sm:h-20")} />
        <Pines className={cn(d, "bottom-1 w-16 opacity-80 sm:w-24", alt ? "left-2" : "right-3")} />
        <Cloud className={cn(d, "qs-drift top-3 w-24 opacity-70 sm:w-32", alt ? "left-6" : "right-16")} />
        <Birds className={cn(d, "top-8 hidden w-16 opacity-50 sm:block", alt ? "right-10" : "left-[45%]")} />
      </>
    );
  }
  if (theme === "di-san") {
    if (slot === "cover") return <Lotus className={cn(d, "qs-float-slow bottom-4 right-4 w-20 opacity-95 sm:w-28")} />;
    return (
      <>
        <span className={cn(d, "qs-frame inset-2 rounded-[22px] sm:inset-3")} />
        <span className={cn(d, "qs-frame-inner inset-[11px] hidden rounded-[18px] sm:block sm:inset-[17px]")} />
        <CloudScroll className={cn(d, "right-14 top-4 w-24 opacity-70 sm:right-16 sm:w-32", alt && "-scale-x-100")} />
        <Lotus className={cn(d, "qs-float-slow bottom-3 w-14 opacity-90 sm:w-20", alt ? "right-4" : "left-4")} />
      </>
    );
  }
  return (
    <>
      <span className={cn(d, "qs-blob-a -right-16 -top-16 h-48 w-48 rounded-full blur-2xl")} />
      <span className={cn(d, "qs-blob-b -bottom-20 -left-10 h-56 w-56 rounded-full blur-2xl")} />
      <Sprig className={cn(d, "bottom-3 w-12 opacity-40 sm:w-16", alt ? "left-4" : "right-4")} />
    </>
  );
}

/** Tranh minh hoạ khi chưa có ảnh (thay khung ảnh trống) */
export function SceneArt({ theme, className }: { theme: QuoteTheme; className?: string }) {
  const box = cn("qs-scene relative overflow-hidden", className);
  if (theme === "bien")
    return (
      <div className={box} style={{ background: "linear-gradient(180deg,#FFE9DC 0%,#FFD3C0 32%,#CDEBE8 33%,#9AD6D3 70%,#FCE6D3 71%,#F8D6BC 100%)" }}>
        <Sun className="absolute left-[12%] top-[6%] w-[26%] max-w-[120px]" color="#F59A62" />
        <Waves className="absolute left-0 top-[56%] h-[18%] w-full opacity-80" />
        <PalmLeaf className="absolute -right-[8%] -top-[6%] w-[52%] max-w-[260px]" color="#7DB59F" />
        <PalmLeaf className="absolute -left-[10%] top-[18%] w-[34%] max-w-[160px] -scale-x-100 opacity-80" color="#9CC9B6" />
        <Shell className="absolute bottom-[6%] left-[16%] w-[16%] max-w-[80px] rotate-12" />
        <Starfish className="absolute bottom-[8%] right-[18%] w-[15%] max-w-[72px] -rotate-12" />
      </div>
    );
  if (theme === "nui")
    return (
      <div className={box} style={{ background: "linear-gradient(180deg,#FFF6F0 0%,#FFE8DD 50%,#FDD6C4 100%)" }}>
        <Sun className="absolute right-[14%] top-[10%] w-[18%] max-w-[90px] opacity-80" color="#F59A62" />
        <Cloud className="qs-drift absolute left-[6%] top-[14%] w-[34%] max-w-[180px] opacity-90" />
        <Birds className="absolute left-[44%] top-[20%] w-[16%] max-w-[90px]" />
        <Mountains className="absolute bottom-0 left-0 h-[70%] w-full" />
        <Cloud className="qs-drift-slow absolute bottom-[24%] right-[4%] w-[40%] max-w-[220px] opacity-70" />
        <Pines className="absolute bottom-0 left-[4%] w-[30%] max-w-[150px]" color="#A9C3AA" />
        <Pines className="absolute bottom-0 right-[2%] w-[22%] max-w-[110px]" color="#C2D5C1" />
      </div>
    );
  if (theme === "di-san")
    return (
      <div className={box} style={{ background: "radial-gradient(circle at 70% 30%,#FBC7A4 0 12%,transparent 13%),linear-gradient(180deg,#FFF4EA 0%,#FDE5D2 60%,#F6D2C2 61%,#F1BFAE 100%)" }}>
        <CloudScroll className="absolute left-[6%] top-[10%] w-[34%] max-w-[180px]" color="#E79A63" />
        <CloudScroll className="absolute right-[6%] top-[42%] w-[26%] max-w-[140px] -scale-x-100 opacity-70" color="#E79A63" />
        <Lotus className="absolute bottom-[4%] left-[10%] w-[26%] max-w-[130px]" />
        <Lotus className="absolute bottom-[8%] right-[18%] w-[18%] max-w-[90px] opacity-90" />
      </div>
    );
  return (
    <div className={box} style={{ background: "linear-gradient(135deg,#FFEDEE 0%,#FDF1E6 55%,#F7D7BF 100%)" }}>
      <Sprig className="absolute bottom-[10%] left-[10%] w-[30%] max-w-[150px] opacity-60" />
      <Sprig className="absolute right-[8%] top-[8%] w-[22%] max-w-[110px] rotate-180 opacity-40" color="#EDA36B" />
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src="/brand/vivatrip-mark.png" alt="" className="absolute left-1/2 top-1/2 w-[22%] max-w-[110px] -translate-x-1/2 -translate-y-1/2 opacity-30" />
    </div>
  );
}
