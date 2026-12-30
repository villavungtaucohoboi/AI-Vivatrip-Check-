/** @type {import('next').NextConfig} */
const nextConfig = {
  // Chromium in PDF lịch trình (app/api/lich-trinh/[id]/pdf): không bundle, giữ nguyên file nhị phân
  serverExternalPackages: ["@sparticuz/chromium", "puppeteer-core"],
  outputFileTracingIncludes: { "/api/lich-trinh/[id]/pdf": ["./node_modules/@sparticuz/chromium/bin/**"], "/lt/tau-cao-cap/[pa]/pdf": ["./node_modules/@sparticuz/chromium/bin/**"], "/lt/tau-cao-cap/[pa]/anh": ["./node_modules/@sparticuz/chromium/bin/**"] },
  images: {
    // TẮT tối ưu ảnh của Vercel: gói Hobby chỉ có 5.000 lượt/tháng, vượt là bị khoá web.
    // Ảnh đã được nén khi up lên (lib/compress-image.ts) nên hiển thị thẳng từ Supabase vẫn nhẹ.
    unoptimized: true,
    remotePatterns: [
      {
        protocol: "https",
        hostname: "*.supabase.co",
      },
      {
        // Kho ảnh Cloudflare R2
        protocol: "https",
        hostname: "anh.vivatrip.vn",
      },
      {
        // Chỉ dùng cho ảnh mẫu (seed data) — có thể xóa khi đã thay bằng ảnh thật
        protocol: "https",
        hostname: "picsum.photos",
      },
    ],
  },
};

export default nextConfig;
