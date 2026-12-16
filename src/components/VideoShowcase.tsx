"use client";

import { useRef, useState } from "react";
import Link from "next/link";
import {
  videosSorted,
  bestThumb,
  youtubeThumb,
  youtubeEmbedUrl,
  youtubeWatchUrl,
  type Video,
} from "@/data/videos";

type Locale = "th" | "en";

const COPY = {
  th: {
    playAria: (title: string) => `เล่นวิดีโอ ${title}`,
    selectPrefix: "เลือกวิดีโอ ",
    nowPlaying: "กำลังดู",
    watchOnYouTube: "เปิดบน YouTube",
    readSummary: "อ่านบทสรุปงานวิจัย",
    listLabel: "วิดีโอทั้งหมดจากช่องของศูนย์",
    frameTitle: (title: string) => `วิดีโอ: ${title}`,
  },
  en: {
    playAria: (title: string) => `Play video: ${title}`,
    selectPrefix: "Select video: ",
    nowPlaying: "Now playing",
    watchOnYouTube: "Watch on YouTube",
    readSummary: "Read the research summary",
    listLabel: "All videos from the centre’s channel",
    frameTitle: (title: string) => `Video: ${title}`,
  },
} as const;

/** srcset ของหน้าปกในเว็บเรา — สามขนาดตามกติกาเดียวกับ ResponsiveArtwork */
const posterSrcSet = (base: string) =>
  `${base}-800.webp 800w, ${base}-1200.webp 1200w, ${base}.webp 1600w`;

const title = (v: Video, locale: Locale) => (locale === "th" ? v.titleTh : v.titleEn);
const summary = (v: Video, locale: Locale) => (locale === "th" ? v.summaryTh : v.summaryEn);

/** ปีที่เผยแพร่ — ไทยใช้ พ.ศ. อังกฤษใช้ ค.ศ. */
const year = (iso: string, locale: Locale) => {
  const y = Number(iso.slice(0, 4));
  return locale === "th" ? String(y + 543) : String(y);
};

/**
 * วิดีโอจากช่อง YouTube ของศูนย์ฯ — จอใหญ่หนึ่งจอ + รายการเลือกด้านข้าง
 *
 * ยังไม่โหลด iframe ของ YouTube จนกว่าจะกดเล่น (facade)
 * เพราะ embed ลาก JS ของบุคคลที่สามเข้ามาหลายร้อย KB ตั้งแต่เปิดหน้า
 * ทั้งที่ผู้อ่านส่วนใหญ่แค่เลื่อนผ่าน — สลับคลิปดูก่อนได้โดยไม่ต้องโหลดอะไรเลย
 */
