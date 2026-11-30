// .docx → chữ (dùng được cả trên trình duyệt lẫn máy chủ). .docx là file zip → đọc word/document.xml.
import JSZip from "jszip";

const decode = (s: string) =>
  s
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&apos;/g, "'")
    .replace(/&#(\d+);/g, (_, n) => String.fromCharCode(Number(n)))
    .replace(/&amp;/g, "&");

/** .docx → chữ (giữ xuống dòng, bảng thành "ô | ô"). */
export async function docxToText(buf: ArrayBuffer | Buffer): Promise<string> {
  const zip = await JSZip.loadAsync(buf);
  const xml = await zip.file("word/document.xml")?.async("string");
  if (!xml) throw new Error("File Word không đọc được.");
  const text = xml
    .replace(/<w:tab\/>/g, "\t")
    .replace(/<w:br[^>]*\/>/g, "\n")
    // ô bảng: các đoạn trong 1 ô nối bằng dấu cách, ô cách nhau " | ", mỗi hàng 1 dòng
    .replace(/<w:tc[ >][\s\S]*?<\/w:tc>/g, (tc) => tc.replace(/<\/w:p>/g, " ").replace(/<[^>]+>/g, "").replace(/\s+/g, " ").trim() + " | ")
    .replace(/<\/w:tr>/g, "\n")
    .replace(/<\/w:p>/g, "\n")
    .replace(/<[^>]+>/g, "");
  return decode(text)
    .replace(/[ \t]+\n/g, "\n")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}
