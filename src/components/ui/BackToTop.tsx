"use client";

import { useEffect, useState } from "react";
import type { Locale } from "@/lib/locale";

const LABEL = { th: "กลับขึ้นด้านบน", en: "Back to top", zh: "返回顶部" } as const;

/**
 * ปุ่มกลับขึ้นบน — โผล่เมื่อเลื่อนลงเกินสองจอ (ธ.ค. 2569)
 * หลายหน้ายาวเกิน 10 จอมือถือ (ผลงาน · งานวิจัย · เกี่ยวกับเรา) และเมนูอยู่บนสุดที่เดียว
 * วางมุมขวาล่าง — จอเล็กยกขึ้นเหนือแถบเมนูล่าง (BottomNav สูง 56px)
 * สูงจากขอบพอไม่ทับแถบคุกกี้ (z ต่ำกว่าแถบคุกกี้และ header ซึ่งเป็น z-50)
 */
export default function BackToTop({ locale }: { locale: Locale }) {
  const [show, setShow] = useState(false);

  useEffect(() => {
    let raf = 0;
    const onScroll = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => setShow(window.scrollY > window.innerHeight * 2));
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      cancelAnimationFrame(raf);
    };
  }, []);

  return (
    <button
      type="button"
      aria-label={LABEL[locale]}
      title={LABEL[locale]}
      tabIndex={show ? 0 : -1}
      aria-hidden={!show}
      onClick={() => {
        const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
        window.scrollTo({ top: 0, behavior: reduced ? "auto" : "smooth" });
      }}
      className={`fixed bottom-[4.75rem] right-4 z-40 flex h-12 w-12 items-center justify-center rounded-full border border-ink-300 bg-white text-ink-900 shadow-[0_2px_12px_rgba(0,0,0,0.12)] transition-[opacity,transform] duration-200 ease-brand hover:border-pink-700 hover:text-pink-700 focus-visible:outline-none focus-visible:shadow-[0_0_0_3px_var(--pink-100)] motion-reduce:transition-none md:bottom-8 md:right-8 ${
        show ? "opacity-100" : "pointer-events-none translate-y-2 opacity-0"
      }`}
    >
      <svg aria-hidden viewBox="0 0 20 20" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.8">
        <path d="M10 15.5v-11M5 9l5-5 5 5" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    </button>
  );
}