export default function VideoShowcase({
  locale = "th",
  videos = videosSorted,
}: {
  locale?: Locale;
  /** รายการที่จะแสดง — หน้าแรกส่ง homeVideos(locale) ซึ่งรวมวิดีโอสรุปงานวิจัยของภาษานั้นไว้ด้วย */
  videos?: Video[];
}) {
  const t = COPY[locale];
  const [activeId, setActiveId] = useState(videos[0]?.id ?? "");
  const [playing, setPlaying] = useState(false);
  const stageRef = useRef<HTMLDivElement>(null);

  const active = videos.find((v) => v.id === activeId) ?? videos[0];
  if (!active) return null;

  const select = (id: string) => {
    setActiveId(id);
    setPlaying(false);
    // จอเล็ก: รายการเป็นแถวปัดซ้ายขวาอยู่ใต้จอหลัก ถ้าจอหลักเลื่อนพ้นไปแล้ว
    // ผู้ใช้จะกดเลือกแล้วไม่เห็นอะไรเปลี่ยน จึงพากลับขึ้นไปหาจอหลัก
    const stage = stageRef.current;
    if (stage && stage.getBoundingClientRect().top < 0) {
      const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      stage.scrollIntoView({ behavior: reduced ? "auto" : "smooth", block: "start" });
    }
  };

  return (
    <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:gap-10">
      {/* จอหลัก */}
      <div className="min-w-0 lg:col-span-7">
        <div
          ref={stageRef}
          className="relative aspect-video scroll-mt-24 overflow-hidden rounded-lg border border-ink-300 bg-ink-900"
        >
          {playing ? (
            <iframe
              key={active.id}
              src={`${youtubeEmbedUrl(active.id)}?autoplay=1&rel=0`}
              title={t.frameTitle(title(active, locale))}
              className="absolute inset-0 h-full w-full"
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; fullscreen"
              allowFullScreen
              referrerPolicy="strict-origin-when-cross-origin"
            />
          ) : (
            <button
              type="button"
              onClick={() => setPlaying(true)}
              aria-label={t.playAria(title(active, locale))}
              className="group absolute inset-0 block focus-visible:outline-none focus-visible:shadow-[0_0_0_3px_var(--pink-100)]"
            >
              {/* หน้าปกในเว็บเรา (ถ้ามี) มาก่อน thumbnail ของ YouTube — คมกว่า ตรงกับเฟรมแรกของคลิป และไม่พึ่งโดเมนอื่น */}
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                key={active.id}
                src={active.poster ? `${active.poster}.webp` : bestThumb(active)}
                srcSet={active.poster ? posterSrcSet(active.poster) : undefined}
                sizes={active.poster ? "(min-width: 1024px) 720px, 100vw" : undefined}
                alt=""
                aria-hidden
                className="h-full w-full object-cover transition-transform duration-300 ease-brand group-hover:scale-[1.03] motion-reduce:transition-none motion-reduce:group-hover:scale-100"
              />
              {/* ภาพหน้าปกของ YouTube หลายคลิปเป็นสไลด์ที่มีตัวหนังสือแน่น
                  ม่านบางๆ ช่วยให้ปุ่มเล่นเด่นขึ้น และจางลงเมื่อชี้เมาส์ */}
              <span
                aria-hidden
                className="absolute inset-0 bg-ink-900/25 transition-opacity duration-300 ease-brand group-hover:opacity-0 motion-reduce:transition-none"
              />
              <span
                aria-hidden
                className="absolute inset-0 bg-gradient-to-t from-ink-900/45 via-transparent to-transparent"
              />
              <span
                aria-hidden
                className="absolute inset-0 flex items-center justify-center"
              >
                {/* ปุ่มเล่นยังเป็น pink-500 ต่างจากปุ่มข้อความที่เปลี่ยนไป pink-700 —
                    ตรงนี้เป็นสัญลักษณ์ ไม่ใช่ข้อความ เกณฑ์คือ 3:1 (WCAG 1.4.11)
                    ตัวขาวบน pink-500 ได้ 4.42 จึงผ่านอยู่แล้ว และชมพูสดอ่านง่ายกว่าบนภาพ */}
                <span className="flex h-16 w-16 items-center justify-center rounded-full bg-pink-500 text-white shadow-sm transition-transform duration-150 ease-brand group-hover:scale-110 motion-reduce:transition-none motion-reduce:group-hover:scale-100">
                  <svg viewBox="0 0 24 24" className="ml-1 h-7 w-7" fill="currentColor">
                    <path d="M8 5v14l11-7z" />
                  </svg>
                </span>
              </span>
            </button>
          )}
        </div>

        <h3 className="mt-6 text-h3-m md:text-h3 text-ink-900">{title(active, locale)}</h3>
        <p className="mt-2 max-w-prose text-[15px] leading-[1.6] text-ink-700">
          {summary(active, locale)}
        </p>
        <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-2 text-[13px] font-medium">
          {active.href ? (
            <Link
              href={active.href}
              className="inline-flex min-h-11 items-center gap-1 text-pink-500 md:min-h-0 transition-colors duration-150 ease-brand hover:text-pink-700 focus-visible:outline-none focus-visible:shadow-[0_0_0_3px_var(--pink-100)]"
            >
              {t.readSummary}
              <span aria-hidden>→</span>
            </Link>
          ) : null}
          <a
            href={youtubeWatchUrl(active.id)}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-11 items-center gap-1 text-pink-500 md:min-h-0 transition-colors duration-150 ease-brand hover:text-pink-700 focus-visible:outline-none focus-visible:shadow-[0_0_0_3px_var(--pink-100)]"
          >
            {t.watchOnYouTube}
            <span aria-hidden>↗</span>
          </a>
        </div>
      </div>

      {/* รายการเลือก — จอเล็กเป็นแถวปัดซ้ายขวา (เดิมเรียงลงมา 25 รายการ ยาว 6 จอมือถือ)
          จอ lg ขึ้นไปเป็นรายการแนวตั้งข้างจอหลักเหมือนเดิม */}
      <ul
        className="-mx-6 flex min-w-0 snap-x snap-mandatory scroll-pl-6 gap-2 overflow-x-auto px-6 pb-3 [scrollbar-width:thin] lg:col-span-5 lg:mx-0 lg:block lg:max-h-[520px] lg:snap-none lg:space-y-1 lg:overflow-x-visible lg:overflow-y-auto lg:px-0 lg:pb-0 lg:pr-1"
        aria-label={t.listLabel}
      >
        {videos.map((video) => {
          const isActive = video.id === active.id;
          return (
            <li key={video.id} className="w-[220px] shrink-0 snap-start lg:w-auto">
              <button
                type="button"
                onClick={() => select(video.id)}
                aria-current={isActive ? "true" : undefined}
                // relative จำเป็น: ข้างในมี sr-only ซึ่งเป็น position:absolute ถ้าปุ่มไม่เป็น
                // containing block มันจะหลุดออกนอกแถวเลื่อนไปดันหน้าทั้งหน้าให้ล้นจอ (วัดได้ 6,873px)
                className={`group relative grid h-full w-full grid-cols-1 content-start items-start gap-2 rounded-lg border p-2 lg:h-auto lg:grid-cols-[104px_1fr] lg:gap-4 text-left transition-colors duration-150 ease-brand focus-visible:outline-none focus-visible:shadow-[0_0_0_3px_var(--pink-100)] ${
                  isActive
                    ? "border-ink-300 bg-ink-0"
                    : "border-transparent hover:bg-ink-0"
                }`}
              >
                <span className="relative block aspect-video overflow-hidden rounded-[4px] bg-ink-100">
                  {/* ตกแต่งล้วน — ชื่อคลิปอยู่ข้างๆ ในปุ่มเดียวกันแล้ว ถ้าใส่ alt
                      ชื่อปุ่มที่ screen reader อ่านจะซ้ำสองรอบ */}
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={video.poster ? `${video.poster}-800.webp` : youtubeThumb(video.id)}
                    alt=""
                    aria-hidden
                    loading="lazy"
                    className={`h-full w-full object-cover transition-opacity duration-150 ease-brand ${
                      isActive ? "opacity-100" : "opacity-70 group-hover:opacity-100"
                    }`}
                  />
                </span>
                <span className="min-w-0 py-0.5">
                  {/* ชื่อที่ screen reader ได้ยินต้องมีข้อความที่ตาเห็นอยู่ครบ (WCAG 2.5.3)
                      จึงไม่ใช้ aria-label ทับ แต่เติมคำนำหน้าแบบซ่อนไว้แทน */}
                  <span className="sr-only">{t.selectPrefix}</span>
                  <span className="flex items-baseline gap-2">
                    {isActive ? (
                      <span className="text-[13px] font-medium leading-[1.4] tracking-[0.12em] text-pink-500">
                        {t.nowPlaying}
                      </span>
                    ) : (
                      <span className="text-[13px] leading-[1.4] text-ink-500">
                        {year(video.date, locale)}
                      </span>
                    )}
                  </span>
                  <span
                    className={`mt-1 text-[15px] leading-[1.5] line-clamp-3 lg:line-clamp-2 ${
                      isActive ? "text-ink-900" : "text-ink-700"
                    }`}
                  >
                    {title(video, locale)}
                  </span>
                </span>
              </button>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
