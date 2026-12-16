"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";

/**
 * ภาษาการเคลื่อนไหวของการ์ดทั้งเว็บ — "คลี่กระดาษ + กระดาษลอย" (ช่วงที่ 3 · ผู้ใช้เลือก 16 ธ.ค. 2569
 * จากต้นแบบสามแนวบน Preview)
 *
 * ใช้กับ element ที่มี class `paper-card` (ใส่ที่การ์ดแต่ละชนิดโดยตรง ไม่เดาจากรูปร่าง):
 *   คลี่  — การ์ดที่อยู่ใต้ขอบจอตอนเข้าหน้า จะกางออกจากรอยพับด้านบนเมื่อเลื่อนถึง (ครั้งเดียว)
 *   ลอย  — จอที่มีเมาส์: เอียงตามตำแหน่งเมาส์และยกตัวขึ้นพร้อมเงา
 *          จอสัมผัส: เอียงเล็กน้อยตามตำแหน่งของการ์ดบนจอขณะเลื่อน
 *   ดาวบนหน้าแรกขยับสวนเมาส์เล็กน้อย (เฉพาะจอที่มีเมาส์)
 *
 * หลักที่ต้องรักษา
 * - **ไม่มี JS / ตั้งค่าลดการเคลื่อนไหว = การ์ดแสดงปกติทุกใบ** สถานะ "พับ" มีผลก็ต่อเมื่อ component นี้
 *   ใส่ class `paper-ready` ที่ <html> แล้วเท่านั้น (CSS ใน globals.css ผูกกับ class นั้น)
 * - การ์ดที่อยู่ในจออยู่แล้วตอนเข้าหน้า **ไม่ถูกพับ** — ไม่งั้นเนื้อหาเหนือขอบจอจะกะพริบหาย
 *   และภาพที่เป็น LCP จะถูกซ่อนช่วงสั้นๆ
 * - ทำงานที่เดียวทั้งเว็บด้วย event delegation ไม่ผูก listener รายการ์ด (หน้า /research มีรายการเป็นร้อย)
 * - เก็บการ์ดใหม่เมื่อเปลี่ยนหน้าและเมื่อ <main> เปลี่ยนลูก (ตัวกรองฝั่ง client สลับการ์ด)
 */
