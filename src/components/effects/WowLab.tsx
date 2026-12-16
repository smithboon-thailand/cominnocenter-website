"use client";

import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";

/**
 * ห้องทดลอง wow effect (ช่วงที่ 3 · ธ.ค. 2569) — **ตัวอย่างให้ผู้ใช้เลือกแนว ไม่ใช่ของถาวร**
 *
 * แสดงเฉพาะบน Preview ของ Vercel และตอน dev (ดู `LAB_ENABLED`) เว็บจริงไม่ render อะไรเลย
 * ผู้ใช้กดสลับ A / B / C บนหน้าเว็บจริงทุกหน้า แล้วเลือกแนวที่ชอบ จากนั้นแนวที่เลือกจะถูก
 * เขียนใหม่เป็น component ถาวร (ผูกกับการ์ดจริงทีละชนิด) และไฟล์นี้กับ CSS `[data-wow]`
 * ใน globals.css ต้องถูกลบทิ้ง
 *
 * ทั้งสามแนวใช้ภาษาเดียวกับธีม paper-craft และไม่เพิ่มสี/ฟอนต์นอก BRAND.md:
 *   A คลี่กระดาษ  — การ์ดกางออกจากรอยพับด้านบนเมื่อเลื่อนถึง
 *   B กระดาษลอย  — การ์ดเอียงตามเมาส์ (จอสัมผัส: เอียงตามตำแหน่งบนจอขณะเลื่อน) เงายกตัว · ดาวหน้าแรกขยับตามเมาส์
 *   C สีไหล      — สีอ่อนของ SDG ไหลเข้าการ์ดจากจุดที่ชี้ (จอสัมผัส: ไหลผ่านหนึ่งครั้งเมื่อเลื่อนถึง)
 *
 * ตัวเลือกการ์ดเป็นแบบกว้าง (กล่องมุมมนมีเส้นขอบใน <main>) เพราะเป็นต้นแบบ — ของจริงจะระบุทีละ component
 * ทุกแนวปิดเองเมื่อ prefers-reduced-motion
 */
const LAB_ENABLED =
  process.env.NEXT_PUBLIC_VERCEL_ENV === "preview" || process.env.NODE_ENV !== "production";

type Mode = "off" | "a" | "b" | "c";
const MODES: { id: Mode; label: string }[] = [
  { id: "off", label: "ปิด" },
  { id: "a", label: "A คลี่กระดาษ" },
  { id: "b", label: "B กระดาษลอย" },
  { id: "c", label: "C สีไหล" },
];
const KEY = "cominno-wow-lab";
const CARD = "main .rounded-lg.border, main .rounded-2xl.border";
/** สีอ่อน (tint) ของ SDG จาก BRAND.md I2 — วนใช้ตามลำดับการ์ด */
const TINTS = ["#F5E5EC", "#E3F0F7", "#F7EEE4", "#EAF2E8", "#F4EFE6", "#E4F0F6", "#F7EAE4", "#EBF3E7"];

