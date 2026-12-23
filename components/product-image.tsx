"use client";

import { useState } from "react";
import Image from "next/image";
import { ImageOff } from "lucide-react";
import { cn } from "@/lib/utils";
import { thumbOf } from "@/lib/img-url";

export function ProductImage({
  src,
  alt,
  sizes,
  priority,
  fill = true,
  unoptimized,
  className,
  thumb,
  responsive,
}: {
  src: string | null | undefined;
  alt: string;
  sizes?: string;
  priority?: boolean;
  fill?: boolean;
  unoptimized?: boolean;
  className?: string;
  /** Dùng ảnh NHỎ của kho R2 (danh sách / ô nhỏ); lỗi thì tự quay về ảnh gốc */
  thumb?: boolean;
  /** Thẻ to: để trình duyệt TỰ CHỌN — điện thoại lấy ảnh nhỏ 480px (~30KB), màn hình lớn/nét lấy ảnh gốc */
  responsive?: boolean;
}) {
  const [failed, setFailed] = useState(false);
  const [useFull, setUseFull] = useState(false);
  const small = thumb && !useFull ? thumbOf(src) : src;

  if (!src || failed) {
    return (
      <div className={cn("flex h-full w-full items-center justify-center bg-paper-dim", className)}>
        <ImageOff className="h-6 w-6 text-ink-muted/60" strokeWidth={1.5} />
      </div>
    );
  }

  // Điện thoại (≤ 767px): LUÔN dùng ảnh nhỏ 480px (~30KB) — thẻ chỉ rộng ~190px nên vẫn nét;
  // máy tính màn hình thường (1x): thẻ ~370px → ảnh nhỏ vẫn nét; màn hình nét cao (retina): ảnh gốc. (Không dùng srcset vì iPhone màn x3 sẽ tự chọn ảnh to.)
  const t = thumbOf(src);
  if (responsive && t !== src && !useFull) {
    return (
      <picture>
        <source media="(max-width: 767px), (max-resolution: 1.25dppx)" srcSet={t} />
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={src!}
          alt={alt}
          loading={priority ? "eager" : "lazy"}
          decoding="async"
          fetchPriority={priority ? "high" : undefined}
          className={cn(fill ? "absolute inset-0 h-full w-full" : "", "object-cover", className)}
          onError={() => setUseFull(true)}
        />
      </picture>
    );
  }

  return (
    <Image
      src={small || src!}
      alt={alt}
      fill={fill}
      sizes={sizes}
      priority={priority}
      unoptimized={unoptimized}
      className={cn("object-cover", className)}
      onError={() => (small !== src && !useFull ? setUseFull(true) : setFailed(true))}
    />
  );
}
