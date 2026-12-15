import Link from "next/link";
import { localePath, type Locale } from "@/lib/locale";

type Key = "home" | "expertise" | "impact" | "research" | "insights" | "collaborate";

const LABEL: Record<Locale, Record<Key, string>> = {
  th: { home: "หน้าแรก", expertise: "บริการ", impact: "ผลงาน", research: "งานวิจัย", insights: "บทความ", collaborate: "ร่วมงาน" },
  en: { home: "Home", expertise: "Services", impact: "Impact", research: "Research", insights: "Insights", collaborate: "Contact" },
  zh: { home: "首页", expertise: "服务", impact: "项目", research: "研究", insights: "文章", collaborate: "合作" },
};

const ARIA: Record<Locale, string> = { th: "เมนูลัด", en: "Quick menu", zh: "快捷菜单" };

/** ภาษาจีนไม่มีหน้าบทความ — ใช้ "บริการ" แทนในตำแหน่งเดียวกัน (เหตุผลเดียวกับ NAV_ITEMS ใน Header) */
const ITEMS: Record<Locale, readonly Key[]> = {
  th: ["home", "impact", "research", "insights", "collaborate"],
  en: ["home", "impact", "research", "insights", "collaborate"],
  zh: ["home", "impact", "research", "expertise", "collaborate"],
};

/** ไอคอนเส้นเดียว 24px น้ำหนักเส้นเดียวกับไอคอนค้นหา/เมนูใน Header — ไม่ใช่ชุด duotone ของ SectionIcon ซึ่งเล็กขนาดนี้แล้วอ่านไม่ออก */
const ICON: Record<Key, string> = {
  home: "M4 11.5 12 5l8 6.5M6.5 10v8.5h11V10",
  expertise: "M12 4.5l2.2 4.6 5 .7-3.6 3.5.9 5-4.5-2.4-4.5 2.4.9-5L4.8 9.8l5-.7z",
  impact: "M5 5.5h5.5V11H5zM13.5 5.5H19V11h-5.5zM5 13.5h5.5V19H5zM13.5 13.5H19V19h-5.5z",
  research: "M7 4.5h7l3.5 3.5v11.5H7zM14 4.5V8h3.5M9.5 12h5M9.5 15.5h5",
  insights: "M5 6.5h14M5 11h14M5 15.5h9",
  collaborate: "M4.5 6.5h15v9.5h-8L7.5 19v-3h-3z",
};

/**
 * แถบเมนูล่างบนมือถือ (ช่วงที่ 2 · ผู้ใช้อนุมัติ 16 ธ.ค. 2569)
 *
 * เดิมเมนูอยู่บนสุดที่เดียวและต้องกดสองครั้ง (เปิดเมนู → เลือกหน้า) หน้าหลายหน้ายาวเกิน 10 จอ
 * แถบนี้ให้ห้าปลายทางหลักอยู่ใต้นิ้วโป้งตลอด · เมนูเต็ม 9 รายการยังอยู่ที่ปุ่มเมนูด้านบนเหมือนเดิม
 *
 * - แสดงเฉพาะจอ < md · สูง 56px + safe-area ของเครื่องที่มีแถบ home
 * - Footer เผื่อ padding ล่างไว้ให้ (pb ใน Footer.tsx) ไม่งั้นบรรทัดท้ายสุดของเว็บจะถูกบัง
 * - z-40: ต่ำกว่า header และแถบคุกกี้ (z-50) — แถบคุกกี้ทับแถบนี้จนกว่าผู้ใช้จะเลือก
 * - ต้อง render **นอก** <header> เพราะ header มี backdrop-filter ซึ่งทำให้ลูกที่เป็น
 *   position:fixed ยึดกับ header แทนจอ
 */
export default function BottomNav({ locale, active }: { locale: Locale; active?: string }) {
  return (
    <nav
      aria-label={ARIA[locale]}
      className="fixed inset-x-0 bottom-0 z-40 border-t border-ink-300 bg-neutral-50/95 pb-[env(safe-area-inset-bottom)] backdrop-blur-md md:hidden print:hidden"
    >
      <ul className="mx-auto grid h-14 max-w-md grid-cols-5">
        {ITEMS[locale].map((key) => {
          const on = active === key;
          return (
            <li key={key}>
              <Link
                href={localePath(locale, key === "home" ? "/" : `/${key}`)}
                aria-current={on ? "page" : undefined}
                className={`flex h-full flex-col items-center justify-center gap-0.5 text-[12px] leading-none transition-colors duration-150 ease-brand focus-visible:outline-none focus-visible:shadow-[inset_0_0_0_3px_var(--pink-100)] ${
                  on ? "font-medium text-pink-700" : "text-ink-700"
                }`}
              >
                <svg
                  aria-hidden
                  viewBox="0 0 24 24"
                  className="h-6 w-6"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth={on ? 2 : 1.6}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d={ICON[key]} />
                </svg>
                {LABEL[locale][key]}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
