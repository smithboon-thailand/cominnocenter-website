"use client";

import { useEffect, useRef } from "react";

/**
 * ฉากกระดาษหลายชั้นบน hero หน้าแรก (ธ.ค. 2569)
 *
 * เศษกระดาษพับ (เดสก์ท็อปห้าชิ้น มือถือสองชิ้น) ลอยอยู่คนละระยะหน้าภาพ hero — ชิ้นที่ "ใกล้" ขยับตามเมาส์มากกว่าชิ้นที่ "ไกล"
 * และเงาของแต่ละชิ้นเลื่อนสวนทาง เหมือนแสงส่องจากตำแหน่งเมาส์
 *
 * หลักความเสถียร (ผู้ใช้ย้ำว่าเครื่องเก่าต้องเปิดได้)
 * - **ทุกอย่างเป็น SVG ฝังในหน้า ไม่มีไฟล์ภาพเพิ่ม ไม่มีไลบรารี** น้ำหนักรวมไม่ถึง 2 KB
 * - HTML ที่ build ออกมาแสดงเศษกระดาษครบในตำแหน่งนิ่ง — ไม่มี JS ก็เห็นเท่ากัน
 * - การขยับเปิดเฉพาะเมื่อ: ไม่ได้ตั้งลดการเคลื่อนไหว · ไม่ได้เปิดโหมดประหยัดข้อมูล ·
 *   เครื่องมีหน่วยความจำ ≥ 4 GB (ถ้าเบราว์เซอร์บอก) · ไม่งั้นค้างเป็นภาพนิ่ง
 * - JS เขียนแค่ตัวแปร CSS สองตัว (--hx --hy) ที่ตัวครอบ ผ่าน rAF · ตัวขยับจริงคือ CSS transform
 *   ซึ่งรันบน compositor ไม่บล็อกการเลื่อน
 * - จอสัมผัสไม่มีเมาส์: ใช้ระยะเลื่อนแทน (ชิ้นใกล้ลอยขึ้นเร็วกว่า) · ไม่ขอสิทธิ์เซนเซอร์เอียงเครื่อง
 *   เพราะ iOS ต้องขึ้นกล่องขออนุญาต ซึ่งไม่คุ้มกับของตกแต่ง
 *
 * สี: กระดาษขาว/ครีมกับชมพูของแบรนด์เท่านั้น — ไม่เพิ่มสี SDG เข้าหน้าแรก (BRAND.md PART H เพดาน 6 สี
 * ซึ่งดาวในภาพ hero ใช้ครบแล้ว)
 */

type Shard = {
  /** ตำแหน่งเป็น % ของกรอบ hero */
  x: number;
  y: number;
  /** ขนาด px */
  size: number;
  /** ระยะลึก 0 (ไกล) – 1 (ใกล้) — คูณกับระยะขยับ */
  depth: number;
  rotate: number;
  tone: "paper" | "pink";
  /**
   * ชุดที่ชิ้นนี้อยู่ — กรอบภาพบนมือถือเป็นแถบเตี้ยใต้ปุ่ม ตำแหน่งแบบเดสก์ท็อปจะไปทับปุ่มและดาว
   * จึงแยกตำแหน่งเป็นสองชุด (ตรวจด้วยภาพจริงที่จอ 390 และ 1440 แล้วว่าไม่ทับข้อความ ปุ่ม หรือดาว)
   */
  on: "desktop" | "mobile";
};

const SHARDS: Shard[] = [
  { x: 58, y: 22, size: 34, depth: 0.25, rotate: -18, tone: "paper", on: "desktop" },
  { x: 70, y: 72, size: 46, depth: 0.55, rotate: 24, tone: "pink", on: "desktop" },
  { x: 90, y: 20, size: 54, depth: 0.8, rotate: 12, tone: "paper", on: "desktop" },
  { x: 62, y: 88, size: 26, depth: 0.4, rotate: 40, tone: "paper", on: "desktop" },
  { x: 95, y: 82, size: 38, depth: 1, rotate: -30, tone: "pink", on: "desktop" },
  { x: 12, y: 58, size: 24, depth: 0.5, rotate: -20, tone: "paper", on: "mobile" },
  { x: 40, y: 86, size: 28, depth: 1, rotate: 28, tone: "pink", on: "mobile" },
];

const FILL = {
  paper: { light: "#FFFFFF", dark: "#EFEBE6" },
  pink: { light: "#F07EB6", dark: "#D31D81" },
};

export default function HeroDepth({ className = "" }: { className?: string }) {
  const root = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = root.current;
    if (!el) return;
    const nav = navigator as Navigator & {
      deviceMemory?: number;
      connection?: { saveData?: boolean };
    };
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    if (nav.connection?.saveData) return;
    if (typeof nav.deviceMemory === "number" && nav.deviceMemory < 4) return;

    let raf = 0;
    let x = 0;
    let y = 0;
    const write = () => {
      raf = 0;
      el.style.setProperty("--hx", x.toFixed(3));
      el.style.setProperty("--hy", y.toFixed(3));
    };
    const queue = () => {
      if (!raf) raf = requestAnimationFrame(write);
    };

    el.classList.add("hero-depth-live");
    const fine = window.matchMedia("(hover: hover) and (pointer: fine)").matches;

    const onPointer = (e: PointerEvent) => {
      if (window.scrollY > window.innerHeight) return;
      x = (e.clientX / window.innerWidth - 0.5) * 2;
      y = (e.clientY / window.innerHeight - 0.5) * 2;
      queue();
    };
    const onScroll = () => {
      if (window.scrollY > window.innerHeight) return;
      y = -Math.min(1, window.scrollY / 400);
      queue();
    };

    if (fine) window.addEventListener("pointermove", onPointer, { passive: true });
    else window.addEventListener("scroll", onScroll, { passive: true });

    return () => {
      window.removeEventListener("pointermove", onPointer);
      window.removeEventListener("scroll", onScroll);
      cancelAnimationFrame(raf);
      el.classList.remove("hero-depth-live");
      el.style.removeProperty("--hx");
      el.style.removeProperty("--hy");
    };
  }, []);

  return (
    <div ref={root} aria-hidden className={`hero-depth pointer-events-none ${className}`}>
      {SHARDS.map((s, i) => {
        const c = FILL[s.tone];
        return (
          <span
            key={i}
            className={`hero-shard absolute ${s.on === "desktop" ? "hidden md:block" : "md:hidden"}`}
            style={
              {
                left: `${s.x}%`,
                top: `${s.y}%`,
                width: s.size,
                height: s.size,
                "--depth": s.depth,
                "--rot": `${s.rotate}deg`,
              } as React.CSSProperties
            }
          >
            {/* สามเหลี่ยมพับครึ่ง: ครึ่งสว่างกับครึ่งเงา = รอยพับของกระดาษแผ่นเดียว */}
            <svg viewBox="0 0 40 40" width="100%" height="100%">
              <polygon points="20,2 38,36 20,28" fill={c.light} />
              <polygon points="20,2 2,36 20,28" fill={c.dark} />
            </svg>
          </span>
        );
      })}
    </div>
  );
}