export default function PaperMotion() {
  const pathname = usePathname();

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const html = document.documentElement;
    const touch = window.matchMedia("(hover: none)").matches;
    const seen = new WeakSet<Element>();
    let visible: HTMLElement[] = [];

    const unfold = (el: HTMLElement) => {
      // หน่วงตามตำแหน่งแนวนอน — การ์ดแถวเดียวกันคลี่ไล่จากซ้ายไปขวา
      el.style.transitionDelay = `${Math.min(240, Math.round(el.getBoundingClientRect().left / 6))}ms`;
      el.classList.add("paper-unfolding");
      el.classList.remove("paper-folded");
      window.setTimeout(() => {
        el.classList.remove("paper-unfolding");
        el.style.transitionDelay = "";
      }, 1100);
    };

    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          const el = e.target as HTMLElement;
          if (e.isIntersecting) {
            if (el.classList.contains("paper-folded")) unfold(el);
            if (!visible.includes(el)) visible.push(el);
          } else {
            visible = visible.filter((v) => v !== el);
          }
        }
      },
      { threshold: 0.12, rootMargin: "0px 0px -6% 0px" }
    );

    const scan = () => {
      const vh = window.innerHeight;
      for (const el of document.querySelectorAll<HTMLElement>(".paper-card")) {
        if (seen.has(el)) continue;
        seen.add(el);
        // พับเฉพาะใบที่ยังอยู่ใต้ขอบจอ — ใบที่เห็นอยู่แล้วปล่อยไว้
        if (el.getBoundingClientRect().top > vh * 0.95) el.classList.add("paper-folded");
        io.observe(el);
      }
    };

    scan();
    html.classList.add("paper-ready");

    let scanTimer = 0;
    const mo = new MutationObserver(() => {
      window.clearTimeout(scanTimer);
      scanTimer = window.setTimeout(scan, 120);
    });
    const main = document.querySelector("main");
    if (main) mo.observe(main, { childList: true, subtree: true });

    const cleanups: (() => void)[] = [];

    if (!touch) {
      let active: HTMLElement | null = null;
      const reset = (el: HTMLElement) => {
        el.style.removeProperty("--paper-rx");
        el.style.removeProperty("--paper-ry");
        el.classList.remove("paper-tilt");
      };
      const onMove = (e: PointerEvent) => {
        const el = (e.target as HTMLElement).closest?.<HTMLElement>(".paper-card") ?? null;
        if (active && active !== el) reset(active);
        active = el;
        if (!el || el.classList.contains("paper-folded") || el.classList.contains("paper-unfolding")) return;
        const r = el.getBoundingClientRect();
        const x = (e.clientX - r.left) / r.width - 0.5;
        const y = (e.clientY - r.top) / r.height - 0.5;
        // การ์ดใหญ่เอียงน้อยลง — มุมเท่ากันบนการ์ดกว้างเต็มจอจะดูเหวี่ยงเกินไป
        const max = Math.max(2, Math.min(7, 2400 / Math.max(r.width, r.height)));
        el.classList.add("paper-tilt");
        el.style.setProperty("--paper-rx", `${(-y * max).toFixed(2)}deg`);
        el.style.setProperty("--paper-ry", `${(x * max).toFixed(2)}deg`);
      };
      const onLeave = () => {
        if (active) reset(active);
        active = null;
      };
      // ดาวหน้าแรกขยับสวนเมาส์เล็กน้อย ให้รู้สึกมีระยะลึก (ชั้น hero-drift ใช้ transform อยู่ จึงใช้ translate แยก)
      const star = document.querySelector<HTMLElement>(".animate-hero-drift");
      const onHero = (e: PointerEvent) => {
        if (!star || window.scrollY > window.innerHeight) return;
        const x = e.clientX / window.innerWidth - 0.5;
        const y = e.clientY / window.innerHeight - 0.5;
        star.style.translate = `${(-x * 18).toFixed(1)}px ${(-y * 12).toFixed(1)}px`;
      };
      document.addEventListener("pointermove", onMove, { passive: true });
      document.documentElement.addEventListener("pointerleave", onLeave);
      window.addEventListener("pointermove", onHero, { passive: true });
      cleanups.push(() => {
        document.removeEventListener("pointermove", onMove);
        document.documentElement.removeEventListener("pointerleave", onLeave);
        window.removeEventListener("pointermove", onHero);
        if (active) reset(active);
        if (star) star.style.translate = "";
      });
    } else {
      // จอสัมผัส: เอียงตามตำแหน่งของการ์ดบนจอ — อยู่ล่างเงยขึ้น อยู่บนก้มลง (สูงสุดราว ±3.5°)
      let raf = 0;
      const onScroll = () => {
        cancelAnimationFrame(raf);
        raf = requestAnimationFrame(() => {
          const vh = window.innerHeight;
          for (const el of visible) {
            if (el.classList.contains("paper-folded") || el.classList.contains("paper-unfolding")) continue;
            const r = el.getBoundingClientRect();
            const pos = (r.top + r.height / 2) / vh - 0.5;
            el.classList.add("paper-tilt");
            el.style.setProperty("--paper-rx", `${(pos * 7).toFixed(2)}deg`);
          }
        });
      };
      window.addEventListener("scroll", onScroll, { passive: true });
      cleanups.push(() => {
        window.removeEventListener("scroll", onScroll);
        cancelAnimationFrame(raf);
      });
    }

    return () => {
      window.clearTimeout(scanTimer);
      mo.disconnect();
      io.disconnect();
      cleanups.forEach((fn) => fn());
      html.classList.remove("paper-ready");
      for (const el of document.querySelectorAll<HTMLElement>(".paper-card")) {
        el.classList.remove("paper-folded", "paper-unfolding", "paper-tilt");
        el.style.transitionDelay = "";
        el.style.removeProperty("--paper-rx");
        el.style.removeProperty("--paper-ry");
      }
    };
  }, [pathname]);

  return null;
}
