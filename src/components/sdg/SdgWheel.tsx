"use client";

import { useEffect, useRef, useState } from "react";
import AnimatedCounter from "@/components/effects/AnimatedCounter";
import { SDG, SDG_IDS, sdgAria, type SdgId } from "@/data/sdg";
import { projects } from "@/data/projects";
import type { Locale } from "@/lib/locale";

type SdgWheelProps = {
  locale?: Locale;
  /**
   * โหมดเลือก (หน้าแรก) — ส่งคู่กับ `onSelect`: กดซี่แล้วเรียก `onSelect` แทนการเลื่อนไป anchor
   * ซี่ที่เลือกค้างสถานะเด่นไว้ · ไม่มี JS ลิงก์ยังพาไป `selectHref(id)` ตามปกติ
   */
  selected?: SdgId | null;
  onSelect?: (id: SdgId) => void;
  selectHref?: (id: SdgId) => string;
  /**
   * "full" = ทุกซี่เป็นสีของเป้าหมาย (หน้า /sdg — หน้าเดียวที่ BRAND.md PART H ให้ใช้ 17 สีเต็ม)
   * "mono" = ซี่เป็นสีเทาของกระดาษ มีสีเฉพาะซี่ที่เลือก/ชี้อยู่ — อยู่ในเพดาน ≤ 6 สี SDG ต่อ viewport
   */
  tone?: "full" | "mono";
};

/** จำนวนโครงการต่อเป้าหมาย (นับทั้งเป้าหมายหลักและรอง — เกณฑ์เดียวกับ SdgPosterGrid) */
function projectCount(id: SdgId): number {
  return projects.filter((p) => p.sdg.includes(id)).length;
}

const CX = 210;
const CY = 210;
const R_INNER = 92;
const SEG_BASE = 16;
const SEG_EXTRA = 70;
const R_LABEL = 192;
const GAP_DEG = 2.4;
/** ความหนาของแผ่นกระดาษแต่ละซี่ (หน่วย viewBox) เมื่อเปิดโหมดสามมิติ */
const WALL = 10;
/** ระยะที่ซี่ยกตัวขึ้นเมื่อชี้/เลือก */
const LIFT = 6;
// ซ้อนสำเนาถี่ๆ ให้สันดูเป็นผิวเรียบ — ห่างกันเกิน ~1.5 หน่วยจะเห็นขอบเป็นขั้นบันได
const WALL_STEPS = Array.from({ length: 9 }, (_, k) => (k * WALL) / 8);
const TILT_BASE = 24;

/**
 * เปิดโหมดสามมิติเฉพาะเครื่องที่ไหว — เกณฑ์เดียวกับ HeroDepth:
 * ไม่ตั้งลดการเคลื่อนไหว · ไม่เปิดประหยัดข้อมูล · หน่วยความจำ ≥ 4 GB (ถ้าเบราว์เซอร์บอก)
 */
function canUseDepth(): boolean {
  if (typeof window === "undefined") return false;
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return false;
  const nav = navigator as Navigator & {
    deviceMemory?: number;
    connection?: { saveData?: boolean };
  };
  if (nav.connection?.saveData) return false;
  if (typeof nav.deviceMemory === "number" && nav.deviceMemory < 4) return false;
  return typeof CSS !== "undefined" && CSS.supports("transform", "perspective(1px) rotateX(1deg)");
}

function polar(r: number, deg: number): [number, number] {
  const rad = ((deg - 90) * Math.PI) / 180;
  return [CX + r * Math.cos(rad), CY + r * Math.sin(rad)];
}

/** annular sector — วงแหวนหนึ่งซี่ */
function arcPath(r0: number, r1: number, a0: number, a1: number): string {
  const [x0, y0] = polar(r1, a0);
  const [x1, y1] = polar(r1, a1);
  const [x2, y2] = polar(r0, a1);
  const [x3, y3] = polar(r0, a0);
  const large = a1 - a0 > 180 ? 1 : 0;
  return `M${x0.toFixed(2)} ${y0.toFixed(2)} A${r1} ${r1} 0 ${large} 1 ${x1.toFixed(2)} ${y1.toFixed(2)} L${x2.toFixed(2)} ${y2.toFixed(2)} A${r0} ${r0} 0 ${large} 0 ${x3.toFixed(2)} ${y3.toFixed(2)} Z`;
}

