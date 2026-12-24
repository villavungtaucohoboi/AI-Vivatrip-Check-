"use client";

import dynamic from "next/dynamic";
import { usePathname } from "next/navigation";
import { Header } from "@/components/header";
import { BottomNav } from "@/components/bottom-nav";
import { UsageAlert } from "@/components/usage-alert";

// Chat tải SAU khi trang đã hiện (kèm thư viện Supabase ~50KB) → không làm chậm lúc mở trang
const ChatWidget = dynamic(() => import("@/components/chat/chat-widget").then((m) => m.ChatWidget), { ssr: false });

/**
 * Khung app nội bộ (menu trên, thanh dưới, chat). Trang gửi khách (/bg/..., /lt/..., /cruises/<id>)
 * KHÔNG dùng khung này — khách không thấy menu nội bộ và trang không gọi API nội bộ.
 */
export function AppChrome({ children }: { children: React.ReactNode }) {
  const pathname = usePathname() ?? "";
  if (pathname.startsWith("/bg/") || pathname.startsWith("/lich-trinh/") || /^\/cruises\/[^/]+$/.test(pathname) || pathname === "/lt" || pathname.startsWith("/lt/") || pathname === "/khoa") return <>{children}</>; // trang gửi khách: không menu nội bộ
  return (
    <>
      <div className="contents print:hidden">
        <Header role="sale" />
        <UsageAlert />
      </div>
      {children}
      <div className="contents print:hidden">
        <BottomNav role="sale" />
        <ChatWidget />
      </div>
    </>
  );
}
