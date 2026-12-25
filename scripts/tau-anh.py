"""Ảnh gốc → public/tau/<tên>.webp (≤1920px, ~300KB) + <tên>_t.webp (≤800px).
Dùng: python3 scripts/tau-anh.py anh-goc.jpg ten-anh"""
import os, sys
from PIL import Image

src, name = sys.argv[1], sys.argv[2]
out = os.path.join(os.path.dirname(__file__), "..", "public", "tau", name)
big = Image.open(src).convert("RGB")
if big.width < 1200:
    print(f"CẢNH BÁO: ảnh chỉ rộng {big.width}px, không nên làm ảnh bìa")
small = big.copy()
big.thumbnail((1920, 1440))
for q in (82, 74, 66, 58):
    big.save(out + ".webp", quality=q, method=6)
    if os.path.getsize(out + ".webp") < 330_000:
        break
small.thumbnail((800, 800))
small.save(out + "_t.webp", quality=78, method=6)
print("Đã tạo", name, big.size)