/**
 * วงล้อ SDG อินเทอร์แอกทีฟ (เฉพาะหน้า /sdg — หน้าเดียวที่ได้รับยกเว้นกฎ ≤6 สี ตาม PART H)
 * ความยาวซี่ = จำนวนโครงการจริง (Rigorous — PART A1) · ซี่ว่างสั้นและจาง
 * hover/focus = ชื่อเป้าหมาย+จำนวนแสดงกลางวงล้อ · คลิก = anchor ไปการ์ดเป้าหมายนั้นด้านล่าง
 * ตัวอักษรใช้สี deep เท่านั้น · แอนิเมชันปิดอัตโนมัติเมื่อ prefers-reduced-motion
 *
 * โหมดสามมิติ (เปิดเองบนเครื่องที่ไหว — ดู canUseDepth): วงล้อเอียงเป็นแผ่นกระดาษหนา
 * แต่ละซี่มีสันสี deep · เอียงตามเมาส์ หรือตามตำแหน่งบนจอขณะเลื่อนบนจอสัมผัส · ซี่ที่ชี้/เลือกยกตัวขึ้น
 * ใช้ CSS transform กับ SVG ธรรมดา ไม่มี WebGL · เครื่องที่ไม่ผ่านเกณฑ์ได้วงล้อแบนแบบเดิมทุกประการ
 * ข้อความกลางวงล้ออยู่นอกชั้นที่เอียง จึงอ่านตรงเสมอ
 */
