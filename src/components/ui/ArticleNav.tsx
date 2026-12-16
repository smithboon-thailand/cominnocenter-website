"use client";

import { useEffect, useRef, useState } from "react";
import type { Locale } from "@/lib/locale";

const COPY = {
  th: { toc: "สารบัญ", aria: "สารบัญของหน้านี้", progress: "อ่านไปแล้ว" },
  en: { toc: "Contents", aria: "On this page", progress: "Reading progress" },
  zh: { toc: "目录", aria: "本页目录", progress: "阅读进度" },
} as const;

type Heading = { el: HTMLElement; text: string };

/**
 * แถบนำทางในบทความ — สารบัญ + หัวข้อที่กำลังอ่าน + แถบความคืบหน้า (ช่วงที่ 2 · ธ.ค. 2569)
 *
 * วางเป็นลูกคนแรกของกล่องเนื้อหาที่ติด `data-toc-root` แล้วอ่าน <h2> ในกล่องนั้นตอน mount
 * ไม่รับรายการหัวข้อผ่าน props เพราะหัวข้อของบทความ/บทสรุปมาจากข้อมูลสองรูปแบบ
 * (block ของ insights · หัวข้อคงที่ของบทสรุปงานวิจัย) อ่านจาก DOM ที่ render แล้วจึงใช้ได้กับทั้งคู่
 * และไม่มีวันเพี้ยนจากหัวข้อจริงบนหน้า
 *
 * - ตรึงใต้ header (81px) เฉพาะช่วงที่อยู่ในกล่องเนื้อหา พ้นกล่องแล้วเลื่อนหายเอง
 * - เลื่อนไปหัวข้อด้วยปุ่ม ไม่ใช่ลิงก์ #anchor — id ถูกสร้างฝั่ง client จึงไม่ควรปรากฏเป็น URL
 * - ไม่มี JS: แถบแสดงแค่คำว่า "สารบัญ" ที่กดไม่ได้ เนื้อหาอ่านได้ครบตามปกติ
 * - prefers-reduced-motion: เลื่อนแบบกระโดด แถบความคืบหน้าไม่มี transition
 */
export default function ArticleNav({ locale }: { locale: Locale }) {
  const t = COPY[locale];
  const ref = useRef<HTMLDivElement>(null);
  const [headings, setHeadings] = useState<Heading[]>([]);
  const [current, setCurrent] = useState(-1);
  const [progress, setProgress] = useState(0);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const root = ref.current?.closest<HTMLElement>("[data-toc-root]");
    if (!root) return;
    const found = [...root.querySelectorAll<HTMLElement>("h2")]
      .map((el) => ({ el, text: (el.textContent || "").trim() }))
      .filter((h) => h.text);
    // เผื่อที่ให้ header + แถบนี้ ไม่งั้นหัวข้อจะไปซ่อนอยู่ใต้แถบหลังเลื่อน
    for (const h of found) h.el.style.scrollMarginTop = "140px";
    setHeadings(found);

    let raf = 0;
    const update = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        const rect = root.getBoundingClientRect();
        const span = rect.height - window.innerHeight * 0.6;
        const done = span > 0 ? Math.min(1, Math.max(0, (140 - rect.top) / span)) : 0;
        setProgress(done);
        let idx = -1;
        found.forEach((h, i) => {
          if (h.el.getBoundingClientRect().top < 180) idx = i;
        });
        setCurrent(idx);
      });
    };
    update();
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    return () => {
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
      cancelAnimationFrame(raf);
    };
  }, []);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    const onClick = (e: MouseEvent) => {
      if (!ref.current?.contains(e.target as Node)) setOpen(false);
    };
    window.addEventListener("keydown", onKey);
    window.addEventListener("click", onClick);
    return () => {
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("click", onClick);
    };
  }, [open]);

  const go = (h: Heading) => {
    setOpen(false);
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    h.el.scrollIntoView({ behavior: reduced ? "auto" : "smooth", block: "start" });
  };

  const usable = headings.length >= 2;

  return (
    <div
      ref={ref}
      className="sticky top-[81px] z-30 -mx-6 border-b border-ink-100 bg-neutral-50/95 px-6 backdrop-blur-md"
    >
      <nav aria-label={t.aria} className="relative">
        <button
          type="button"
          onClick={() => setOpen(!open)}
          disabled={!usable}
          aria-expanded={open}
          className="flex h-11 w-full items-center gap-3 text-left text-[14px] leading-[1.4] focus-visible:outline-none focus-visible:shadow-[0_0_0_3px_var(--pink-100)]"
        >
          <span className="shrink-0 font-medium tracking-[0.06em] text-pink-700">{t.toc}</span>
          <span className="min-w-0 flex-1 truncate text-ink-700">
            {current >= 0 ? headings[current]?.text : ""}
          </span>
          {usable ? (
            <svg
              aria-hidden
              viewBox="0 0 20 20"
              className={`h-5 w-5 shrink-0 text-ink-500 transition-transform duration-150 ease-brand motion-reduce:transition-none ${open ? "rotate-180" : ""}`}
              fill="none"
              stroke="currentColor"
              strokeWidth="1.8"
            >
              <path d="M5 7.5l5 5 5-5" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          ) : null}
        </button>
        {open ? (
          <ol className="absolute inset-x-0 top-full max-h-[60vh] overflow-y-auto rounded-b-lg border border-t-0 border-ink-300 bg-white py-2 shadow-[0_8px_24px_rgba(0,0,0,0.10)]">
            {headings.map((h, i) => (
              <li key={i}>
                <button
                  type="button"
                  onClick={() => go(h)}
                  aria-current={i === current ? "true" : undefined}
                  className={`flex min-h-11 w-full items-center gap-3 px-4 py-2 text-left text-[15px] leading-[1.5] transition-colors duration-150 ease-brand hover:bg-ink-100 focus-visible:outline-none focus-visible:shadow-[inset_0_0_0_3px_var(--pink-100)] ${
                    i === current ? "font-medium text-pink-700" : "text-ink-900"
                  }`}
                >
                  <span aria-hidden className="w-5 shrink-0 text-[13px] text-ink-500">
                    {i + 1}
                  </span>
                  {h.text}
                </button>
              </li>
            ))}
          </ol>
        ) : null}
      </nav>
      <div
        role="progressbar"
        aria-label={t.progress}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={Math.round(progress * 100)}
        className="absolute inset-x-0 bottom-[-1px] h-[2px]"
      >
        <div
          className="h-full origin-left bg-pink-500 transition-transform duration-100 ease-linear motion-reduce:transition-none"
          style={{ transform: `scaleX(${progress})` }}
        />
      </div>
    </div>
  );
}
