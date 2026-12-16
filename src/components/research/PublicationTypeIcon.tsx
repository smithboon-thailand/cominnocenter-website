import type { PublicationType } from "@/data/publications";

/**
 * ไอคอนประจำประเภทผลงาน — ภาษาภาพเดียวกับ `SectionIcon` (BRAND.md E1)
 * SVG 48×48 · รูปทรงทึบสองสี · รอยพับเป็น Ink ลด opacity · ตกแต่งล้วน (aria-hidden)
 * ใช้คู่ฟ้า-เขียวชุดเดียวกับ "โครงเรื่องงานวิจัย" ใน SectionIcon จึงไม่เพิ่มสีใหม่เข้าระบบ
 */
const INK = "#1A1613";
const BLUE = "#30A8D8";
const GREEN = "#90C048";

export default function PublicationTypeIcon({
  type,
  className = "h-6 w-6 shrink-0",
}: {
  type: PublicationType;
  className?: string;
}) {
  return (
    <svg viewBox="0 0 48 48" aria-hidden className={className}>
      {glyph(type)}
    </svg>
  );
}

function glyph(type: PublicationType) {
  switch (type) {
    case "book":
      // หนังสือปิดเล่มหนา สันฟ้า ปกเขียว
      return (
        <>
          <path d="M12 7h26v34H12Z" fill={GREEN} />
          <path d="M8 7h8v34H8Z" fill={BLUE} />
          <path d="M16 7v34h4V7Z" fill={INK} opacity="0.18" />
          <rect x="23" y="14" width="11" height="4" rx="1.5" fill={BLUE} />
        </>
      );
    case "journal-article":
      // แผ่นกระดาษพับมุม มีบรรทัดข้อความ
      return (
        <>
          <path d="M9 6h21l9 9v27H9Z" fill={BLUE} />
          <path d="M30 6v9h9Z" fill={INK} opacity="0.28" />
          <rect x="15" y="21" width="18" height="3.5" rx="1.5" fill={GREEN} />
          <rect x="15" y="28" width="18" height="3.5" rx="1.5" fill={GREEN} />
          <rect x="15" y="35" width="11" height="3.5" rx="1.5" fill={GREEN} />
        </>
      );
    case "book-chapter":
      // หนังสือกางออก หน้าซ้ายฟ้า หน้าขวาเขียว
      return (
        <>
          <path d="M4 11 24 15v26L4 37Z" fill={BLUE} />
          <path d="M44 11 24 15v26l20-4Z" fill={GREEN} />
          <path d="M24 15v26l5-1V14Z" fill={INK} opacity="0.2" />
          <rect x="30" y="20" width="9" height="3" rx="1.5" fill={BLUE} transform="rotate(-11 34.5 21.5)" />
        </>
      );
    case "conference-paper":
      // จอนำเสนอบนขาตั้ง มีแท่งกราฟ
      return (
        <>
          <rect x="6" y="7" width="36" height="24" rx="2.5" fill={BLUE} />
          <path d="M6 26h36v2.5A2.5 2.5 0 0 1 39.500 31h-31A2.5 2.5 0 0 1 6 28.500Z" fill={INK} opacity="0.2" />
          <rect x="13" y="17" width="5" height="8" rx="1" fill={GREEN} />
          <rect x="21.5" y="13" width="5" height="12" rx="1" fill={GREEN} />
          <rect x="30" y="19" width="5" height="6" rx="1" fill={GREEN} />
          <path d="M24 31v6m-8 5 8-5 8 5" fill="none" stroke={GREEN} strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
        </>
      );
  }
}