export default function SdgWheel({
  locale = "th",
  selected = null,
  onSelect,
  selectHref,
  tone = "full",
}: SdgWheelProps) {
  const [hoveredRaw, setHovered] = useState<SdgId | null>(null);
  // ซี่ที่ชี้อยู่มาก่อน ถ้าไม่ได้ชี้อะไรให้แสดงซี่ที่เลือกไว้ (โหมดเลือก)
  const hovered = hoveredRaw ?? selected;

  // โหมดสามมิติ: เปิดหลัง mount เท่านั้น HTML ที่ build ออกมาจึงเป็นวงล้อแบนเหมือนเดิม
  const [depth, setDepth] = useState(false);
  const wrapRef = useRef<HTMLDivElement>(null);
  const tiltRef = useRef<HTMLDivElement>(null);
  const shadowRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!canUseDepth()) return;
    setDepth(true);
    const wrap = wrapRef.current;
    if (!wrap) return;
    let frame = 0;
    let rx = TILT_BASE;
    let ry = 0;
    const apply = () => {
      frame = 0;
      const tilt = tiltRef.current;
      if (tilt) tilt.style.transform = `rotateX(${rx.toFixed(2)}deg) rotateY(${ry.toFixed(2)}deg)`;
      const shadow = shadowRef.current;
      if (shadow) shadow.style.transform = `translate(${(-ry * 0.9).toFixed(1)}px, ${((rx - TILT_BASE) * 0.5).toFixed(1)}px)`;
    };
    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(apply);
    };
    schedule();

    const hasMouse = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
    if (hasMouse) {
      const onMove = (e: PointerEvent) => {
        if (e.pointerType !== "mouse") return;
        const box = wrap.getBoundingClientRect();
        const nx = ((e.clientX - box.left) / box.width) * 2 - 1;
        const ny = ((e.clientY - box.top) / box.height) * 2 - 1;
        rx = TILT_BASE - ny * 10;
        ry = nx * 12;
        schedule();
      };
      const onLeave = () => {
        rx = TILT_BASE;
        ry = 0;
        schedule();
      };
      wrap.addEventListener("pointermove", onMove);
      wrap.addEventListener("pointerleave", onLeave);
      return () => {
        wrap.removeEventListener("pointermove", onMove);
        wrap.removeEventListener("pointerleave", onLeave);
        if (frame) cancelAnimationFrame(frame);
      };
    }

    // จอสัมผัส: มุมเอียงเปลี่ยนตามตำแหน่งของวงล้อบนจอขณะเลื่อน — ฟังเฉพาะตอนวงล้ออยู่ในจอ
    let visible = false;
    const onScroll = () => {
      if (!visible) return;
      const box = wrap.getBoundingClientRect();
      const t = Math.min(1, Math.max(0, (box.top + box.height / 2) / window.innerHeight));
      rx = 14 + t * 20;
      ry = (t - 0.5) * 10;
      schedule();
    };
    const io = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      if (visible) onScroll();
    });
    io.observe(wrap);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      io.disconnect();
      window.removeEventListener("scroll", onScroll);
      if (frame) cancelAnimationFrame(frame);
    };
  }, []);
  // โหมดเลือก + สีเต็ม: ซี่อื่นจางเบาๆ เมื่อแค่ "เลือกค้างไว้" และจางชัดเฉพาะตอนชี้จริง ไม่งั้นวงล้อทั้งวงดูซีดตลอดเวลา

  const counts = Object.fromEntries(SDG_IDS.map((id) => [id, projectCount(id)])) as Record<
    SdgId,
    number
  >;
  const maxCount = Math.max(...Object.values(counts));
  const covered = SDG_IDS.filter((id) => counts[id] > 0).length;

  const seg = 360 / 17;

  const t = {
    th: {
      coveredLabel: "เป้าหมายที่ครอบคลุม",
      projects: (n: number) => `${n} โครงการ`,
      open: "เปิดรับความร่วมมือ",
      wheelLabel: "วงล้อเป้าหมายการพัฒนาที่ยั่งยืน 17 ข้อ ความยาวแต่ละซี่ตามจำนวนโครงการ",
    },
    en: {
      coveredLabel: "goals covered",
      projects: (n: number) => `${n} ${n === 1 ? "project" : "projects"}`,
      open: "Open for collaboration",
      wheelLabel: "Wheel of all 17 Sustainable Development Goals, segment length shows project count",
    },
    zh: {
      coveredLabel: "已覆盖的目标",
      projects: (n: number) => `${n} 个项目`,
      open: "欢迎合作",
      wheelLabel: "17 项可持续发展目标之轮，每段长度代表项目数量",
    },
  }[locale];

  return (
    <div
      ref={wrapRef}
      data-depth={depth ? "on" : undefined}
      className="relative mx-auto w-full max-w-[440px]"
      style={depth ? { perspective: "900px" } : undefined}
    >
      {depth && (
        <div
          ref={shadowRef}
          aria-hidden
          className="pointer-events-none absolute inset-x-[10%] bottom-[-3%] h-[16%] rounded-[50%] transition-transform duration-300 ease-out"
          style={{
            background:
              "radial-gradient(closest-side, rgba(17,17,17,0.16), rgba(17,17,17,0.06) 60%, transparent)",
          }}
        />
      )}
      <div
        ref={tiltRef}
        className={depth ? "transition-transform duration-300 ease-out will-change-transform" : undefined}
      >
      <svg viewBox="0 0 420 420" role="group" aria-label={t.wheelLabel} className="block w-full">
        {/* สันกระดาษ — วาดก่อนหน้ากระดาษทุกซี่ ไม่งั้นสันของซี่บนจะทับหน้าของซี่ล่างทางฝั่งซ้าย */}
        {depth && (
          <g aria-hidden pointerEvents="none">
            {SDG_IDS.map((id, i) => {
              const count = counts[id];
              const has = count > 0;
              const a0 = i * seg + GAP_DEG / 2;
              const a1 = (i + 1) * seg - GAP_DEG / 2;
              const r1 = R_INNER + SEG_BASE + (has ? (count / maxCount) * SEG_EXTRA : 0);
              const active = hovered === id;
              const dimOthers = hovered !== null && !active;
              const fill =
                tone === "mono" && !active
                  ? has ? "var(--ink-500)" : "var(--ink-300)"
                  : SDG[id].deep;
              const opacity =
                tone === "mono"
                  ? 1
                  : dimOthers ? (hoveredRaw !== null ? 0.25 : has ? 0.6 : 0.25) : has ? 1 : 0.3;
              const d = arcPath(R_INNER, r1, a0, a1);
              return (
                <g
                  key={id}
                  fill={fill}
                  opacity={opacity}
                  className="animate-[sdg-pop_450ms_cubic-bezier(0.2,0,0,1)_both] transition-[opacity,fill] duration-150 ease-brand"
                  style={{ animationDelay: `${i * 35}ms`, transformOrigin: "210px 210px" }}
                >
                  {(active ? [-LIFT, (-LIFT * 3) / 4, -LIFT / 2, -LIFT / 4, ...WALL_STEPS] : WALL_STEPS).map((dy) => (
                    <path key={dy} d={d} transform={`translate(0 ${dy.toFixed(2)})`} />
                  ))}
                </g>
              );
            })}
          </g>
        )}
        {SDG_IDS.map((id, i) => {
          const goal = SDG[id];
          const count = counts[id];
          const has = count > 0;
          const a0 = i * seg + GAP_DEG / 2;
          const a1 = (i + 1) * seg - GAP_DEG / 2;
          const r1 = R_INNER + SEG_BASE + (has ? (count / maxCount) * SEG_EXTRA : 0);
          const mid = (a0 + a1) / 2;
          const [lx, ly] = polar(R_LABEL, mid);
          const dimOthers = hovered !== null && hovered !== id;
          return (
            <a
              key={id}
              href={onSelect && selectHref ? selectHref(id) : `#sdg-${id}`}
              aria-current={onSelect && selected === id ? "true" : undefined}
              onClick={
                onSelect
                  ? (e) => {
                      // ปล่อยให้ ctrl/cmd-click เปิดลิงก์จริงในแท็บใหม่ได้
                      if (e.metaKey || e.ctrlKey || e.shiftKey) return;
                      e.preventDefault();
                      onSelect(id);
                    }
                  : undefined
              }
              aria-label={`${sdgAria(id, locale)} — ${has ? t.projects(count) : t.open}`}
              onMouseEnter={() => setHovered(id)}
              onMouseLeave={() => setHovered(null)}
              onFocus={() => setHovered(id)}
              onBlur={() => setHovered(null)}
              className="outline-none"
            >
              <g
                className="animate-[sdg-pop_450ms_cubic-bezier(0.2,0,0,1)_both] motion-reduce:animate-none"
                style={{ animationDelay: `${i * 35}ms`, transformOrigin: "210px 210px" }}
              >
                {/* พื้นที่รับเมาส์ที่ไม่ขยับ — ซี่ยกตัวแล้วขอบล่างต้องไม่หลุดจากเมาส์จนกะพริบ */}
                {depth && <path d={arcPath(R_INNER, r1, a0, a1)} fill="transparent" />}
                <path
                  d={arcPath(R_INNER, r1, a0, a1)}
                  style={
                    depth
                      ? {
                          transform: hovered === id ? `translateY(-${LIFT}px)` : "none",
                          transition: "transform 180ms cubic-bezier(0.2,0,0,1)",
                        }
                      : undefined
                  }
                  fill={tone === "mono" && hovered !== id ? (has ? "var(--ink-300)" : "var(--ink-100)") : goal.pure}
                  className="transition-[opacity,fill] duration-150 ease-brand"
                  opacity={
                    tone === "mono"
                      ? hovered === id || has ? 1 : 0.9
                      : dimOthers ? (hoveredRaw !== null ? 0.25 : has ? 0.6 : 0.25) : has ? (hovered === id ? 1 : 0.92) : 0.3
                  }
                />
                <text
                  x={lx}
                  y={ly}
                  textAnchor="middle"
                  dominantBaseline="central"
                  fontSize="13"
                  fontWeight="500"
                  fill={tone === "mono" && hovered !== id ? "var(--ink-700)" : goal.deep}
                  className="transition-opacity duration-150 ease-brand"
                  opacity={tone === "mono" ? 1 : dimOthers ? (hoveredRaw !== null ? 0.3 : 0.75) : 1}
                >
                  {id}
                </text>
                {hovered === id && (
                  <path
                    d={arcPath(R_INNER - 6, R_INNER - 3, a0, a1)}
                    fill={goal.pure}
                    aria-hidden
                  />
                )}
              </g>
            </a>
          );
        })}
      </svg>
      </div>

      {/* ศูนย์กลางวงล้อ — ตัวเลขรวม หรือรายละเอียดซี่ที่ hover */}
      <div
        aria-live="polite"
        className="pointer-events-none absolute inset-0 flex items-center justify-center"
      >
        <div className="w-[150px] text-center">
          {hovered === null ? (
            <>
              <p className="text-4xl font-medium leading-none text-ink-900">
                <AnimatedCounter value={covered} duration={1200} />
                <span className="text-ink-500">/17</span>
              </p>
              <p className="mt-1.5 text-[13px] font-medium leading-[1.4] text-ink-500">
                {t.coveredLabel}
              </p>
            </>
          ) : (
            <>
              <p
                className="text-3xl font-medium leading-none"
                style={{ color: SDG[hovered].deep }}
              >
                {hovered}
              </p>
              <p
                className="mt-1.5 text-[13px] font-medium leading-[1.4]"
                style={{ color: SDG[hovered].deep }}
              >
                {SDG[hovered][locale]}
              </p>
              <p className="mt-1 text-[13px] leading-[1.4] text-ink-500">
                {counts[hovered] > 0 ? t.projects(counts[hovered]) : t.open}
              </p>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
