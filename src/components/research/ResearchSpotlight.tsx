import Link from "next/link";
import SectionHeader from "@/components/ui/SectionHeader";
import { paperSummaries, publicationForSummary } from "@/data/paperSummaries";
import { paperVideoBySlug, formatClock } from "@/data/paperVideos";
import { localePath, type Locale } from "@/lib/locale";

const COPY = {
  th: {
    eyebrow: "บทสรุปภาษาง่าย",
    title: "อ่านงานวิจัยแบบไม่ต้องเปิดวารสาร",
    lede: (n: number) =>
      `เราเขียนบทสรุปของผลงาน ${n} ชิ้นด้วยภาษาที่อ่านง่าย บอกว่างานถามอะไร ทำอย่างไร พบอะไร และมีข้อจำกัดตรงไหน ชุดนี้คือผลงานที่ตีพิมพ์ล่าสุด`,
    video: (clock: string) => `มีวิดีโอ ${clock} นาที`,
    protocol: "แผนวิจัย",
    argument: "บทความเชิงแนวคิด",
    alt: "ภาพประกอบบทสรุป",
  },
  en: {
    eyebrow: "Plain-language summaries",
    title: "Read the research without opening the journal",
    lede: (n: number) =>
      `We have written plain-language summaries of ${n} publications: what each study asked, how it was done, what it found and where its limits are. These are the most recently published.`,
    video: (clock: string) => `Video, ${clock} min`,
    protocol: "Study protocol",
    argument: "Conceptual article",
    alt: "Summary illustration",
  },
  zh: {
    eyebrow: "通俗摘要",
    title: "不必翻阅期刊，也能读懂研究",
    lede: (n: number) =>
      `我们为 ${n} 项成果撰写了通俗摘要，说明研究提出了什么问题、如何开展、有何发现以及有哪些局限。以下是最新发表的几项。`,
    video: (clock: string) => `含视频 ${clock}`,
    protocol: "研究方案",
    argument: "理论文章",
    alt: "摘要配图",
  },
} as const;

const HOW_MANY = 8;

/**
 * แถวบทสรุปล่าสุดพร้อมภาพประกอบ — ให้หน้ารายการผลงานมีทางเข้าที่เป็นภาพ ไม่ใช่มีแต่ตัวอักษร
 *
 * ข้อมูลทั้งหมดมาจาก `paperSummaries.ts` (พาดหัว) + `publications.ts` (ปี วารสาร) ไม่มีข้อความแต่งใหม่ต่อรายการ
 * เรียงตามปีที่ตีพิมพ์ใหม่ไปเก่า เสมอกันตัดสินด้วย slug ให้ลำดับคงที่ทุก build
 * หน้าจีนแสดงเฉพาะบทสรุปที่มีฉบับจีน และไม่มีป้ายวิดีโอ (คลิปพากย์ไทย/อังกฤษเท่านั้น)
 * จอเล็กเป็นแถวปัดซ้ายขวา · จอ lg ขึ้นไปเป็นกริด 4 คอลัมน์
 */
export default function ResearchSpotlight({ locale = "th" }: { locale?: Locale }) {
  const t = COPY[locale];
  const pool = paperSummaries.filter((s) => locale !== "zh" || s.zh);
  const items = pool
    .map((s) => ({ s, pub: publicationForSummary(s) }))
    .sort((a, b) => b.pub.year - a.pub.year || a.s.slug.localeCompare(b.s.slug))
    .slice(0, HOW_MANY);
  const base = localePath(locale, "/research");

  return (
    <section className="border-y border-ink-300 bg-white">
      <div className="mx-auto max-w-7xl px-6 py-16 md:py-20">
        <SectionHeader icon="highlight" locale={locale} eyebrow={t.eyebrow} title={t.title} description={t.lede(pool.length)} />
        {/* relative: กัน element position:absolute ข้างในหลุดออกไปดันหน้าให้ล้นจอ (ดู CLAUDE.md กับดักข้อ 1) */}
        <ul className="relative -mx-6 mt-10 flex snap-x snap-mandatory scroll-pl-6 gap-4 overflow-x-auto px-6 pb-2 lg:mx-0 lg:grid lg:grid-cols-4 lg:gap-6 lg:overflow-visible lg:px-0 lg:pb-0">
          {items.map(({ s, pub }) => {
            const copy = locale === "zh" ? s.zh! : s[locale];
            const video = locale === "zh" ? undefined : paperVideoBySlug(s.slug)?.[locale];
            const img = `/images/research/summaries/${s.slug}`;
            return (
              <li key={s.slug} className="w-[72%] shrink-0 snap-start sm:w-[44%] lg:w-auto">
                <Link
                  href={`${base}/${s.slug}`}
                  className="paper-card group flex h-full flex-col overflow-hidden rounded-lg border border-ink-300 bg-ink-0 transition-colors duration-150 ease-brand hover:border-ink-500 focus-visible:outline-none focus-visible:shadow-[0_0_0_3px_var(--pink-100)]"
                >
                  <span className="relative block aspect-[16/9] overflow-hidden">
                    {/* eslint-disable-next-line @next/next/no-img-element -- srcset เขียนเอง เพราะ images.unoptimized */}
                    <img
                      src={`${img}-800.webp`}
                      srcSet={`${img}-800.webp 800w, ${img}-1200.webp 1200w`}
                      sizes="(max-width: 640px) 72vw, (max-width: 1024px) 44vw, 290px"
                      alt={locale === "zh" ? s.illustrationAltZh! : locale === "en" ? s.illustrationAltEn : s.illustrationAltTh}
                      width={800}
                      height={450}
                      loading="lazy"
                      decoding="async"
                      className="h-full w-full object-cover transition-transform duration-300 ease-brand group-hover:scale-[1.03] motion-reduce:transition-none"
                    />
                    {video?.youtubeId ? (
                      <span className="absolute bottom-2 left-2 inline-flex items-center gap-1.5 rounded-full bg-ink-900 px-2.5 py-1 text-[13px] font-medium leading-none text-white">
                        <svg aria-hidden viewBox="0 0 12 12" className="h-2.5 w-2.5" fill="currentColor">
                          <path d="M2.500 1.200v9.600L10.500 6Z" />
                        </svg>
                        {t.video(formatClock(video.seconds))}
                      </span>
                    ) : null}
                  </span>
                  <span className="flex flex-1 flex-col p-4">
                    <span className="text-[13px] leading-[1.4] text-ink-500">
                      {pub.year}
                      {s.kind ? ` · ${s.kind === "protocol" ? t.protocol : t.argument}` : ""}
                    </span>
                    <span className="mt-1.5 text-[16px] font-medium leading-[1.5] text-ink-900 line-clamp-3 group-hover:text-pink-700">
                      {copy.headline.replace(/\*\*/g, "")}
                    </span>
                    {pub.venue ? (
                      <span lang="en" className="mt-auto pt-3 text-[13px] leading-[1.4] text-ink-500 line-clamp-1">
                        {pub.venue}
                      </span>
                    ) : null}
                  </span>
                </Link>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
