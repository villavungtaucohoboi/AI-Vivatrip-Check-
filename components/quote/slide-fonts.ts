// Font riêng cho bản slide báo giá — đều có bộ chữ TIẾNG VIỆT (subset "vietnamese"), tải qua next/font (tự host, không gọi Google lúc khách xem).
//  - Playfair Display: tiêu đề serif đậm, sang (biển, di sản, mặc định)
//  - Cormorant: serif mảnh, thoáng (núi rừng)
//  - Dancing Script: chữ viết tay cho dòng phụ ("Vì sao hấp dẫn", "Ngày 1"…)
import { Cormorant, Dancing_Script, Playfair_Display } from "next/font/google";

const playfair = Playfair_Display({
  subsets: ["latin", "vietnamese"],
  weight: ["600", "700", "800"],
  style: ["normal", "italic"],
  variable: "--qs-f-playfair",
  display: "swap",
});

const cormorant = Cormorant({
  subsets: ["latin", "vietnamese"],
  weight: ["500", "600", "700"],
  style: ["normal", "italic"],
  variable: "--qs-f-cormorant",
  display: "swap",
});

const script = Dancing_Script({
  subsets: ["latin", "vietnamese"],
  weight: ["500", "600", "700"],
  variable: "--qs-f-script",
  display: "swap",
});

/** Gắn vào gốc bộ slide để dùng var(--qs-f-…) trong CSS */
export const slideFontVars = `${playfair.variable} ${cormorant.variable} ${script.variable}`;