export default function WowLab() {
  const [mode, setMode] = useState<Mode>("off");
  const pathname = usePathname();

  useEffect(() => {
    if (!LAB_ENABLED) return;
    const q = new URLSearchParams(window.location.search).get("wow");
    let saved: string | null = null;
    try {
      saved = window.sessionStorage.getItem(KEY);
    } catch {
      saved = null;
    }
    const next = (q || saved || "off") as Mode;
    if (MODES.some((m) => m.id === next)) setMode(next);
  }, []);

  useEffect(() => {
    if (!LAB_ENABLED) return;
    const html = document.documentElement;
    if (mode === "off" || window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      delete html.dataset.wow;
      return;
    }
    html.dataset.wow = mode;
    const touch = window.matchMedia("(hover: none)").matches;
    const cleanups: (() => void)[] = [];
    let cards: HTMLElement[] = [];

    // รอให้หน้าใหม่ render ก่อนค่อยเก็บการ์ด (เปลี่ยนหน้าฝั่ง client)
    const timer = window.setTimeout(() => {
      cards = [...document.querySelectorAll<HTMLElement>(CARD)].filter(
        (el) => el.offsetWidth > 120 && el.offsetHeight > 80 && !el.closest("[data-toc-root] nav")
      );
      cards.forEach((el, i) => {
        el.classList.add("wow-card");
        el.style.setProperty("--wow-tint", TINTS[i % TINTS.length]);
      });

      if (mode === "a" || mode === "c") {
        const io = new IntersectionObserver(
          (entries) => {
            for (const e of entries) {
              if (!e.isIntersecting) continue;
              const el = e.target as HTMLElement;
              // หน่วงตามตำแหน่งแนวนอน — การ์ดแถวเดียวกันคลี่ไล่จากซ้ายไปขวา
              el.style.transitionDelay = `${Math.min(240, Math.round(el.getBoundingClientRect().left / 6))}ms`;
              el.classList.add("wow-in");
              io.unobserve(el);
            }
          },
          { threshold: 0.15, rootMargin: "0px 0px -8% 0px" }
        );
        cards.forEach((el) => io.observe(el));
        cleanups.push(() => io.disconnect());
      }

      if (mode === "b" && !touch) {
        const onMove = (e: PointerEvent) => {
          const el = (e.target as HTMLElement).closest<HTMLElement>(".wow-card");
          if (!el) return;
          const r = el.getBoundingClientRect();
          const x = (e.clientX - r.left) / r.width - 0.5;
          const y = (e.clientY - r.top) / r.height - 0.5;
          el.style.setProperty("--wow-rx", `${(-y * 7).toFixed(2)}deg`);
          el.style.setProperty("--wow-ry", `${(x * 7).toFixed(2)}deg`);
        };
        const onOut = (e: PointerEvent) => {
          const el = (e.target as HTMLElement).closest<HTMLElement>(".wow-card");
          if (!el || el.contains(e.relatedTarget as Node)) return;
          el.style.setProperty("--wow-rx", "0deg");
          el.style.setProperty("--wow-ry", "0deg");
        };
        // ดาวหน้าแรกขยับสวนเมาส์เล็กน้อย ให้รู้สึกมีระยะลึก
        const star = document.querySelector<HTMLElement>(".animate-hero-drift");
        const onHero = (e: PointerEvent) => {
          if (!star) return;
          const x = e.clientX / window.innerWidth - 0.5;
          const y = e.clientY / window.innerHeight - 0.5;
          star.style.translate = `${(-x * 18).toFixed(1)}px ${(-y * 12).toFixed(1)}px`;
        };
        document.addEventListener("pointermove", onMove, { passive: true });
        document.addEventListener("pointerout", onOut, { passive: true });
        window.addEventListener("pointermove", onHero, { passive: true });
        cleanups.push(() => {
          document.removeEventListener("pointermove", onMove);
          document.removeEventListener("pointerout", onOut);
          window.removeEventListener("pointermove", onHero);
          if (star) star.style.translate = "";
        });
      }

      if (mode === "b" && touch) {
        // จอสัมผัสไม่มีเมาส์: เอียงตามตำแหน่งของการ์ดบนจอ — อยู่ล่างเงยขึ้น อยู่บนก้มลง
        let raf = 0;
        const onScroll = () => {
          cancelAnimationFrame(raf);
          raf = requestAnimationFrame(() => {
            const vh = window.innerHeight;
            for (const el of cards) {
              const r = el.getBoundingClientRect();
              if (r.bottom < -50 || r.top > vh + 50) continue;
              const pos = (r.top + r.height / 2) / vh - 0.5;
              el.style.setProperty("--wow-rx", `${(pos * 9).toFixed(2)}deg`);
            }
          });
        };
        onScroll();
        window.addEventListener("scroll", onScroll, { passive: true });
        cleanups.push(() => {
          window.removeEventListener("scroll", onScroll);
          cancelAnimationFrame(raf);
        });
      }

      if (mode === "c" && !touch) {
        const onMove = (e: PointerEvent) => {
          const el = (e.target as HTMLElement).closest<HTMLElement>(".wow-card");
          if (!el) return;
          const r = el.getBoundingClientRect();
          el.style.setProperty("--wow-mx", `${e.clientX - r.left}px`);
          el.style.setProperty("--wow-my", `${e.clientY - r.top}px`);
        };
        document.addEventListener("pointermove", onMove, { passive: true });
        cleanups.push(() => document.removeEventListener("pointermove", onMove));
      }
    }, 350);

    return () => {
      window.clearTimeout(timer);
      cleanups.forEach((fn) => fn());
      for (const el of cards) {
        el.classList.remove("wow-card", "wow-in");
        el.style.transitionDelay = "";
        for (const p of ["--wow-tint", "--wow-rx", "--wow-ry", "--wow-mx", "--wow-my"]) el.style.removeProperty(p);
      }
      delete html.dataset.wow;
    };
  }, [mode, pathname]);

  if (!LAB_ENABLED) return null;

  const choose = (m: Mode) => {
    setMode(m);
    try {
      window.sessionStorage.setItem(KEY, m);
    } catch {
      // เก็บไม่ได้ก็ยังใช้ได้ในหน้านี้
    }
  };

  return (
    <div
      role="group"
      aria-label="ทดลอง wow effect (เฉพาะ Preview)"
      className="fixed bottom-[4.25rem] left-2 z-[45] flex items-center gap-1 rounded-full border border-ink-300 bg-white/95 p-1 shadow-[0_2px_12px_rgba(0,0,0,0.14)] backdrop-blur md:bottom-4 md:left-4"
    >
      {MODES.map((m) => (
        <button
          key={m.id}
          type="button"
          onClick={() => choose(m.id)}
          aria-pressed={mode === m.id}
          className={`h-9 rounded-full px-3 text-[13px] font-medium transition-colors duration-150 focus-visible:outline-none focus-visible:shadow-[0_0_0_3px_var(--pink-100)] ${
            mode === m.id ? "bg-ink-900 text-white" : "text-ink-700 hover:bg-ink-100"
          }`}
        >
          {m.label}
        </button>
      ))}
    </div>
  );
}
