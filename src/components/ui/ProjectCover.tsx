/**
 * ภาพปกโครงการที่โหลดไฟล์ตามขนาดจอ — ใช้ทั้งภาพหัวหน้ารายละเอียดและการ์ดโครงการ
 *
 * เว็บปิดตัวปรับขนาดภาพของ Vercel (`unoptimized: true`) `next/image` จึงไม่สร้าง srcset
 * เดิมมือถือโหลดไฟล์ปก 1600px เต็ม (สูงสุด 234 KB) และภาพนี้เป็น LCP element
 * ของหน้า `/impact/[slug]` — วัดได้ 3.7–4.7 วินาทีบนเน็ตมือถือ
 *
 * **กติกาไฟล์** — ปกที่อยู่ใน `/images/projects/` ต้องมีไฟล์คู่ `<ชื่อ>-800.webp` และ
 * `<ชื่อ>-1200.webp` ข้างไฟล์หลักเสมอ (`check:images` ฟ้องถ้าขาด) ปกที่มาจากโฮสต์อื่น
 * ไม่มี srcset และแสดงไฟล์เดียวตามเดิม · เพิ่มโครงการใหม่ต้องสร้างสองไฟล์นี้ด้วย
 */
export function coverSrcSet(src: string): string | undefined {
  if (!src.startsWith("/images/projects/") || !src.endsWith(".webp")) return undefined;
  const base = src.slice(0, -".webp".length);
  return `${base}-800.webp 800w, ${base}-1200.webp 1200w, ${src} 1600w`;
}

/**
 * srcset ของภาพย่อในแกลเลอรี — ภาพแกลเลอรีทุกใบใน `/images/projects/` มีไฟล์คู่
 * `<ชื่อ>-800.webp` (ไม่มี -1200 เพราะช่องภาพย่อกว้างไม่เกิน ~400px ส่วนภาพเต็มเปิดใน lightbox)
 */
export function thumbSrcSet(src: string): string | undefined {
  if (!src.startsWith("/images/projects/") || !src.endsWith(".webp")) return undefined;
  return `${src.slice(0, -".webp".length)}-800.webp 800w, ${src} 1600w`;
}

/**
 * srcset ของภาพหัวหน้ารายละเอียดโครงการ — ไฟล์ที่**ครอปเป็น 21:9 ไว้แล้ว** (`-hero-800/1200/1600.webp`)
 *
 * ช่องภาพหัวเป็นแถบกว้างเตี้ย (21:9 บนมือถือ · 2.4:1 บนจอใหญ่) แต่ไฟล์ปกส่วนใหญ่เป็น 4:3 หรือ 3:2
 * เดิมเบราว์เซอร์โหลดทั้งใบแล้วครอปทิ้งเกือบครึ่ง ไฟล์ชุดนี้ครอปกึ่งกลางแบบเดียวกับ `object-cover`
 * ภาพที่เห็นจึงเหมือนเดิม แต่ไฟล์เล็กลง · ปกใหม่ต้องสร้างสามไฟล์นี้ด้วย (`check:images` ฟ้องถ้าขาด)
 */
export function heroSrcSet(src: string): string | undefined {
  if (!src.startsWith("/images/projects/") || !src.endsWith(".webp")) return undefined;
  const base = src.slice(0, -".webp".length);
  return `${base}-hero-800.webp 800w, ${base}-hero-1200.webp 1200w, ${base}-hero-1600.webp 1600w`;
}

export default function ProjectCover({
  src,
  alt,
  sizes,
  priority = false,
  className = "",
  variant = "cover",
}: {
  src: string;
  alt: string;
  /** ความกว้างจริงของช่องภาพ — ต้องตรงกับ layout */
  sizes: string;
  /** เปิดเมื่อภาพอยู่เหนือเส้นพับ */
  priority?: boolean;
  className?: string;
  /** "hero" = ใช้ไฟล์ที่ครอป 21:9 ไว้แล้ว สำหรับภาพหัวหน้ารายละเอียด */
  variant?: "cover" | "hero";
}) {
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={src}
      srcSet={variant === "hero" ? heroSrcSet(src) : coverSrcSet(src)}
      sizes={sizes}
      alt={alt}
      loading={priority ? "eager" : "lazy"}
      fetchPriority={priority ? "high" : "auto"}
      decoding="async"
      className={`absolute inset-0 h-full w-full object-cover ${className}`}
    />
  );
}
