import Link from "next/link";
import SdgBadge from "@/components/ui/SdgBadge";
import { paperSdg } from "@/data/paperSdg";
import { type Locale, localePath } from "@/lib/locale";

const COPY = {
  th: {
    label: "เป้าหมายการพัฒนาที่ยั่งยืนที่งานนี้เกี่ยวข้อง",
    targets: "เป้าหมายย่อย",
    note: "จัดโดยศูนย์ฯ จากประเด็นที่งานศึกษา ไม่ใช่การจัดของผู้เขียนบทความ",
  },
  en: {
    label: "Sustainable Development Goals this work relates to",
    targets: "Targets",
    note: "Classified by the centre from the issue the work studies, not by the article's authors.",
  },
  zh: {
    label: "本研究涉及的可持续发展目标",
    targets: "具体目标",
    note: "由本中心根据研究所涉议题归类，并非文章作者的归类。",
  },
} as const;

/**
 * SDG ของงานวิจัยกลุ่มแกน — แสดงเฉพาะบทสรุปที่อยู่ใน `paperSdg.ts` (29 ชิ้น) ที่เหลือไม่แสดงอะไรเลย
 * badge ตาม BRAND.md G2 (มีเลขกำกับเสมอ) สูงสุด 3 สีต่อหน้า จึงอยู่ใต้เพดาน 6 สี/viewport
 */
export default function PaperSdg({ slug, locale }: { slug: string; locale: Locale }) {
  const entry = paperSdg[slug];
  if (!entry) return null;
  const t = COPY[locale];
  return (
    <div className="mt-6">
      <p className="text-[13px] leading-[1.4] text-ink-500">{t.label}</p>
      <ul className="mt-2 flex flex-wrap gap-2">
        {entry.sdg.map((id) => (
          <li key={id}>
            <Link
              href={`${localePath(locale, "/sdg")}#sdg-${id}`}
              className="inline-flex min-h-11 items-center rounded focus-visible:outline-none
                focus-visible:shadow-[0_0_0_3px_var(--pink-100)] md:min-h-0"
            >
              <SdgBadge id={id} locale={locale} />
            </Link>
          </li>
        ))}
      </ul>
      <p className="mt-2 text-[13px] leading-[1.6] text-ink-500">
        {t.targets} {entry.targets.join(" · ")} · {t.note}
      </p>
    </div>
  );
}
